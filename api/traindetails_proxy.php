<?php
/**
 * traindetails_proxy.php
 * Server-side proxy for https://suburban.trackmytrain.in/config/gettraindetails.php
 *
 * Accepted GET param:
 *   filename — alphanumeric/hyphen/underscore characters followed by .txt
 *              e.g. 12345.txt
 */

require_once __DIR__ . '/../config/cors_handler.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-cache, no-store');

$filename = $_GET['filename'] ?? '';

// Strict whitelist: only [a-zA-Z0-9_-] characters, must end with .txt
if (!preg_match('/^[a-zA-Z0-9_-]+\.txt$/', $filename)) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid filename']);
    exit;
}

$suburbanBase = rtrim(getenv('SURBAN_ORIGINS') ?: 'https://suburban.trackmytrain.in', '/');
$upstreamUrl = $suburbanBase . '/config/gettraindetails.php?filename=' . rawurlencode($filename);

$response = false;
$httpCode = 0;

if (function_exists('curl_init')) {
    $ch = curl_init($upstreamUrl);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT        => 10,
        CURLOPT_SSL_VERIFYPEER => true,
        CURLOPT_SSL_VERIFYHOST => 2,
        CURLOPT_HTTPHEADER     => ['Accept: application/json'],
        CURLOPT_FOLLOWLOCATION => true,
        CURLOPT_MAXREDIRS      => 3,
    ]);
    $response = curl_exec($ch);
    $httpCode = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
}

if ($response === false || $httpCode >= 400 || $httpCode === 0) {
    $context = stream_context_create([
        'http' => [
            'method'        => 'GET',
            'timeout'       => 10,
            'ignore_errors' => true,
            'header'        => "Accept: application/json\r\n",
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

if ($response === false || $httpCode >= 400 || $httpCode === 0) {
    http_response_code(502);
    echo json_encode(['error' => 'Train details not available']);
    exit;
}

json_decode($response, true);
if (json_last_error() !== JSON_ERROR_NONE) {
    http_response_code(502);
    echo json_encode(['error' => 'Invalid train details response']);
    exit;
}

echo $response;
