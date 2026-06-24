<?php
/**
 * api/contact_submit.php
 * Unified Submission API for Contact and Complaint/Suggestion Forms
 * 
 * =========================================================================
 * SQL TABLE STRUCTURE (Run this SQL script in your MySQL Database first!):
 * =========================================================================
 * 
<<<<<<< HEAD
 * CREATE TABLE IF NOT EXISTS contact_complaints (
=======
 * CREATE TABLE IF NOT EXISTS complaints_contact (
>>>>>>> old-repo/main
 *     id INT AUTO_INCREMENT PRIMARY KEY,
 *     type ENUM('contact', 'complaint', 'suggestion') NOT NULL,
 *     name VARCHAR(100) NULL,
 *     email VARCHAR(100) NULL,
 *     location VARCHAR(100) NULL,
 *     message TEXT NOT NULL,
 *     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
 * ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
 * 
 * =========================================================================
 */

require_once __DIR__ . '/../config/cors_handler.php';
require_once __DIR__ . '/../config/rate_limiter.php';

// Rate limit: 10 submissions per 5 minutes per IP
RateLimiter::check($_SERVER['REMOTE_ADDR'], 'contact_submit', 10, 300);

header("Content-Type: application/json; charset=utf-8");

// Handle CORS preflight
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Ensure the request method is POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode([
        "status" => "error", 
        "message" => "Method Not Allowed. Only POST requests are accepted."
    ]);
    exit;
}

// Receive payload: support both multipart FormData ($_POST) and JSON payload (php://input)
if (!empty($_POST)) {
    $data = $_POST;
} else {
    $json = file_get_contents('php://input');
    $data = json_decode($json, true);
    if (!is_array($data)) {
        $data = [];
    }
}

if (empty($data) && empty($_FILES)) {
    http_response_code(400);
    echo json_encode([
        "status" => "error", 
        "message" => "Bad Request. Invalid or empty submission payload."
    ]);
    exit;
}

// 🛡️ 1. Bot Honeypot & Anti-Spam Shield
if (!empty($data['website'])) {
    echo json_encode([
        "status" => "success",
        "message" => "Submission received successfully! (Spam filter triggered)"
    ]);
    exit;
}

// Extract and sanitize input variables
$type     = isset($data['type']) ? trim($data['type']) : '';
$name     = isset($data['name']) ? trim($data['name']) : null;
$email    = isset($data['email']) ? trim($data['email']) : null;
$location = isset($data['location']) ? trim($data['location']) : null;
$message  = isset($data['message']) ? trim($data['message']) : '';

// Secure File Upload Handling
$imagePath = null;

if (isset($_FILES['image']) && $_FILES['image']['error'] !== UPLOAD_ERR_NO_FILE) {
    $fileError = $_FILES['image']['error'];
    
    if ($fileError !== UPLOAD_ERR_OK) {
        http_response_code(400);
        echo json_encode([
            "status" => "error",
            "message" => "File upload failed with error code: " . $fileError
        ]);
        exit;
    }

    $fileTmpPath = $_FILES['image']['tmp_name'];
    $fileName = $_FILES['image']['name'];
    $fileSize = $_FILES['image']['size'];

    // Validate size limit (5MB)
    $maxSize = 5 * 1024 * 1024;
    if ($fileSize > $maxSize) {
        http_response_code(422);
        echo json_encode([
            "status" => "error",
            "message" => "Validation failed.",
            "errors" => ["image" => "File size exceeds 5MB limit."]
        ]);
        exit;
    }

    // Validate MIME type using finfo to inspect actual magic bytes
    $finfo = finfo_open(FILEINFO_MIME_TYPE);
    $mimeType = finfo_file($finfo, $fileTmpPath);
    finfo_close($finfo);

    $allowedMimeTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!in_array($mimeType, $allowedMimeTypes)) {
        http_response_code(422);
        echo json_encode([
            "status" => "error",
            "message" => "Validation failed.",
            "errors" => ["image" => "Invalid image format. Allowed formats are JPG, PNG, GIF, and WebP."]
        ]);
        exit;
    }

    // Map MIME type to a safe extension
    $extensionMap = [
        'image/jpeg' => 'jpg',
        'image/png'  => 'png',
        'image/gif'  => 'gif',
        'image/webp' => 'webp'
    ];
    $extension = isset($extensionMap[$mimeType]) ? $extensionMap[$mimeType] : 'jpg';

    // Target upload directory
    $uploadDir = dirname(__DIR__) . '/userComplaints/';
    
    // Create directory if not exists
    if (!file_exists($uploadDir)) {
        if (!mkdir($uploadDir, 0755, true)) {
            error_log("Failed to create upload directory: " . $uploadDir);
            http_response_code(500);
            echo json_encode([
                "status" => "error",
                "message" => "Failed to configure storage directory on the server."
            ]);
            exit;
        }
    }

    // Create a .htaccess file inside userComplaints/ to block executing PHP/scripts for security
    $htaccessPath = $uploadDir . '.htaccess';
    if (!file_exists($htaccessPath)) {
        $htaccessContent = "# Disable execution of scripts\n"
            . "<FilesMatch \"\\.(php|php5|php7|phtml|pl|py|cgi|asp|aspx|sh|xml|svg|html|htm|js)$\">\n"
            . "    Order Allow,Deny\n"
            . "    Deny from all\n"
            . "</FilesMatch>\n";
        @file_put_contents($htaccessPath, $htaccessContent);
    }

    // Generate secure random filename to prevent collisions and directory traversal
    $secureName = bin2hex(random_bytes(16)) . '.' . $extension;
    $destPath = $uploadDir . $secureName;

    // Move file to destination
    if (!move_uploaded_file($fileTmpPath, $destPath)) {
        error_log("Failed to move uploaded file to: " . $destPath);
        http_response_code(500);
        echo json_encode([
            "status" => "error",
            "message" => "Failed to save uploaded file on the server."
        ]);
        exit;
    }

    // Store relative path for database reference
    $imagePath = 'userComplaints/' . $secureName;
}

// 2. Validate Type Parameter
$allowed_types = ['contact', 'complaint', 'suggestion'];
if (!in_array($type, $allowed_types)) {
    http_response_code(400);
    echo json_encode([
        "status" => "error", 
        "message" => "Invalid submission type. Must be 'contact', 'complaint', or 'suggestion'."
    ]);
    exit;
}

// 3. Validation Logic based on Type
$errors = [];

if ($type === 'contact') {
    // Contact Form Validation Rules: All fields are mandatory
    if (empty($name)) {
        $errors['name'] = "Name field is required for contact submissions.";
    }
    if (empty($email)) {
        $errors['email'] = "Email field is required for contact submissions.";
    } elseif (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $errors['email'] = "Please provide a valid email address.";
    }
    if (empty($location)) {
        $errors['location'] = "Location field is required.";
    }
    if (empty($message)) {
        $errors['message'] = "Message field is required.";
    }
} else {
    // Complaint & Suggestion Validation Rules: Message is mandatory; Name/Email are optional
    if (empty($message)) {
        $errors['message'] = "Please enter your " . ($type === 'complaint' ? 'complaint' : 'suggestion') . ". This field cannot be empty.";
    }
    // If optional email is filled, validate it
    if (!empty($email) && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $errors['email'] = "Please provide a valid email address or leave it empty.";
    }
}

// Return errors if any validations failed
if (!empty($errors)) {
    http_response_code(422);
    echo json_encode([
        "status" => "error",
        "message" => "Validation failed.",
        "errors" => $errors
    ]);
    exit;
}

// Load secure database credentials from configuration
require_once __DIR__ . '/../config/secure_config.php';
$db_host = DB_HOST;
<<<<<<< HEAD
=======
$db_port = DB_PORT;
>>>>>>> old-repo/main
$db_name = DB_NAME;
$db_user = DB_USER;
$db_pass = DB_PASS;

try {
    // Create PDO connection with prepared statement exceptions enabled
<<<<<<< HEAD
    $dsn = "mysql:host=$db_host;dbname=$db_name;charset=utf8mb4";
=======
    $dsn = "mysql:host=$db_host;port=$db_port;dbname=$db_name;charset=utf8mb4";
>>>>>>> old-repo/main
    $options = [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ];
    
    $pdo = new PDO($dsn, $db_user, $db_pass, $options);
    
    // Prepare INSERT statement to protect against SQL injections
<<<<<<< HEAD
    $sql = "INSERT INTO contact_complaints (type, name, email, location, message, image_path) 
=======
    $sql = "INSERT INTO complaints_contact (type, name, email, location, message, image_path) 
>>>>>>> old-repo/main
            VALUES (:type, :name, :email, :location, :message, :image_path)";
            
    $stmt = $pdo->prepare($sql);
    
    // Bind parameters safely
    $stmt->execute([
        ':type'       => $type,
        ':name'       => ($name !== '' && $name !== null) ? $name : null,
        ':email'      => ($email !== '' && $email !== null) ? $email : null,
        ':location'   => ($location !== '' && $location !== null) ? $location : null,
        ':message'    => $message,
        ':image_path' => $imagePath
    ]);
    
    // Return high-fidelity success response
    echo json_encode([
        "status" => "success",
        "message" => "Your message has been saved successfully. Thank you for your feedback!"
    ]);
    
} catch (PDOException $e) {
    // TODO(security): Database logs shouldn't leak to public endpoints. 
    // We catch database errors, log details securely, and return a clean error guide to the user.
    error_log("Database Error: " . $e->getMessage());
    
    http_response_code(500);
    echo json_encode([
        "status" => "error",
<<<<<<< HEAD
        "message" => "Could not connect to the database or save your response. Please verify that your MySQL database configuration in 'api/contact_submit.php' matches your local credentials and the 'contact_complaints' table is successfully imported.",
=======
        "message" => "Could not connect to the database or save your response. Please verify that your MySQL database configuration in 'api/contact_submit.php' matches your local credentials and the 'complaints_contact' table is successfully imported.",
>>>>>>> old-repo/main
        "system_error" => $e->getCode() // Return safe error code, not raw query string
    ]);
}
?>
