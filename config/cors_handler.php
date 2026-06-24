<?php
/**
 * CORS Handler
 * Secure CORS implementation for API endpoints
 * 
 * Include this file at the top of all API endpoints:
 * require_once __DIR__ . '/../config/cors_handler.php';
 */

// Load configuration
if (file_exists(__DIR__ . '/secure_config.php')) {
    require_once __DIR__ . '/secure_config.php';
} else {
    // Fallback - CHANGE THESE IN PRODUCTION!
<<<<<<< HEAD
    define('ALLOWED_ORIGINS', ['https://yourdomain.com']);
=======
    define('ALLOWED_ORIGINS', ['https://hylites.trackmytrain.in','http://dev.trackmytrain.in']);
>>>>>>> old-repo/main
}

function handleCors() {
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    
    // Get allowed origins
    $allowedOrigins = defined('ALLOWED_ORIGINS') ? ALLOWED_ORIGINS : ['*'];
    
    // Check if origin is allowed
    if (in_array('*', $allowedOrigins)) {
        // WARNING: Wildcard CORS - only for development!
        // Remove this in production
        header("Access-Control-Allow-Origin: *");
    } elseif (in_array($origin, $allowedOrigins)) {
        header("Access-Control-Allow-Origin: $origin");
        header("Access-Control-Allow-Credentials: true");
    } else {
        // Origin not allowed - don't set CORS headers
        // The browser will block the request
        if (!empty($origin)) {
            error_log("CORS: Blocked origin: $origin from IP: " . $_SERVER['REMOTE_ADDR']);
        }
    }
    
    // Common CORS headers
    header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
    header("Access-Control-Allow-Headers: Content-Type, Authorization");
    header("Access-Control-Max-Age: 86400"); // 24 hours
    
    // Handle preflight requests
    if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
        http_response_code(200);
        exit;
    }
}

// Apply CORS headers
handleCors();
