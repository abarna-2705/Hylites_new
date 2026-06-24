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
// Helper to parse "DD-MM-YYYY"
// ─────────────────────────────────────────────
function parseDate($dateStr)
{
    return DateTime::createFromFormat('d-m-Y', $dateStr);
}

// ─────────────────────────────────────────────
// 1. Parameters (GET or JSON POST)
//    Supports: from_date, to_date, device_id (optional filter)
// ─────────────────────────────────────────────
$fromDateStr = $_REQUEST['from_date'] ?? null;
$toDateStr   = $_REQUEST['to_date']   ?? null;
$filterDevice = $_REQUEST['device_id'] ?? null; // optional: filter by specific device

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

            // Optional: filter by device_id (filename without .json = DeviceId)
            $fileDeviceId = pathinfo($file, PATHINFO_FILENAME);
            if ($filterDevice && $fileDeviceId !== $filterDevice) continue;

            $filePath = "$dayDir/$file";
            $content  = file_get_contents($filePath);
            $jsonData = json_decode($content, true);

            if ($jsonData) {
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
