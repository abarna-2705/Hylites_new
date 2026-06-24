<?php
/**
 * GPS Proxy - Routes GPS calls through the server instead of exposing
 * third-party tracking endpoint (spotmytrain.co.in) directly to the browser.
 * This prevents ISP deep-packet inspection from flagging the site.
 */

ini_set('display_errors', '0');
error_reporting(E_ALL & ~E_DEPRECATED & ~E_USER_DEPRECATED);

require_once __DIR__ . '/../config/cors_handler.php';
require_once __DIR__ . '/../config/rate_limiter.php';

// Rate limit: 100 requests per hour per IP
RateLimiter::check($_SERVER['REMOTE_ADDR'], 'gps_proxy', 100, 3600);

header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

define('GPS_UPSTREAM', 'https://spotmytrain.co.in/live-tracking/getusersGps.php');
define('REQUEST_TIMEOUT', 10);

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    // Proxy GET request (fetch live coords for a train)
    $trainNo = isset($_GET['trainNo']) ? preg_replace('/[^a-zA-Z0-9]/', '', $_GET['trainNo']) : '';
    $date    = isset($_GET['date'])    ? preg_replace('/[^0-9\-]/', '', $_GET['date'])         : '';

    if (empty($trainNo)) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Missing trainNo']);
        exit;
    }

    $params  = http_build_query(['trainNo' => $trainNo, 'date' => $date]);
    $url     = GPS_UPSTREAM . '?' . $params;

    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT        => REQUEST_TIMEOUT,
        CURLOPT_SSL_VERIFYPEER => true,
        CURLOPT_SSL_VERIFYHOST => 2,
        CURLOPT_HTTPHEADER     => ["Accept: application/json"],
        CURLOPT_FOLLOWLOCATION => true
    ]);
    
    $raw = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    if ($raw === false || $httpCode >= 400) {
        http_response_code(502);
        echo json_encode(['status' => 'error', 'message' => 'Upstream unavailable']);
        exit;
    }

    echo $raw;

} elseif ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // Proxy POST request (send GPS coords from a user on board)
    $json = file_get_contents('php://input');
    $data = json_decode($json, true);

    if (!$data) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Invalid JSON payload']);
        exit;
    }

    // Sanitise expected fields before forwarding
    $allowed = ['deviceId', 'trainNo', 'coords', 'speed', 'accuracy', 'heading', 'startDate', 'timestamp'];
    $payload = [];
    foreach ($allowed as $key) {
        if (isset($data[$key])) {
            $payload[$key] = $data[$key];
        }
    }

    $ch = curl_init(GPS_UPSTREAM);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT        => REQUEST_TIMEOUT,
        CURLOPT_SSL_VERIFYPEER => true,
        CURLOPT_SSL_VERIFYHOST => 2,
        CURLOPT_POST           => true,
        CURLOPT_POSTFIELDS     => json_encode($payload),
        CURLOPT_HTTPHEADER     => [
            "Content-Type: application/json",
            "Accept: application/json"
        ],
        CURLOPT_FOLLOWLOCATION => true
    ]);
    
    $raw = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    if ($raw === false || $httpCode >= 400) {
        http_response_code(502);
        echo json_encode(['status' => 'error', 'message' => 'Upstream unavailable']);
        exit;
    }

    echo $raw;

} else {
    http_response_code(405);
    echo json_encode(['status' => 'error', 'message' => 'Method not allowed']);
}
