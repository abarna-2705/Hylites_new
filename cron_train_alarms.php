<?php
/**
 * CRON SCRIPT: Train Alarm Notifications
 * --------------------------------------
 * Run this script via a cron job every 1-5 minutes.
 */

require_once __DIR__ . '/config/db.php';

$serviceAccountPath = __DIR__ . '/config/firebase-service-account.json';

// Utility for Base64Url
function base64url_encode($data) {
    return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
}

// Generate an OAuth2 Access Token for FCM HTTP v1 using the Service Account JSON
function getFirebaseAccessToken($serviceAccountPath) {
    if (!file_exists($serviceAccountPath)) {
        return false;
    }
    
    $json = file_get_contents($serviceAccountPath);
    $keyInfo = json_decode($json, true);
    
    if (!$keyInfo || !isset($keyInfo['private_key'])) {
        return false;
    }

    $header = json_encode(['alg' => 'RS256', 'typ' => 'JWT']);
    $now = time();
    $payload = json_encode([
        'iss' => $keyInfo['client_email'],
        'scope' => 'https://www.googleapis.com/auth/firebase.messaging',
        'aud' => $keyInfo['token_uri'],
        'exp' => $now + 3600,
        'iat' => $now
    ]);

    $signatureInput = base64url_encode($header) . '.' . base64url_encode($payload);
    $signature = '';
    openssl_sign($signatureInput, $signature, $keyInfo['private_key'], 'SHA256');
    $jwt = $signatureInput . '.' . base64url_encode($signature);
    
    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, $keyInfo['token_uri']);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_POSTFIELDS, http_build_query([
        'grant_type' => 'urn:ietf:params:oauth:grant-type:jwt-bearer',
        'assertion' => $jwt
    ]));
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
    
    $response = curl_exec($ch);
    curl_close($ch);
    
    $result = json_decode($response, true);
    return $result['access_token'] ?? false;
}

// Send FCM Push Notification
function sendFCMNotification($serviceAccountPath, $deviceToken, $title, $body) {
    $accessToken = getFirebaseAccessToken($serviceAccountPath);
    if (!$accessToken) {
        echo "Failed to generate FCM access token. Ensure $serviceAccountPath is present.\n";
        return false;
    }
    
    $keyInfo = json_decode(file_get_contents($serviceAccountPath), true);
    $projectId = $keyInfo['project_id'];
    $url = "https://fcm.googleapis.com/v1/projects/{$projectId}/messages:send";
    
    $payload = [
        "message" => [
            "token" => $deviceToken,
            "notification" => [
                "title" => $title,
                "body" => $body
            ]
        ]
    ];
    
    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, $url);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_HTTPHEADER, [
        'Authorization: Bearer ' . $accessToken,
        'Content-Type: application/json'
    ]);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
    curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($payload));
    
    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    
    if ($httpCode >= 200 && $httpCode < 300) {
        return true;
    }
    echo "FCM Error ($httpCode): $response\n";
    return false;
}

// ---------------------------------------------------------
// MAIN LOGIC
// ---------------------------------------------------------

$currentTimeStr = date('H:i:s');
$todayDate = date('Y-m-d');

// 1. Load active alarms for the current time
$stmt = $pdo->prepare("
    SELECT a.*, u.token 
    FROM train_alarms a
    JOIN user_fcm_tokens u ON a.user_id = u.user_id
    WHERE a.is_active = 1 
      AND a.from_time <= ? 
      AND a.to_time >= ?
");
$stmt->execute([$currentTimeStr, $currentTimeStr]);
$alarms = $stmt->fetchAll(PDO::FETCH_ASSOC);

if (empty($alarms)) {
    echo "No active alarms matching current time.\n";
    exit;
}

// 2. Load live train cache
$cacheFile = __DIR__ . '/api/livetrain_data_cache.json';
if (!file_exists($cacheFile)) {
    echo "Error: Live train cache file not found. Ensure livetrain_data.php is being called.\n";
    exit;
}
$trainData = json_decode(file_get_contents($cacheFile), true);

foreach ($alarms as $alarm) {
    $alarmId = $alarm['id'];
    $trainNo = $alarm['train_no'];
    $targetStationName = strtoupper(trim($alarm['start_station']));
    $deviceToken = $alarm['token'];
    
    if (!isset($trainData[$trainNo])) {
        continue;
    }
    
    $trainRoute = $trainData[$trainNo]['routes'] ?? [];
    if (empty($trainRoute)) continue;
    
    // Find target station index
    $targetIndex = -1;
    foreach ($trainRoute as $idx => $rt) {
        if (strtoupper(trim($rt['nth'])) === $targetStationName) {
            $targetIndex = $idx;
            break;
        }
    }
    
    if ($targetIndex === -1) {
        continue; // Station not in route
    }
    
    // Determine current station index (the highest index with ARRIVED ON)
    $currentIndex = -1;
    foreach ($trainRoute as $idx => $rt) {
        if ($rt['status'] === 'ARRIVED ON' || $rt['status'] === 'READY TO LEAVE') {
            $currentIndex = $idx;
        }
    }
    
    // Check which notifications need to be sent
    $notificationsToSend = [];
    
    // A. Reached Notification
    if ($currentIndex === $targetIndex) {
        $notificationsToSend[] = [
            'type' => 'REACHED',
            'title' => "Train Reached",
            'body' => "Train $trainNo has reached $targetStationName."
        ];
    }
    
    // B. Before Last Station (1 station away)
    if ($currentIndex === ($targetIndex - 1) && $targetIndex > 0) {
        $lastStationName = $trainRoute[$currentIndex]['nth'];
        $notificationsToSend[] = [
            'type' => 'BEFORE_LAST',
            'title' => "Train Approaching",
            'body' => "Train $trainNo has reached $lastStationName and is 1 station away from $targetStationName."
        ];
    }
    
    // C. 15 Minutes Before
    // Estimate ETA based on 'AT' time in timetable
    $targetAT = $trainRoute[$targetIndex]['AT'] ?? '00:00';
    if ($targetAT !== '00:00') {
        $expectedArrivalTimestamp = strtotime($todayDate . ' ' . $targetAT);
        $diffSeconds = $expectedArrivalTimestamp - time();
        
        // If it is between 0 and 15 mins away (900 seconds)
        if ($diffSeconds > 0 && $diffSeconds <= 900) {
            $minutesAway = ceil($diffSeconds / 60);
            $notificationsToSend[] = [
                'type' => '15_MIN',
                'title' => "Train Arriving Soon",
                'body' => "Train $trainNo will arrive at $targetStationName in approx $minutesAway minutes."
            ];
        }
    }
    
    // Process and send notifications
    foreach ($notificationsToSend as $notif) {
        // Check if we already sent this type of notification for this alarm today
        $chk = $pdo->prepare("SELECT id FROM train_alarm_logs WHERE alarm_id = ? AND date = ? AND notification_type = ?");
        $chk->execute([$alarmId, $todayDate, $notif['type']]);
        if ($chk->rowCount() === 0) {
            // Not sent yet! Send it!
            $success = sendFCMNotification($serviceAccountPath, $deviceToken, $notif['title'], $notif['body']);
            
            if ($success) {
                // Log it so we don't spam
                $log = $pdo->prepare("INSERT INTO train_alarm_logs (alarm_id, date, notification_type) VALUES (?, ?, ?)");
                $log->execute([$alarmId, $todayDate, $notif['type']]);
                echo "Sent [{$notif['type']}] notification for Train $trainNo to User ID {$alarm['user_id']}\n";
            } else {
                echo "Failed to send [{$notif['type']}] notification to User ID {$alarm['user_id']} (Check Firebase config)\n";
            }
        }
    }
}
echo "Cron execution finished.\n";
