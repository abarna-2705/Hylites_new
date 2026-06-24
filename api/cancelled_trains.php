<?php
/**
 * cancelled_trains.php
 * Proxy for cancelled train data from suburban.trackmytrain.in
 * Secured version with proper CORS and external API calls
 */
<<<<<<< HEAD

 
header('Content-Type: application/json; charset=utf-8');

// SECURITY: Restrict CORS to your domain when deployed
// Replace '*' with 'https://yourdomain.com' in production
$allowedOrigins = ['*']; //TO DO: Change to specific domain in production
$origin = $_SERVER['HTTP_ORIGIN'] ?? '*';
if (in_array($origin, $allowedOrigins) || $allowedOrigins[0] === '*') {
    header('Access-Control-Allow-Origin: ' . ($allowedOrigins[0] === '*' ? '*' : $origin));
}
=======
require_once __DIR__ . '/../config/cors_handler.php';
header('Content-Type: application/json');

// Load suburban base URL from .env
$suburbanBase = rtrim(getenv('SURBAN_ORIGINS') ?: 'https://suburban.trackmytrain.in', '/');
>>>>>>> old-repo/main

$type = isset($_GET['type']) ? $_GET['type'] : 'list';
$trainNo = isset($_GET['train_no']) ? $_GET['train_no'] : '';

<<<<<<< HEAD
$apiUrl = '';
if ($type === 'list') {
    $apiUrl = 'https://suburban.trackmytrain.in/config/devices/cancelled_train/today_cancelled_trains.json';
} else if ($type === 'details' && $trainNo !== '') {
    $trainNo = preg_replace('/[^a-zA-Z0-9]/', '', $trainNo);
    $apiUrl = 'https://suburban.trackmytrain.in/config/cordinates/' . $trainNo . '.txt';
} else {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid request']);
    exit;
}

$userAgent = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';
$response = false;
$httpCode = 0;

// Attempt 1: cURL with SSL Verification
if (function_exists('curl_init')) {
    $ch = curl_init($apiUrl);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT        => 12,
        CURLOPT_SSL_VERIFYPEER => true,
        CURLOPT_SSL_VERIFYHOST => 2,
        CURLOPT_HTTPHEADER     => [
            'Accept: application/json, text/plain, */*',
            'User-Agent: ' . $userAgent
        ],
        CURLOPT_FOLLOWLOCATION => true,
        CURLOPT_MAXREDIRS      => 3,
    ]);
    $response = curl_exec($ch);
    $httpCode = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
}

// Attempt 2: cURL without SSL Verification
if (($response === false || $httpCode === 0) && function_exists('curl_init')) {
    $ch = curl_init($apiUrl);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT        => 12,
        CURLOPT_SSL_VERIFYPEER => false,
        CURLOPT_SSL_VERIFYHOST => 0,
        CURLOPT_HTTPHEADER     => [
            'Accept: application/json, text/plain, */*',
            'User-Agent: ' . $userAgent
        ],
        CURLOPT_FOLLOWLOCATION => true,
        CURLOPT_MAXREDIRS      => 3,
    ]);
    $response = curl_exec($ch);
    $httpCode = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
}

// Attempt 3: file_get_contents with SSL Verification
if ($response === false || $httpCode >= 400 || $httpCode === 0) {
    $context = stream_context_create([
        'http' => [
            'method'        => 'GET',
            'timeout'       => 12,
            'ignore_errors' => true,
            'header'        => "Accept: application/json, text/plain, */*\r\n" .
                               "User-Agent: " . $userAgent . "\r\n",
        ],
        'ssl' => [
            'verify_peer'      => true,
            'verify_peer_name' => true,
        ],
    ]);

    $streamResponse = @file_get_contents($apiUrl, false, $context);
    if ($streamResponse !== false) {
        $response = $streamResponse;
        $httpCode = 200;
        if (!empty($http_response_header)) {
            foreach ($http_response_header as $line) {
                if (preg_match('/^HTTP\/\S+\s+(\d+)/i', $line, $matches)) {
                    $httpCode = (int) $matches[1];
                    break;
                }
            }
        }
    }
}

// Attempt 4: file_get_contents without SSL Verification
if ($response === false || $httpCode >= 400 || $httpCode === 0) {
    $context = stream_context_create([
        'http' => [
            'method'        => 'GET',
            'timeout'       => 12,
            'ignore_errors' => true,
            'header'        => "Accept: application/json, text/plain, */*\r\n" .
                               "User-Agent: " . $userAgent . "\r\n",
        ],
        'ssl' => [
            'verify_peer'      => false,
            'verify_peer_name' => false,
        ],
    ]);

    $streamResponse = @file_get_contents($apiUrl, false, $context);
    if ($streamResponse !== false) {
        $response = $streamResponse;
        $httpCode = 200;
        if (!empty($http_response_header)) {
            foreach ($http_response_header as $line) {
                if (preg_match('/^HTTP\/\S+\s+(\d+)/i', $line, $matches)) {
                    $httpCode = (int) $matches[1];
                    break;
                }
            }
        }
    }
}

if ($response === false || $httpCode >= 400 || $httpCode === 0) {
    http_response_code(502);
    echo json_encode(['error' => 'Cancelled trains data not available']);
    exit;
}

echo $response;
=======
if ($type === 'list') {
    // Fetch from remote API instead of hardcoded path
    $apiUrl = $suburbanBase . '/config/devices/cancelled_train/today_cancelled_trains.json';
    $response = @file_get_contents($apiUrl);
    echo $response !== false ? $response : json_encode(['error'=>'Cancelled trains data not available']);
    
} else if ($type === 'details' && $trainNo !== '') {
    // Sanitize train number
    $trainNo = preg_replace('/[^a-zA-Z0-9]/', '', $trainNo);
    
    // Fetch from remote API
    $apiUrl = $suburbanBase . '/config/cordinates/' . $trainNo . '.txt';
    $response = @file_get_contents($apiUrl);
    echo $response !== false ? $response : json_encode(['error'=>'Train details not found']);
    
} else {
    http_response_code(400);
    echo json_encode(['error'=>'Invalid request']);
}
>>>>>>> old-repo/main
?>
