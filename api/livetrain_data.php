<?php
/**
 * livetrain_data.php
 * Server-side proxy for https://suburban.trackmytrain.in/config/livetrain.php
 * Keeps the cross-origin fetch off the browser so ISP DPI cannot flag it.
 */

ini_set('display_errors', '0');
error_reporting(E_ALL & ~E_DEPRECATED & ~E_USER_DEPRECATED);

require_once __DIR__ . '/../config/cors_handler.php';
require_once __DIR__ . '/../config/rate_limiter.php';

// Rate limit: 100 requests per hour per IP
RateLimiter::check($_SERVER['REMOTE_ADDR'], 'livetrain_data', 100, 3600);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-cache, no-store');
<<<<<<< HEAD

$upstreamUrl = 'https://suburban.trackmytrain.in/config/livetrain.php';
=======
$suburbanBase = rtrim(getenv('SURBAN_ORIGINS') ?: 'https://suburban.trackmytrain.in', '/');

$upstreamUrl = $suburbanBase . '/config/livetrain.php';
>>>>>>> old-repo/main
$cacheFile = __DIR__ . '/livetrain_data_cache.json';
$cacheTtlSeconds = 300; // 5 minutes

$response = false;
$httpCode = 0;

if (function_exists('curl_init')) {
    $ch = curl_init($upstreamUrl);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT        => 15,
        CURLOPT_SSL_VERIFYPEER => true,
        CURLOPT_SSL_VERIFYHOST => 2,
        CURLOPT_HTTPHEADER     => ['Accept: application/json'],
        CURLOPT_FOLLOWLOCATION => true,
        CURLOPT_MAXREDIRS      => 3,
    ]);
    $response = curl_exec($ch);
    $httpCode = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
}

if ($response === false || $httpCode >= 400 || $httpCode === 0) {
    $context = stream_context_create([
        'http' => [
            'method'        => 'GET',
            'timeout'       => 15,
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

if ($response !== false && $httpCode > 0 && $httpCode < 400) {
    json_decode($response, true);
    if (json_last_error() === JSON_ERROR_NONE) {
        @file_put_contents($cacheFile, $response, LOCK_EX);
        echo $response;
        exit;
    }
}

if (file_exists($cacheFile)) {
    $cached = @file_get_contents($cacheFile);
    if ($cached !== false && $cached !== '') {
        json_decode($cached, true);
        if (json_last_error() === JSON_ERROR_NONE) {
            // Mark stale responses so observability is possible in browser/network logs.
            $cacheAge = time() - (int) @filemtime($cacheFile);
            header('X-LiveTrain-Cache: HIT');
            header('X-LiveTrain-Cache-Age: ' . $cacheAge);

            // If cache is old, still serve it to avoid blank UI on intermittent upstream outages.
            if ($cacheAge > $cacheTtlSeconds) {
                header('X-LiveTrain-Cache-Stale: 1');
            }

            echo $cached;
            exit;
        }
    }
}

http_response_code(502);
echo json_encode(['error' => 'Live train upstream unavailable and cache miss']);
