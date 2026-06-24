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
$token = $input['token'] ?? null;

if (!$token) {
    echo json_encode(['status' => 'error', 'message' => 'Token is required']);
    exit;
}

try {
    // Insert or update token for this user
    $stmt = $pdo->prepare("
        INSERT INTO user_fcm_tokens (user_id, token) 
        VALUES (?, ?) 
        ON DUPLICATE KEY UPDATE user_id = VALUES(user_id)
    ");
    $stmt->execute([$userId, $token]);
    echo json_encode(['status' => 'success', 'message' => 'Token saved']);
} catch (PDOException $e) {
    echo json_encode(['status' => 'error', 'message' => 'Database error: ' . $e->getMessage()]);
}
