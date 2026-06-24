<?php
/**
 * Secure Configuration File
 * 
 * INSTRUCTIONS:
 * 1. Copy this file to: config/secure_config.php (create config/ folder)
 * 2. Update the values below with your actual credentials
 * 3. Add config/ to .gitignore
 * 4. Set file permissions: chmod 600 config/secure_config.php
 */

// Database Configuration
define('DB_HOST', getenv('DB_HOST') ?: 'localhost');
define('DB_NAME', getenv('DB_NAME') ?: 'your_database_name');
define('DB_USER', getenv('DB_USER') ?: 'your_database_user');
define('DB_PASS', getenv('DB_PASS') ?: 'your_secure_password');

// Security Configuration
define('SECRET_KEY', getenv('SECRET_KEY') ?: bin2hex(random_bytes(32)));

// Allowed Origins for CORS (comma-separated)
// IMPORTANT: Replace with your actual domain(s)
$allowed_origins_string = getenv('ALLOWED_ORIGINS') ?: 'https://yourdomain.com,https://www.yourdomain.com';
define('ALLOWED_ORIGINS', explode(',', $allowed_origins_string));

// Rate Limiting Configuration
define('RATE_LIMIT_REQUESTS', 100); // requests per window
define('RATE_LIMIT_WINDOW', 3600);  // window in seconds (1 hour)

// File Upload Configuration
define('MAX_UPLOAD_SIZE', 5 * 1024 * 1024);  // 5MB
define('MAX_PAYLOAD_SIZE', 100 * 1024);       // 100KB for JSON payloads

// Session Configuration
ini_set('session.cookie_httponly', 1);
ini_set('session.cookie_secure', 1);
ini_set('session.use_strict_mode', 1);
ini_set('session.cookie_samesite', 'Strict');

// Timezone
date_default_timezone_set('Asia/Kolkata');

// Error Reporting (disable in production)
ini_set('display_errors', '0');
ini_set('display_startup_errors', '0');
error_reporting(E_ALL);
ini_set('log_errors', '1');
ini_set('error_log', __DIR__ . '/../logs/php_errors.log');
