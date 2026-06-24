<?php
/**
 * Input Validation and Sanitization Utilities
 * 
 * Usage:
 * require_once __DIR__ . '/../config/validation.php';
 */

class InputValidator {
    /**
     * Sanitize string input
     */
    public static function sanitizeString($input, $maxLength = 255) {
        $input = trim($input);
        $input = strip_tags($input);
        $input = htmlspecialchars($input, ENT_QUOTES, 'UTF-8');
        
        if ($maxLength > 0 && strlen($input) > $maxLength) {
            $input = substr($input, 0, $maxLength);
        }
        
        return $input;
    }
    
    /**
     * Validate and sanitize email
     */
    public static function sanitizeEmail($email) {
        $email = trim($email);
        $email = filter_var($email, FILTER_SANITIZE_EMAIL);
        
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            return false;
        }
        
        return $email;
    }
    
    /**
     * Validate train number format
     */
    public static function validateTrainNumber($trainNo) {
        // Train numbers are typically 4-5 digits
        if (preg_match('/^[0-9]{4,5}[A-Z]?$/', $trainNo)) {
            return $trainNo;
        }
        return false;
    }
    
    /**
     * Sanitize device ID
     */
    public static function sanitizeDeviceId($deviceId) {
        // Only allow alphanumeric, hyphens, and underscores
        return preg_replace('/[^a-zA-Z0-9_-]/', '', $deviceId);
    }
    
    /**
     * Validate JSON payload size
     */
    public static function validatePayloadSize($maxSize = 102400) { // 100KB default
        $contentLength = $_SERVER['CONTENT_LENGTH'] ?? 0;
        
        if ($contentLength > $maxSize) {
            http_response_code(413);
            die(json_encode([
                'status' => 'error',
                'error' => 'Payload too large',
                'message' => 'Request payload exceeds maximum allowed size'
            ]));
        }
        
        return true;
    }
    
    /**
     * Sanitize latitude/longitude
     */
    public static function sanitizeCoordinate($coord, $min, $max) {
        $coord = floatval($coord);
        
        if ($coord < $min || $coord > $max) {
            return null;
        }
        
        return round($coord, 6); // 6 decimal places is ~0.1m precision
    }
    
    /**
     * Validate date format (YYYY-MM-DD)
     */
    public static function validateDate($date) {
        $d = DateTime::createFromFormat('Y-m-d', $date);
        return $d && $d->format('Y-m-d') === $date ? $date : false;
    }
    
    /**
     * Sanitize filename for safe storage
     */
    public static function sanitizeFilename($filename) {
        // Remove directory traversal attempts
        $filename = basename($filename);
        
        // Remove special characters except dots, hyphens, underscores
        $filename = preg_replace('/[^a-zA-Z0-9._-]/', '', $filename);
        
        return $filename;
    }
    
    /**
     * Check for SQL injection patterns (additional layer)
     */
    public static function detectSqlInjection($input) {
        $patterns = [
            '/(\bunion\b.*\bselect\b)/i',
            '/(\bor\b.*=.*)/i',
            '/(\bdrop\b.*\btable\b)/i',
            '/(\binsert\b.*\binto\b)/i',
            '/(\bdelete\b.*\bfrom\b)/i',
            '/(\bupdate\b.*\bset\b)/i',
            '/(--)/i',
            '/(\/\*)/i',
            '/(\bexec\b|\bexecute\b)/i'
        ];
        
        foreach ($patterns as $pattern) {
            if (preg_match($pattern, $input)) {
                self::logSecurityIncident('SQL_INJECTION_ATTEMPT', $input);
                return true;
            }
        }
        
        return false;
    }
    
    /**
     * Check for XSS patterns
     */
    public static function detectXss($input) {
        $patterns = [
            '/<script[^>]*>.*<\/script>/is',
            '/javascript:/i',
            '/on\w+\s*=/i', // onclick, onerror, etc.
            '/<iframe/i',
            '/<object/i',
            '/<embed/i'
        ];
        
        foreach ($patterns as $pattern) {
            if (preg_match($pattern, $input)) {
                self::logSecurityIncident('XSS_ATTEMPT', $input);
                return true;
            }
        }
        
        return false;
    }
    
    /**
     * Log security incidents
     */
    private static function logSecurityIncident($type, $payload) {
        $logEntry = sprintf(
            "[%s] SECURITY_INCIDENT | Type: %s | IP: %s | Payload: %s | User-Agent: %s\n",
            date('Y-m-d H:i:s'),
            $type,
            $_SERVER['REMOTE_ADDR'] ?? 'unknown',
            substr($payload, 0, 200), // Limit payload length in log
            $_SERVER['HTTP_USER_AGENT'] ?? 'unknown'
        );
        
        error_log($logEntry, 3, __DIR__ . '/../logs/security_incidents.log');
    }
}
