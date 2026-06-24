<?php
/**
 * livetrain_proxy.php
 * Serves livetrain.js from the upstream server, caching it locally for
 * 6 hours. This keeps the external JS off the browser's radar so ISP
 * deep-packet inspection does not flag cross-origin script injection.
 */

$cacheFile    = __DIR__ . '/livetrain_cache.js';
$cacheTTL     = 6 * 3600; // 6 hours
<<<<<<< HEAD
$upstreamUrl  = 'https://suburban.trackmytrain.in/config/livetrain.js';
=======
$suburbanBase = rtrim(getenv('SURBAN_ORIGINS') ?: 'https://suburban.trackmytrain.in', '/');
$upstreamUrl  = $suburbanBase . '/config/livetrain.js';
>>>>>>> old-repo/main

header('Content-Type: application/javascript; charset=utf-8');
header('Cache-Control: public, max-age=3600');

// Force clear old cache if it does not contain the correct replacement path
if (file_exists($cacheFile)) {
    $cachedContent = @file_get_contents($cacheFile);
    if ($cachedContent !== false && strpos($cachedContent, '/config/livetrain.php') !== false) {
        @unlink($cacheFile);
    }
}

// Serve from cache if fresh enough
if (file_exists($cacheFile) && (time() - filemtime($cacheFile)) < $cacheTTL) {
    readfile($cacheFile);
    exit;
}

// Fetch from upstream
$ctx = stream_context_create([
    'http' => [
        'method'  => 'GET',
        'timeout' => 10,
        'header'  => "Accept: */*\r\n"
    ],
    'ssl' => [
        'verify_peer'      => false,
        'verify_peer_name' => false
    ]
]);

$content = @file_get_contents($upstreamUrl, false, $ctx);

if ($content !== false) {
    // Rewrite the upstream livetrain API URL so the browser calls our own proxy
    $content = str_replace(
        '/config/livetrain.php',
        '/api/livetrain_data.php',
        $content
    );
    file_put_contents($cacheFile, $content);
    echo $content;
} elseif (file_exists($cacheFile)) {
    // Stale cache is better than nothing
    readfile($cacheFile);
} else {
    // Fallback empty stub so dependent scripts don't crash
    echo '/* livetrain.js could not be loaded */';
}
?>
