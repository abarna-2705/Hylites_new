<?php
/**
 * getNearbyFacilities.php
 * Returns nearby facilities within 1000 m of a given station coordinate.
 * Source: OpenStreetMap Overpass API — no API key required.
 *
 * GET params:
 *   lat      float  Station latitude
 *   lng      float  Station longitude
 *   station  string Station name (optional, for labelling)
 *   code     string Station code (optional, used as part of cache key)
 *
 * Response JSON:
 *   { station, code, radius, source, sourceLabel, categories: { atms, restaurants,
 *     hospitals, pharmacies, restrooms, bus_stops, taxi_stands } }
 *   Each category value is an array of { name, fallback, distance } objects,
 *   sorted by distance ascending, deduplicated by coordinate+name.
 */

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-cache, no-store');

/* ── Input validation ─────────────────────────────────────────────────── */
$lat         = isset($_GET['lat'])     ? (float) $_GET['lat']              : 0.0;
$lng         = isset($_GET['lng'])     ? (float) $_GET['lng']              : 0.0;
$stationName = isset($_GET['station']) ? trim((string) $_GET['station'])   : '';
$stationCode = isset($_GET['code'])    ? trim(strtoupper((string) $_GET['code'])) : '';

// Rough bounding box for India
if ($lat < 6.0 || $lat > 38.0 || $lng < 68.0 || $lng > 98.0) {
    http_response_code(400);
    echo json_encode(['error' => 'Coordinates out of range for India']);
    exit;
}

/* ── Server-side cache (24 h) ─────────────────────────────────────────── */
$cacheDir  = __DIR__ . '/cache';
$cacheKey  = md5(
    number_format($lat, 5, '.', '') . ':' .
    number_format($lng, 5, '.', '') . ':' .
    $stationCode . ':getNearby'
);
$cacheFile = $cacheDir . '/nearby_' . $cacheKey . '.json';
$cacheTtl  = 86400; // 24 hours

if (!is_dir($cacheDir)) {
    @mkdir($cacheDir, 0775, true);
}

if (is_file($cacheFile) && (time() - (int) filemtime($cacheFile) < $cacheTtl)) {
    $cached = @file_get_contents($cacheFile);
    if ($cached !== false && $cached !== '') {
        echo $cached;
        exit;
    }
}

/* ── Overpass query ───────────────────────────────────────────────────── */
$radius = 1000;

$overpassQuery = <<<OVERPASS
[out:json][timeout:30];
(
  nwr(around:$radius,$lat,$lng)[amenity=atm];
  nwr(around:$radius,$lat,$lng)[amenity=restaurant];
  nwr(around:$radius,$lat,$lng)[amenity=fast_food];
  nwr(around:$radius,$lat,$lng)[amenity=cafe];
  nwr(around:$radius,$lat,$lng)[amenity=food_court];
  nwr(around:$radius,$lat,$lng)[amenity=hospital];
  nwr(around:$radius,$lat,$lng)[amenity=clinic];
  nwr(around:$radius,$lat,$lng)[amenity=doctors];
  nwr(around:$radius,$lat,$lng)[amenity=pharmacy];
  nwr(around:$radius,$lat,$lng)[amenity=toilets];
  nwr(around:$radius,$lat,$lng)[highway=bus_stop];
  nwr(around:$radius,$lat,$lng)[amenity=bus_station];
  nwr(around:$radius,$lat,$lng)[amenity=taxi];
  nwr(around:$radius,$lat,$lng)[amenity=taxi_rank];
);
out center tags;
OVERPASS;

$overpassUrl = 'https://overpass-api.de/api/interpreter?data=' . rawurlencode($overpassQuery);

/* ── HTTP fetch helper ────────────────────────────────────────────────── */
function fetchUrlText(string $url, int &$httpCode): string
{
    if (function_exists('curl_init')) {
        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_FOLLOWLOCATION => true,
            CURLOPT_MAXREDIRS      => 3,
            CURLOPT_TIMEOUT        => 35,
            CURLOPT_CONNECTTIMEOUT => 10,
            CURLOPT_HTTPHEADER     => ['User-Agent: HyliteTrainApp/1.0'],
            CURLOPT_ENCODING       => '',
        ]);
        $body     = (string) curl_exec($ch);
        $httpCode = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);
        return $body;
    }

    // Fallback: file_get_contents
    $ctx = stream_context_create([
        'http' => [
            'method'     => 'GET',
            'timeout'    => 35,
            'user_agent' => 'HyliteTrainApp/1.0',
        ],
    ]);
    $body     = @file_get_contents($url, false, $ctx);
    $httpCode = 200;
    if ($body === false) {
        $httpCode = 0;
        return '';
    }
    return $body;
}

/* ── Haversine distance (metres) ──────────────────────────────────────── */
function haversineDistance(float $lat1, float $lng1, float $lat2, float $lng2): float
{
    $R     = 6371000.0;
    $dLat  = ($lat2 - $lat1) * M_PI / 180.0;
    $dLng  = ($lng2 - $lng1) * M_PI / 180.0;
    $a     = sin($dLat / 2) ** 2
           + cos($lat1 * M_PI / 180.0) * cos($lat2 * M_PI / 180.0) * sin($dLng / 2) ** 2;
    return $R * 2.0 * atan2(sqrt($a), sqrt(1.0 - $a));
}

/* ── Category resolver ────────────────────────────────────────────────── */
function resolveFacilityCategory(array $tags): ?string
{
    $amenity = strtolower((string) ($tags['amenity'] ?? ''));
    $highway = strtolower((string) ($tags['highway'] ?? ''));

    if ($amenity === 'atm')                                                          return 'atms';
    if (in_array($amenity, ['restaurant', 'fast_food', 'cafe', 'food_court'], true)) return 'restaurants';
    if (in_array($amenity, ['hospital', 'clinic', 'doctors'], true))                 return 'hospitals';
    if ($amenity === 'pharmacy')                                                     return 'pharmacies';
    if ($amenity === 'toilets')                                                      return 'restrooms';
    if ($highway === 'bus_stop' || $amenity === 'bus_station')                       return 'bus_stops';
    if (in_array($amenity, ['taxi', 'taxi_rank'], true))                             return 'taxi_stands';

    return null;
}

/* ── Fallback name for unnamed features ──────────────────────────────── */
function buildFallbackName(string $category): string
{
    $fallbacks = [
        'atms'        => 'ATM',
        'restaurants' => 'Restaurant',
        'hospitals'   => 'Hospital',
        'pharmacies'  => 'Pharmacy',
        'restrooms'   => 'Public Toilet',
        'bus_stops'   => 'Bus Stop',
        'taxi_stands' => 'Taxi Stand',
    ];
    return $fallbacks[$category] ?? 'Facility';
}

/* ── Fetch from Overpass ──────────────────────────────────────────────── */
$httpCode = 0;
$rawBody  = fetchUrlText($overpassUrl, $httpCode);

if ($httpCode < 200 || $httpCode >= 300 || $rawBody === '') {
    $errMsg = "Overpass API returned HTTP $httpCode";
    if ($rawBody !== '') {
        // Try to extract a short message from the response
        if (preg_match('/<p[^>]*>(.*?)<\/p>/s', $rawBody, $m)) {
            $errMsg .= ': ' . strip_tags($m[1]);
        }
    }
    http_response_code(502);
    echo json_encode(['error' => $errMsg]);
    exit;
}

$overpassData = @json_decode($rawBody, true);
if (!is_array($overpassData) || !isset($overpassData['elements'])) {
    http_response_code(502);
    echo json_encode(['error' => 'Invalid JSON from Overpass API']);
    exit;
}

/* ── Parse & categorise elements ─────────────────────────────────────── */
$categories = [
    'atms'        => [],
    'restaurants' => [],
    'hospitals'   => [],
    'pharmacies'  => [],
    'restrooms'   => [],
    'bus_stops'   => [],
    'taxi_stands' => [],
];
$seen = [];

foreach ($overpassData['elements'] as $el) {
    if (!isset($el['tags'])) continue;

    // Resolve lat/lng — ways/relations use centre
    $elLat = null;
    $elLng = null;
    if (isset($el['lat'], $el['lon'])) {
        $elLat = (float) $el['lat'];
        $elLng = (float) $el['lon'];
    } elseif (isset($el['center']['lat'], $el['center']['lon'])) {
        $elLat = (float) $el['center']['lat'];
        $elLng = (float) $el['center']['lon'];
    }
    if ($elLat === null) continue;

    $cat = resolveFacilityCategory($el['tags']);
    if ($cat === null) continue;

    $name     = trim((string) ($el['tags']['name'] ?? $el['tags']['name:en'] ?? ''));
    $fallback = buildFallbackName($cat);
    $dist     = haversineDistance($lat, $lng, $elLat, $elLng);

    // Deduplication key: rounded coords + name
    $dedupeKey = $cat . ':' . round($elLat, 4) . ':' . round($elLng, 4) . ':' . strtolower($name);
    if (isset($seen[$dedupeKey])) continue;
    $seen[$dedupeKey] = true;

    $categories[$cat][] = [
        'name'     => $name !== '' ? $name : $fallback,
        'fallback' => $fallback,
        'distance' => round($dist),
    ];
}

// Sort each category by distance ascending
foreach ($categories as $cat => &$items) {
    usort($items, static fn($a, $b) => $a['distance'] <=> $b['distance']);
}
unset($items);

/* ── Build and cache response ─────────────────────────────────────────── */
$response = json_encode([
    'station'     => $stationName ?: $stationCode,
    'code'        => $stationCode,
    'radius'      => $radius,
    'source'      => 'overpass',
    'sourceLabel' => 'OpenStreetMap via Overpass API',
    'categories'  => $categories,
], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

if ($response !== false) {
    @file_put_contents($cacheFile, $response);
}

echo $response;
