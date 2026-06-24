<?php
// auth_check.php
if (session_status() === PHP_SESSION_NONE) {
    // Basic session security settings
    ini_set('session.cookie_httponly', 1);
    ini_set('session.use_only_cookies', 1);
    session_start();
}

require_once __DIR__ . '/config/db.php';

$userId = null;

// 1. Fast Path: Check if user is already authenticated in this session
if (isset($_SESSION['user_id'])) {
    $userId = $_SESSION['user_id'];
} 
// 2. Fallback: Check for persistent cookie if session has expired or doesn't exist
elseif (isset($_COOKIE['hylites_auth'])) {
    $token = $_COOKIE['hylites_auth'];

    // Verify the token securely using prepared statement
    $stmt = $pdo->prepare("SELECT user_id FROM user_auth_tokens WHERE token = ? AND expires_at > NOW()");
    $stmt->execute([$token]);
    $auth = $stmt->fetch();

    if ($auth) {
        // Token is valid and not expired, restore session
        session_regenerate_id(true); // Prevent session fixation upon restoring session
        $_SESSION['user_id'] = $auth['user_id'];
        $userId = $auth['user_id'];
    } else {
        // Token is invalid or expired; clear the cookie to prevent unnecessary checks
        setcookie('hylites_auth', '', [
            'expires' => time() - 3600,
            'path' => '/',
            'httponly' => true,
            'samesite' => 'Lax'
        ]);
    }
}

// $userId is now null (guest) or the user's ID (logged in)
?>
