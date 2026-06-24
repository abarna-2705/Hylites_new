<?php
header('Content-Type: application/json');
require_once __DIR__ . '/../auth_check.php';
require_once __DIR__ . '/../config/db.php';

if ($userId === null) {
    http_response_code(401);
    echo json_encode(['error' => 'Not authenticated']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);

if (!isset($input['train_no']) || !isset($input['from_to'])) {
    http_response_code(400);
    echo json_encode(['error' => 'Missing train_no or from_to parameters']);
    exit;
}

$trainNo = trim($input['train_no']);
$fromTo = trim($input['from_to']);

try {
    // Check if it's already a favourite
    $stmt = $pdo->prepare("SELECT id FROM favourite_trains WHERE user_id = ? AND train_no = ?");
    $stmt->execute([$userId, $trainNo]);
    $existing = $stmt->fetch();

    if ($existing) {
        // Remove it
        $stmtDel = $pdo->prepare("DELETE FROM favourite_trains WHERE id = ?");
        $stmtDel->execute([$existing['id']]);
        echo json_encode(['status' => 'removed']);
    } else {
        // Add it
        $stmtAdd = $pdo->prepare("INSERT INTO favourite_trains (user_id, train_no, from_to) VALUES (?, ?, ?)");
        $stmtAdd->execute([$userId, $trainNo, $fromTo]);
        echo json_encode(['status' => 'added']);
    }
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Database error']);
}
