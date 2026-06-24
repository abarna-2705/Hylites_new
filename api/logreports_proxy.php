<?php
/**
 * logreports_proxy.php
 * Server-side proxy for:
 *   https://suburban.trackmytrain.in/config/devices/Log-reports/getArrDepTime.php
 */

ini_set('display_errors', '0');
error_reporting(E_ALL & ~E_DEPRECATED & ~E_USER_DEPRECATED);

<<<<<<< HEAD
=======
require_once __DIR__ . '/../config/cors_handler.php';

>>>>>>> old-repo/main
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-cache, no-store');

$file = $_GET['file'] ?? '';

if (!preg_match(
    '/^logs\/[a-zA-Z0-9_-]+\/[0-9]{4}\/[A-Z]{3}\/[0-9]{2}-[0-9]{2}-[0-9]{4}\/[a-zA-Z0-9_-]+\.csv$/',
    $file
)) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid file path']);
    exit;
}
<<<<<<< HEAD

$upstreamUrl = 'https://suburban.trackmytrain.in/config/devices/Log-reports/getArrDepTime.php?file='
=======
$suburbanBase = rtrim(getenv('SURBAN_ORIGINS') ?: 'https://suburban.trackmytrain.in', '/');
$upstreamUrl = $suburbanBase . '/config/devices/Log-reports/getArrDepTime.php?file='
>>>>>>> old-repo/main
             . rawurlencode($file);

$userAgent = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

$response = false;
$httpCode = 0;
$errorMsg = '';

// Attempt 1: cURL with SSL Verification
if (function_exists('curl_init')) {
    $ch = curl_init($upstreamUrl);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT        => 12,
        CURLOPT_SSL_VERIFYPEER => true,
        CURLOPT_SSL_VERIFYHOST => 2,
        CURLOPT_HTTPHEADER     => [
            'Accept: application/json',
            'User-Agent: ' . $userAgent
        ],
        CURLOPT_FOLLOWLOCATION => true,
        CURLOPT_MAXREDIRS      => 3,
    ]);
    $response = curl_exec($ch);
    $httpCode = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
    if ($response === false) {
        $errorMsg = curl_error($ch);
    }
    curl_close($ch);
}

// Attempt 2: cURL without SSL Verification (if SSL check failed or returned 0)
if (($response === false || $httpCode === 0) && function_exists('curl_init')) {
    $ch = curl_init($upstreamUrl);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT        => 12,
        CURLOPT_SSL_VERIFYPEER => false,
        CURLOPT_SSL_VERIFYHOST => 0,
        CURLOPT_HTTPHEADER     => [
            'Accept: application/json',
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
            'header'        => "Accept: application/json\r\n" .
                               "User-Agent: " . $userAgent . "\r\n",
        ],
        'ssl' => [
            'verify_peer'      => true,
            'verify_peer_name' => true,
        ],
    ]);

    $streamResponse = @file_get_contents($upstreamUrl, false, $context);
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
            'header'        => "Accept: application/json\r\n" .
                               "User-Agent: " . $userAgent . "\r\n",
        ],
        'ssl' => [
            'verify_peer'      => false,
            'verify_peer_name' => false,
        ],
    ]);

    $streamResponse = @file_get_contents($upstreamUrl, false, $context);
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
    echo json_encode([
        'error' => 'Log data not available',
        'debug' => [
            'http_code' => $httpCode,
            'curl_error' => $errorMsg
        ]
    ]);
    exit;
}

// Ensure the response is valid JSON, otherwise return an empty array
json_decode($response);
if (json_last_error() !== JSON_ERROR_NONE) {
    echo json_encode([]); // Return empty array if upstream gave HTML/PHP error
    exit;
}

echo $response;
