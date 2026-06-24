<?php
/**
 * cancelled_trains.php
 * Proxy for cancelled train data from suburban.trackmytrain.in
 * Secured version with proper CORS and external API calls
 */
require_once __DIR__ . '/../config/cors_handler.php';
header('Content-Type: application/json');

// Load suburban base URL from .env
$suburbanBase = rtrim(getenv('SURBAN_ORIGINS') ?: 'https://suburban.trackmytrain.in', '/');

$type = isset($_GET['type']) ? $_GET['type'] : 'list';
$trainNo = isset($_GET['train_no']) ? $_GET['train_no'] : '';

if ($type === 'list') {
    // Fetch from remote API instead of hardcoded path
    $apiUrl = $suburbanBase . '/config/devices/cancelled_train/today_cancelled_trains.json';
    $response = @file_get_contents($apiUrl);
    echo $response !== false ? $response : json_encode(['error'=>'Cancelled trains data not available']);
    
} else if ($type === 'details' && $trainNo !== '') {
    // Sanitize train number
    $trainNo = preg_replace('/[^a-zA-Z0-9]/', '', $trainNo);
    
    // Fetch from remote API
    $apiUrl = $suburbanBase . '/config/cordinates/' . $trainNo . '.txt';
    $response = @file_get_contents($apiUrl);
    echo $response !== false ? $response : json_encode(['error'=>'Train details not found']);
    
} else {
    http_response_code(400);
    echo json_encode(['error'=>'Invalid request']);
}
?>
