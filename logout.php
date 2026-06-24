<?php
// logout.php
if (session_status() === PHP_SESSION_NONE) session_start();
require_once __DIR__ . '/config/db.php';

// === CLEAR PERSISTENT LOGIN ===
if (isset($_COOKIE['hylites_auth'])) {
    $token = $_COOKIE['hylites_auth'];
    
    // Delete the token from the database
    $stmt = $pdo->prepare("DELETE FROM user_auth_tokens WHERE token = ?");
    $stmt->execute([$token]);
    
    // Clear the cookie by setting expiration to the past
    setcookie('hylites_auth', '', [
        'expires' => time() - 3600,
        'path' => '/',
        'httponly' => true,
        'samesite' => 'Lax'
    ]);
}

// Unset all session variables
$_SESSION = [];

// Destroy the session cookie if it exists
if (ini_get("session.use_cookies")) {
    $params = session_get_cookie_params();
    setcookie(session_name(), '', time() - 42000,
        $params["path"], $params["domain"],
        $params["secure"], $params["httponly"]
    );
}

// Destroy the session
session_destroy();

// Redirect to login page
header("Location: login.php");
exit;
?>
