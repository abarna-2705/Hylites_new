<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

// Handle CORS preflight
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Receive JSON data
$json = file_get_contents('php://input');
$data = json_decode($json, true);

if (!$data) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Invalid JSON data"]);
    exit;
}

// Extract base info for folder structure
$deviceId = $data['DeviceId'] ?? 'unknown_device';
$dateStr  = $data['Date'] ?? date('Y-m-d');

// Parse Date (format YYYY-MM-DD from JS toISOString)
$timestamp = strtotime($dateStr);
if (!$timestamp) {
    $timestamp = time();
}

// Folder structure: Year / Month (JAN) / Date (DD-MM-YYYY)
$year       = date("Y", $timestamp);
$month      = strtoupper(date("M", $timestamp));
$folderDate = date("d-m-Y", $timestamp);

// Point to the shared userDetails data directory at the root
$baseDir   = realpath(__DIR__ . '/../../userDetails');
$targetDir = "$baseDir/$year/$month/$folderDate";

// Create directories if they don't exist
if (!is_dir($targetDir)) {
    if (!mkdir($targetDir, 0777, true)) {
        http_response_code(500);
        echo json_encode(["status" => "error", "message" => "Failed to create directories"]);
        exit;
    }
}

// Log File Path
$filePath = "$targetDir/$deviceId.json";

// Prepare the log entry — separate dynamic GPS data from static info
$lat     = isset($data['lat']) ? (float)$data['lat'] : null;
$lng     = isset($data['lng']) ? (float)$data['lng'] : null;
$trainNo = isset($data['trainNo']) ? $data['trainNo'] : "";

if ($lat !== null) $lat = (float)number_format($lat, 6, '.', '');
if ($lng !== null) $lng = (float)number_format($lng, 6, '.', '');

$logEntry = [
    "time"    => $data['Time'] ?? date('H:i:s'),
    "lat"     => $lat,
    "lng"     => $lng,
    "trainNo" => $trainNo
];

// Load existing file content
$fileContent  = [];
$existingLogs = [];

if (file_exists($filePath)) {
    $existingContent = file_get_contents($filePath);
    $decoded = json_decode($existingContent, true);
    if (is_array($decoded)) {
        $fileContent = $decoded;
        if (isset($decoded['logs']) && is_array($decoded['logs'])) {
            $existingLogs = $decoded['logs'];
        }
    }
}

// Update static root keys from payload (excluding per-log keys)
foreach ($data as $key => $value) {
    if (!in_array($key, ['lat', 'lng', 'Time'])) {
        $fileContent[$key] = $value;
    }
}

// Append new GPS log entry
$existingLogs[]     = $logEntry;
$fileContent['logs'] = $existingLogs;

// Save
if (file_put_contents($filePath, json_encode($fileContent, JSON_PRETTY_PRINT))) {
    echo json_encode([
        "status"  => "success",
        "message" => "Data saved successfully",
        "path"    => "$year/$month/$folderDate/$deviceId.json"
    ]);
} else {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Failed to write file"]);
}
