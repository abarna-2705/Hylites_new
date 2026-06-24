<?php
/**
 * Simple Rate Limiter
 * Uses APCu for caching (install: apt-get install php-apcu)
 * 
 * Usage:
 * require_once __DIR__ . '/../config/rate_limiter.php';
 * RateLimiter::check($_SERVER['REMOTE_ADDR'], 'api_endpoint_name');
 */

class RateLimiter {
    /**
     * Check rate limit for an identifier
     * 
     * @param string $identifier Usually IP address
     * @param string $endpoint Endpoint name for separate limits
     * @param int $maxRequests Maximum requests allowed
     * @param int $windowSeconds Time window in seconds
     * @return bool True if allowed, dies with 429 if exceeded
     */
    public static function check($identifier, $endpoint, $maxRequests = 100, $windowSeconds = 3600) {
        // Skip if APCu not available (for development)
        if (!function_exists('apcu_fetch')) {
            return true;
        }
        
        $cacheKey = "rate_limit_{$endpoint}_{$identifier}";
        $current = apcu_fetch($cacheKey);
        
        if ($current === false) {
            // First request in window
            apcu_store($cacheKey, 1, $windowSeconds);
            return true;
        }
        
        if ($current >= $maxRequests) {
            // Rate limit exceeded
            self::logRateLimitExceeded($identifier, $endpoint, $current);
            
            http_response_code(429);
            header('Retry-After: ' . $windowSeconds);
            header('Content-Type: application/json');
            
            die(json_encode([
                'status' => 'error',
                'error' => 'Rate limit exceeded',
                'message' => 'Too many requests. Please try again later.',
                'retry_after' => $windowSeconds
            ]));
        }
        
        // Increment counter
        apcu_inc($cacheKey);
        
        // Add rate limit headers
        header("X-RateLimit-Limit: $maxRequests");
        header("X-RateLimit-Remaining: " . ($maxRequests - $current - 1));
        
        return true;
    }
    
    /**
     * Get current usage for an identifier
     */
    public static function getUsage($identifier, $endpoint) {
        if (!function_exists('apcu_fetch')) {
            return 0;
        }
        
        $cacheKey = "rate_limit_{$endpoint}_{$identifier}";
        $current = apcu_fetch($cacheKey);
        
        return $current === false ? 0 : $current;
    }
    
    /**
     * Log rate limit exceeded attempts
     */
    private static function logRateLimitExceeded($identifier, $endpoint, $count) {
        $logEntry = sprintf(
            "[%s] RATE_LIMIT_EXCEEDED | IP: %s | Endpoint: %s | Count: %d | User-Agent: %s\n",
            date('Y-m-d H:i:s'),
            $identifier,
            $endpoint,
            $count,
            $_SERVER['HTTP_USER_AGENT'] ?? 'unknown'
        );
        
        error_log($logEntry, 3, __DIR__ . '/../logs/rate_limit.log');
    }
}
