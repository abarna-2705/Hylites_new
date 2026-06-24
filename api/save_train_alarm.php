<?php
header('Content-Type: application/json');
require_once '../config/db.php';
require_once '../auth_check.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['status' => 'error', 'message' => 'Invalid request method']);
    exit;
}

if ($userId === null) {
    echo json_encode(['status' => 'error', 'message' => 'Unauthorized']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);
$train_no = $input['train_no'] ?? '';
$start_station = $input['start_station'] ?? '';
$from_time = $input['from_time'] ?? '';
$to_time = $input['to_time'] ?? '';

if (empty($train_no) || empty($start_station) || empty($from_time) || empty($to_time)) {
    echo json_encode(['status' => 'error', 'message' => 'All fields are required']);
    exit;
}

try {
    $stmt = $pdo->prepare("
        INSERT INTO train_alarms (user_id, train_no, start_station, from_time, to_time) 
        VALUES (?, ?, ?, ?, ?)
    ");
    $stmt->execute([$userId, $train_no, $start_station, $from_time, $to_time]);
    echo json_encode(['status' => 'success', 'message' => 'Alarm saved successfully']);
} catch (PDOException $e) {
    echo json_encode(['status' => 'error', 'message' => 'Database error: ' . $e->getMessage()]);
}
