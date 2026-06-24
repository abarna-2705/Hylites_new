<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// ─────────────────────────────────────────────
// Haversine Distance (returns km)
// ─────────────────────────────────────────────
function haversineDistance($lat1, $lng1, $lat2, $lng2)
{
    $earthRadius = 6371;
    $dLat = deg2rad($lat2 - $lat1);
    $dLng = deg2rad($lng2 - $lng1);
    $a = sin($dLat / 2) * sin($dLat / 2)
       + cos(deg2rad($lat1)) * cos(deg2rad($lat2))
       * sin($dLng / 2) * sin($dLng / 2);
    $c = 2 * atan2(sqrt($a), sqrt(1 - $a));
    return $earthRadius * $c;
}

// ─────────────────────────────────────────────
// Find nearest station from extracted_stations.json
// ─────────────────────────────────────────────
function findNearestStation($lat, $lng, $stations)
{
    $nearestName = '-';
    $minDist     = PHP_INT_MAX;

    foreach ($stations as $code => $stationData) {
        foreach ($stationData as $stationName => $coords) {
            $dist = haversineDistance($lat, $lng, $coords[0], $coords[1]);
            if ($dist < $minDist) {
                $minDist     = $dist;
                $nearestName = $stationName;
            }
        }
    }

    return $nearestName;
}

// ─────────────────────────────────────────────
// Load extracted_stations.json
// Try multiple known paths for compatibility
// ─────────────────────────────────────────────
$stations = [];
$stationCandidates = [
    '/home/mmts/public_html/suburban.trackmytrain.in/config/devices/userLocation/extracted_stations.json',
    realpath(__DIR__ . '/../../assets/jsondata/extracted_stations.json'),
    realpath(__DIR__ . '/../../../assets/jsondata/extracted_stations.json'),
];
foreach ($stationCandidates as $path) {
    if ($path && file_exists($path)) {
        $stationsJson = file_get_contents($path);
        $stations     = json_decode($stationsJson, true) ?: [];
        break;
    }
}

// ─────────────────────────────────────────────
// Helper to parse "DD-MM-YYYY"
// ─────────────────────────────────────────────
function parseDate($dateStr)
{
    return DateTime::createFromFormat('d-m-Y', $dateStr);
}

// ─────────────────────────────────────────────
// 1. Parameters (GET or JSON POST)
// ─────────────────────────────────────────────
$fromDateStr = $_REQUEST['from_date'] ?? null;
$toDateStr   = $_REQUEST['to_date']   ?? null;

$targetDates = [];

if ($fromDateStr && $toDateStr) {
    $start = parseDate($fromDateStr);
    $end   = parseDate($toDateStr);
    if (!$start || !$end) {
        die(json_encode(["status" => "error", "message" => "Invalid date format. Use DD-MM-YYYY"]));
    }
    $current = clone $start;
    while ($current <= $end) {
        $targetDates[] = $current->format('d-m-Y');
        $current->modify('+1 day');
    }
} elseif ($toDateStr) {
    if (!parseDate($toDateStr)) {
        die(json_encode(["status" => "error", "message" => "Invalid date format. Use DD-MM-YYYY"]));
    }
    $targetDates[] = $toDateStr;
} elseif ($fromDateStr) {
    if (!parseDate($fromDateStr)) {
        die(json_encode(["status" => "error", "message" => "Invalid date format. Use DD-MM-YYYY"]));
    }
    $targetDates[] = $fromDateStr;
} else {
    die(json_encode(["status" => "error", "message" => "Please provide from_date and/or to_date (DD-MM-YYYY)."]));
}

// ─────────────────────────────────────────────
// 2. Fetch Data from shared userDetails directory
// ─────────────────────────────────────────────
$baseDir = realpath(__DIR__ . '/../../userDetails');
$allData = [];

foreach ($targetDates as $dateStr) {
    $dt     = DateTime::createFromFormat('d-m-Y', $dateStr);
    $year   = $dt->format('Y');
    $month  = strtoupper($dt->format('M'));
    $dayDir = "$baseDir/$year/$month/$dateStr";

    if (is_dir($dayDir)) {
        $files = scandir($dayDir);
        foreach ($files as $file) {
            if ($file === '.' || $file === '..') continue;
            if (pathinfo($file, PATHINFO_EXTENSION) !== 'json') continue;

            $filePath = "$dayDir/$file";
            $content  = file_get_contents($filePath);
            $jsonData = json_decode($content, true);

            if ($jsonData) {
                // Station lookup
                $inStation  = '-';
                $inTime     = '-';
                $outStation = '-';
                $outTime    = '-';

                if (!empty($jsonData['logs']) && is_array($jsonData['logs'])) {
                    $logs     = $jsonData['logs'];
                    $firstLog = $logs[0];
                    $lastLog  = end($logs);

                    if (isset($firstLog['lat'], $firstLog['lng'])) {
                        $inStation = !empty($stations)
                            ? findNearestStation((float)$firstLog['lat'], (float)$firstLog['lng'], $stations)
                            : '-';
                        $inTime = $firstLog['time'] ?? '-';
                    }

                    if (isset($lastLog['lat'], $lastLog['lng'])) {
                        $outStation = !empty($stations)
                            ? findNearestStation((float)$lastLog['lat'], (float)$lastLog['lng'], $stations)
                            : '-';
                        $outTime = $lastLog['time'] ?? '-';
                    }
                }

                $jsonData['InStation']  = $inStation;
                $jsonData['InTime']     = $inTime;
                $jsonData['OutStation'] = $outStation;
                $jsonData['OutTime']    = $outTime;

                $allData[] = $jsonData;
            }
        }
    }
}

// ─────────────────────────────────────────────
// 3. Return Response
// ─────────────────────────────────────────────
echo json_encode([
    "status" => "success",
    "count"  => count($allData),
    "data"   => $allData
]);
