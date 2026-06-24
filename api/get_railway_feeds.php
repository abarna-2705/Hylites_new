<?php
/**
 * api/get_railway_feeds.php
 * Caches and serves Indian Railway News from Google News RSS.
 * Automatically refreshes every 3 hours.
 */

header('Content-Type: application/json; charset=utf-8');

$cacheFile = __DIR__ . '/railway_feeds.json';
$url = "https://news.google.com/rss/search?q=indian+railways&hl=en-IN&gl=IN&ceid=IN:en";
$cacheDuration = 3 * 3600; // 3 hours

// Check if cached data exists and is fresh (within 3 hours)
if (file_exists($cacheFile) && (time() - filemtime($cacheFile)) < $cacheDuration) {
    $cachedData = @file_get_contents($cacheFile);
    if ($cachedData !== false) {
        $decoded = json_decode($cachedData, true);
        if ($decoded && isset($decoded['feeds'])) {
            echo $cachedData;
            exit;
        }
    }
}

// Fetch new data from RSS API
$opts = [
    "http" => [
        "method" => "GET",
        "header" => "User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/100.0.0.0 Safari/537.36\r\n",
        "timeout" => 15
    ]
];
$context = stream_context_create($opts);
$xmlStr = @file_get_contents($url, false, $context);

$feeds = [];
$success = false;

if ($xmlStr !== false && !empty($xmlStr)) {
    // Secure XML loading: Disable entity loading and external network connections to prevent XXE
    $originalEntityLoader = null;
    if (function_exists('libxml_disable_entity_loader')) {
        $originalEntityLoader = libxml_disable_entity_loader(true);
    }
    
    // Parse using LIBXML_NONET to explicitly disable external network lookups during parsing
    $xml = @simplexml_load_string($xmlStr, 'SimpleXMLElement', LIBXML_NONET | LIBXML_NOENT);
    
    if ($originalEntityLoader !== null && function_exists('libxml_disable_entity_loader')) {
        libxml_disable_entity_loader($originalEntityLoader);
    }

    if ($xml && isset($xml->channel->item)) {
        $idCounter = 1;
        foreach ($xml->channel->item as $item) {
            $title = (string)$item->title;
            $link = (string)$item->link;
            $pubDate = (string)$item->pubDate;
            
            // Extract source and clean title if possible
            $source = (string)$item->source;
            if (empty($source)) {
                $source = "Google News";
            }
            
            // Strip HTML and clean description
            $description = strip_tags((string)$item->description);
            if (empty($description)) {
                $description = "Latest updates about Indian Railways from " . $source . ".";
            }
            
            // Assign category based on title and description contents to match UI filter tabs
            $titleLower = strtolower($title . ' ' . $description);
            $category = 'updates';
            if (preg_match('/(scheme|ticket|concession|booking|tatkal|discount|senior|student|refund|fare|pay commission)/i', $titleLower)) {
                $category = 'schemes';
            } elseif (preg_match('/(safety|kavach|protection|shield|fire|signal|derail|accident|security|rpf|inspect|alert|collision)/i', $titleLower)) {
                $category = 'safety';
            }
            
            // Parse publish date to ISO-8601
            $dateTimestamp = strtotime($pubDate);
            $isoDate = $dateTimestamp ? date('c', $dateTimestamp) : date('c');
            
            $feeds[] = [
                "id" => $idCounter++,
                "title" => $title,
                "description" => $description,
                "category" => $category,
                "source" => $source,
                "date" => $isoDate,
                "link" => $link
            ];
            
            // Limit to 30 items
            if ($idCounter > 30) {
                break;
            }
        }
        $success = count($feeds) > 0;
    }
}

if ($success) {
    $outputData = [
        "lastUpdated" => date('c'),
        "totalFeeds" => count($feeds),
        "feeds" => $feeds
    ];
    
    $jsonData = json_encode($outputData, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    
    // Secure atomic file write to prevent write conflicts
    $tempFile = $cacheFile . '.' . uniqid('', true) . '.tmp';
    if (@file_put_contents($tempFile, $jsonData) !== false) {
        @chmod($tempFile, 0644);
        @rename($tempFile, $cacheFile);
    }
    
    echo $jsonData;
} else {
    // If API fetch fails, serve cached file as fallback (even if expired)
    if (file_exists($cacheFile)) {
        $cachedData = @file_get_contents($cacheFile);
        if ($cachedData !== false) {
            echo $cachedData;
            exit;
        }
    }
    
    // Critical fallback: serve structured empty list
    echo json_encode([
        "lastUpdated" => date('c'),
        "totalFeeds" => 0,
        "feeds" => []
    ]);
}
