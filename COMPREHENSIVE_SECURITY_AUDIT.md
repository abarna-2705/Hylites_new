# Comprehensive Security Audit Report
**TrackMyTrain Application**  
**Date:** June 6, 2026  
**Status:** Production Readiness Review

---

## Executive Summary

This comprehensive security audit identifies **CRITICAL** and **HIGH** priority vulnerabilities that MUST be addressed before production deployment. The application is currently **NOT PRODUCTION-READY** and risks being blocked by network security systems, ISPs, or compromised by attackers.

### Risk Level: 🔴 **CRITICAL**

**Total Issues Found:** 28  
- **Critical:** 8  
- **High:** 12  
- **Medium:** 6  
- **Low:** 2

---

## 1. CRITICAL SECURITY VULNERABILITIES

### 1.1 🔴 CRITICAL: Insecure File Permissions (0777)
**Location:** 
- `userDetails/getUserDetail.php` (Line 36)
- `userDestinationLogs/logDestination.php` (Line 53)

**Issue:**
```php
if (!mkdir($targetDir, 0777, true)) {
```

**Risk:** 
- Allows **ANYONE** (including attackers) to read, write, and execute files
- Creates world-writable directories that can be exploited for:
  - Remote code execution
  - Malicious file uploads
  - Data tampering
  - Privilege escalation

**Fix Required:**
```php
if (!mkdir($targetDir, 0755, true)) {
```

**Impact:** Attackers can inject malicious PHP files and execute them on your server.

---

### 1.2 🔴 CRITICAL: Hardcoded Database Credentials
**Location:** `api/contact_submit.php` (Lines 236-239)

**Issue:**
```php
$db_host = 'localhost';
$db_name = 'hylites'; 
$db_user = 'hylites';
$db_pass = 'hylites'; 
```

**Risk:**
- Credentials are exposed in source code
- If your repository is public or gets leaked, database is compromised
- Password is same as username (weak security practice)

**Fix Required:**
1. Create a `.env` file (and add to `.gitignore`)
2. Use environment variables
3. Use strong passwords

```php
// config.php (outside web root)
<?php
return [
    'db_host' => getenv('DB_HOST') ?: 'localhost',
    'db_name' => getenv('DB_NAME'),
    'db_user' => getenv('DB_USER'),
    'db_pass' => getenv('DB_PASS'),
];
```

---

### 1.3 🔴 CRITICAL: Unrestricted CORS Configuration
**Location:** Multiple files

**Files Affected:**
- `api/contact_submit.php` (Line 22)
- `api/gps_proxy.php` (Line 10)
- `userDetails/getUserDetail.php` (Line 1)
- `userDestinationLogs/logDestination.php` (Line 1)

**Issue:**
```php
header("Access-Control-Allow-Origin: *");
```

**Risk:**
- Allows **ANY** website to make requests to your API
- Enables Cross-Site Request Forgery (CSRF) attacks
- No origin validation
- Can be exploited for data theft or unauthorized actions

**Fix Required:**
```php
// Define allowed origins
$allowed_origins = [
    'https://yourdomain.com',
    'https://www.yourdomain.com'
];

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if (in_array($origin, $allowed_origins)) {
    header("Access-Control-Allow-Origin: $origin");
    header("Access-Control-Allow-Credentials: true");
}
```

---

### 1.4 🔴 CRITICAL: No Rate Limiting or Authentication
**Location:** All API endpoints

**Risk:**
- APIs can be abused for:
  - DDoS attacks
  - Data scraping
  - Spam submissions
  - Resource exhaustion
- Anyone can submit unlimited data
- No user verification

**Fix Required:**
Implement rate limiting:
```php
// Simple rate limiting example
function checkRateLimit($ip, $endpoint, $max_requests = 100, $time_window = 3600) {
    $cache_key = "rate_limit_{$endpoint}_{$ip}";
    $requests = apcu_fetch($cache_key) ?: 0;
    
    if ($requests >= $max_requests) {
        http_response_code(429);
        die(json_encode(['error' => 'Too many requests. Please try again later.']));
    }
    
    apcu_store($cache_key, $requests + 1, $time_window);
}

$client_ip = $_SERVER['REMOTE_ADDR'];
checkRateLimit($client_ip, 'contact_submit', 10, 300); // 10 requests per 5 minutes
```

---

### 1.5 🔴 CRITICAL: No Input Length Validation on File Storage
**Location:** `userDetails/getUserDetail.php`, `userDestinationLogs/logDestination.php`

**Risk:**
- Attackers can fill up disk space with unlimited data
- No validation on JSON payload size
- Could cause denial of service
- Unbounded log file growth

**Fix Required:**
```php
// At the start of the file
$max_payload_size = 1024 * 100; // 100KB
$content_length = $_SERVER['CONTENT_LENGTH'] ?? 0;

if ($content_length > $max_payload_size) {
    http_response_code(413);
    echo json_encode(['status' => 'error', 'message' => 'Payload too large']);
    exit;
}

// Also limit individual file sizes
$max_file_size = 10 * 1024 * 1024; // 10MB per file
if (file_exists($filePath) && filesize($filePath) > $max_file_size) {
    // Implement log rotation or archiving
}
```

---

### 1.6 🔴 CRITICAL: Insufficient File Upload Validation
**Location:** `api/contact_submit.php` (Lines 74-130)

**Current Issues:**
1. Only checks MIME type, not file content
2. Uploaded files stored in web-accessible directory
3. No malware scanning
4. .htaccess protection may not work on all servers

**Risk:**
- Malicious files can be uploaded and executed
- SVG files can contain JavaScript (XSS)
- PHP files with image extension can be uploaded
- Attackers can upload web shells

**Fix Required:**
```php
// Add additional validation
function validateImageContent($filePath) {
    // Try to actually read the image
    $imageInfo = @getimagesize($filePath);
    if ($imageInfo === false) {
        return false;
    }
    
    // Check for embedded PHP code
    $content = file_get_contents($filePath);
    if (preg_match('/<\?php/i', $content)) {
        return false;
    }
    
    return true;
}

// After MIME type check
if (!validateImageContent($fileTmpPath)) {
    http_response_code(422);
    echo json_encode([
        "status" => "error",
        "message" => "Invalid image file"
    ]);
    exit;
}

// Store uploads OUTSIDE web root
$uploadDir = dirname(dirname(__DIR__)) . '/private_uploads/complaints/';
```

---

### 1.7 🔴 CRITICAL: Potential XSS in Dynamic Content
**Location:** Multiple JavaScript files

**Files with innerHTML usage:**
- `assets/js/common.js` (Lines 250, 291, 329)
- `assets/js/live-station.js` (Line 376)
- `assets/js/advanced-effects.js` (Lines 144, 145, 415)

**Example Issue:**
```javascript
// live-station.js Line 376
li.innerHTML = `${station_name} (${station_code})`;

// If station_name contains: <script>alert('XSS')</script>
// It will execute!
```

**Risk:**
- Cross-Site Scripting (XSS) attacks
- Session hijacking
- Credential theft
- Malicious redirects

**Fix Required:**
```javascript
// Use textContent for user data
li.textContent = `${station_name} (${station_code})`;

// OR use proper escaping
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

li.innerHTML = `${escapeHtml(station_name)} (${escapeHtml(station_code)})`;
```

---

### 1.8 🔴 CRITICAL: Insecure Direct Object References (IDOR)
**Location:** File-based storage without access control

**Issue:**
- Anyone can request any user's data if they know the deviceId
- No authentication checks
- Predictable file paths

**Example:**
```
userDetails/2026/JAN/01-01-2026/any_device_id.json
```

**Risk:**
- Privacy violation
- Unauthorized data access
- GDPR/compliance issues

**Fix Required:**
```php
// Add authentication
session_start();
if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['error' => 'Unauthorized']);
    exit;
}

// Hash device IDs
$hashedDeviceId = hash('sha256', $deviceId . SECRET_SALT);
$filePath = "$targetDir/$hashedDeviceId.json";

// Add access control
if ($_SESSION['device_id'] !== $deviceId) {
    http_response_code(403);
    echo json_encode(['error' => 'Forbidden']);
    exit;
}
```

---

## 2. HIGH PRIORITY SECURITY ISSUES

### 2.1 🟠 HIGH: SQL Injection Risk (Mitigated but needs review)
**Location:** `api/contact_submit.php`

**Current Status:** Uses PDO prepared statements ✅  
**Concern:** Database credentials are weak and exposed

---

### 2.2 🟠 HIGH: No HTTPS Enforcement
**Location:** `.htaccess` (Lines 9-11 commented out)

**Issue:**
```apache
# Force HTTPS (Uncomment when SSL is installed)
# RewriteCond %{HTTPS} off
# RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
```

**Risk:**
- Data transmitted in plain text
- Session hijacking
- Man-in-the-middle attacks
- Credentials exposed

**Fix:** Enable HTTPS and uncomment these lines

---

### 2.3 🟠 HIGH: Missing Security Headers
**Location:** `.htaccess` (Line 46 commented)

**Issue:**
```apache
# HSTS (HTTP Strict Transport Security) - Uncomment after SSL is working
# Header always set Strict-Transport-Security "max-age=31536000; includeSubDomains; preload"
```

**Fix:** Uncomment after SSL is enabled

---

### 2.4 🟠 HIGH: Weak Content Security Policy
**Location:** `.htaccess` (Lines 35-38)

**Issue:**
```apache
Header always set Content-Security-Policy "... 'unsafe-inline' 'unsafe-eval' ..."
```

**Risk:**
- Allows inline scripts (XSS vector)
- Allows eval() (XSS vector)

**Fix:** Refactor JavaScript to remove inline scripts and eval()

---

### 2.5 🟠 HIGH: No Session Management
**Location:** All user-facing pages

**Issue:**
- No session tokens
- No CSRF protection
- No authentication system

**Fix Required:**
```php
session_start([
    'cookie_httponly' => true,
    'cookie_secure' => true,
    'cookie_samesite' => 'Strict',
    'use_strict_mode' => true,
    'sid_length' => 64,
]);

// Generate CSRF token
if (!isset($_SESSION['csrf_token'])) {
    $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
}
```

---

### 2.6 🟠 HIGH: Sensitive Data in LocalStorage
**Location:** Multiple JavaScript files

**Issue:**
```javascript
localStorage.setItem('trainno', trainNo);
localStorage.setItem('deviceId', deviceId);
```

**Risk:**
- LocalStorage is accessible to all scripts (XSS can steal it)
- No encryption
- Data persists indefinitely

**Fix:** Use sessionStorage or HttpOnly cookies for sensitive data

---

### 2.7 🟠 HIGH: No Error Handling for External API Failures
**Location:** Multiple proxy files

**Issue:**
- Relies on external APIs without fallbacks
- Could expose internal error messages
- No circuit breaker pattern

---

### 2.8 🟠 HIGH: Missing Request Size Limits
**Location:** PHP configuration

**Risk:**
- Large POST requests can exhaust memory
- File upload bombs

**Fix:** Add to `.htaccess` or `php.ini`:
```apache
php_value upload_max_filesize 5M
php_value post_max_size 10M
php_value memory_limit 128M
php_value max_execution_time 30
```

---

### 2.9 🟠 HIGH: No Backup or Disaster Recovery
**Issue:** All user data stored in JSON files with no backup strategy

**Risk:** Data loss from:
- File corruption
- Accidental deletion
- Server crashes

---

### 2.10 🟠 HIGH: Geolocation Data Privacy Concerns
**Location:** GPS tracking features

**Issue:**
- No privacy policy link
- No consent mechanism
- No data retention policy
- GDPR compliance questionable

---

### 2.11 🟠 HIGH: No Logging or Monitoring
**Issue:** 
- No audit logs
- No intrusion detection
- Can't track security incidents

**Fix Required:**
```php
function securityLog($event, $details) {
    $log = sprintf(
        "[%s] IP: %s | Event: %s | Details: %s\n",
        date('Y-m-d H:i:s'),
        $_SERVER['REMOTE_ADDR'],
        $event,
        json_encode($details)
    );
    error_log($log, 3, '/var/log/security.log');
}
```

---

### 2.12 🟠 HIGH: Email Validation Only - No Verification
**Location:** `api/contact_submit.php`

**Issue:**
```php
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
```

**Risk:**
- Anyone can submit any email
- No verification email sent
- Spam submissions

---

## 3. MEDIUM PRIORITY ISSUES

### 3.1 🟡 MEDIUM: Disable PHP Functions Restriction
**Location:** `.htaccess` (Line 77)

**Issue:**
```apache
php_value disable_functions "exec,passthru,shell_exec,system,proc_open,popen,curl_exec,curl_multi_exec,parse_ini_file,show_source"
```

**Problem:** Disables `curl_exec` but your code uses it!

**Fix:** Remove `curl_exec` and `curl_multi_exec` from the list

---

### 3.2 🟡 MEDIUM: No Input Sanitization on Train Numbers
**Location:** Various files

**Current:** Basic regex sanitization  
**Improvement:** Add whitelist of valid train number formats

---

### 3.3 🟡 MEDIUM: Cache Headers Not Optimized
**Issue:** Sensitive API responses might be cached

**Fix:**
```php
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('Pragma: no-cache');
header('Expires: Thu, 01 Jan 1970 00:00:00 GMT');
```

---

### 3.4 🟡 MEDIUM: No Database Connection Pooling
**Issue:** Creates new DB connection for every request

---

### 3.5 🟡 MEDIUM: Error Messages Too Verbose
**Location:** `api/contact_submit.php` (Line 281)

**Issue:** Exposes internal paths and configuration details

---

### 3.6 🟡 MEDIUM: No API Versioning
**Issue:** Breaking changes could affect all users simultaneously

---

## 4. NETWORK & ISP BLOCKING CONCERNS

### 4.1 External API Dependencies
**Your app proxies these domains:**
- `suburban.trackmytrain.in`
- `spotmytrain.co.in`

**Risk:** If ISPs block these, your proxies help (good!), but:
- No failover mechanism
- No alternative data sources
- Cache could become stale

---

### 4.2 Mixed Content Issues
**Potential Issue:** Loading resources over HTTP on HTTPS page

**Fix:** Ensure all external resources use HTTPS

---

## 5. COMPLIANCE & LEGAL ISSUES

### 5.1 Missing Privacy Policy
**Status:** ❌ Not Found

**Required Information:**
- What data is collected (GPS, device ID, train numbers)
- How it's used
- How long it's retained
- User rights (access, deletion)
- Cookie usage

---

### 5.2 GDPR Compliance (if serving EU users)
**Missing:**
- Right to be forgotten mechanism
- Data export functionality
- Consent management
- Data processing agreements

---

### 5.3 Terms of Service
**Status:** ❌ Not Found

---

## 6. PRODUCTION DEPLOYMENT CHECKLIST

### Before Going Live:

#### 🔴 Critical (MUST FIX):
- [ ] Change file permissions from 0777 to 0755
- [ ] Move database credentials to environment variables
- [ ] Implement proper CORS restrictions
- [ ] Add rate limiting to all APIs
- [ ] Implement authentication system
- [ ] Fix all XSS vulnerabilities (use textContent)
- [ ] Add file size limits
- [ ] Improve file upload security
- [ ] Implement access controls for user data

#### 🟠 High Priority:
- [ ] Enable HTTPS with valid SSL certificate
- [ ] Uncomment HSTS header
- [ ] Implement CSRF protection
- [ ] Add session management
- [ ] Set up backup system
- [ ] Implement security logging
- [ ] Add email verification
- [ ] Create privacy policy
- [ ] Move uploads outside web root

#### 🟡 Medium Priority:
- [ ] Fix curl_exec in disabled functions
- [ ] Optimize cache headers
- [ ] Reduce error message verbosity
- [ ] Implement API versioning
- [ ] Add monitoring/alerting

#### ⚪ Low Priority:
- [ ] Add database connection pooling
- [ ] Implement circuit breakers for external APIs
- [ ] Add performance monitoring

---

## 7. RECOMMENDED IMMEDIATE ACTIONS

### Step 1: Emergency Fixes (Do Now)
```bash
# 1. Change all file permissions
find userDetails/ userDestinationLogs/ -type d -exec chmod 755 {} \;
find userDetails/ userDestinationLogs/ -type f -exec chmod 644 {} \;

# 2. Create .env file
cat > .env << EOF
DB_HOST=localhost
DB_NAME=your_db_name
DB_USER=your_db_user
DB_PASS=$(openssl rand -base64 32)
ALLOWED_ORIGINS=https://yourdomain.com
SECRET_KEY=$(openssl rand -base64 64)
EOF

chmod 600 .env

# 3. Add .env to .gitignore
echo ".env" >> .gitignore
```

### Step 2: Update PHP Files
Create a secure configuration file outside web root:
```php
// config/secure_config.php
<?php
define('DB_HOST', getenv('DB_HOST'));
define('DB_NAME', getenv('DB_NAME'));
define('DB_USER', getenv('DB_USER'));
define('DB_PASS', getenv('DB_PASS'));
define('ALLOWED_ORIGINS', explode(',', getenv('ALLOWED_ORIGINS')));
define('SECRET_KEY', getenv('SECRET_KEY'));
```

### Step 3: Enable HTTPS
1. Obtain SSL certificate (Let's Encrypt is free)
2. Configure in .htaccess
3. Test thoroughly

---

## 8. CODE EXAMPLES FOR FIXES

### Secure CORS Implementation
```php
<?php
// cors_handler.php
function setCorsHeaders() {
    $allowed_origins = getenv('ALLOWED_ORIGINS') 
        ? explode(',', getenv('ALLOWED_ORIGINS')) 
        : ['https://yourdomain.com'];
    
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    
    if (in_array($origin, $allowed_origins)) {
        header("Access-Control-Allow-Origin: $origin");
        header("Access-Control-Allow-Credentials: true");
    }
    
    header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
    header("Access-Control-Allow-Headers: Content-Type");
    header("Access-Control-Max-Age: 86400");
    
    if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
        http_response_code(200);
        exit;
    }
}
```

### Rate Limiting Implementation
```php
<?php
// rate_limiter.php
class RateLimiter {
    private $redis;
    
    public function __construct() {
        // Use Redis for production, APCu for development
        $this->redis = new Redis();
        $this->redis->connect('127.0.0.1', 6379);
    }
    
    public function checkLimit($identifier, $max_requests, $window_seconds) {
        $key = "rate_limit:" . $identifier;
        $current = $this->redis->incr($key);
        
        if ($current === 1) {
            $this->redis->expire($key, $window_seconds);
        }
        
        if ($current > $max_requests) {
            http_response_code(429);
            header('Retry-After: ' . $window_seconds);
            die(json_encode([
                'error' => 'Rate limit exceeded',
                'retry_after' => $window_seconds
            ]));
        }
        
        return true;
    }
}

// Usage:
$limiter = new RateLimiter();
$limiter->checkLimit($_SERVER['REMOTE_ADDR'], 100, 3600); // 100 req/hour
```

### XSS Prevention
```javascript
// utils.js
function sanitizeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function safeSetHTML(element, content) {
    // Use DOMPurify library for production
    element.textContent = content;
}

// Usage:
// Instead of: element.innerHTML = userInput;
safeSetHTML(element, userInput);
```

---

## 9. SECURITY TESTING RECOMMENDATIONS

### Tools to Use:
1. **OWASP ZAP** - Automated security scanner
2. **Burp Suite** - Manual penetration testing
3. **Nikto** - Web server scanner
4. **SQLMap** - SQL injection testing
5. **XSStrike** - XSS detection

### Tests to Run:
```bash
# 1. Check file permissions
find . -type f -perm 0777
find . -type d -perm 0777

# 2. Search for hardcoded credentials
grep -r "password\|api_key\|secret" *.php

# 3. Test CORS
curl -H "Origin: http://evil.com" http://yoursite.com/api/contact_submit.php

# 4. Test rate limiting
for i in {1..1000}; do curl http://yoursite.com/api/contact_submit.php; done

# 5. Check SSL configuration
nmap --script ssl-enum-ciphers -p 443 yoursite.com
```

---

## 10. MONITORING & INCIDENT RESPONSE

### Set Up Monitoring:
```php
// logger.php
class SecurityLogger {
    public static function log($level, $message, $context = []) {
        $log_entry = [
            'timestamp' => date('c'),
            'level' => $level,
            'message' => $message,
            'ip' => $_SERVER['REMOTE_ADDR'] ?? 'unknown',
            'user_agent' => $_SERVER['HTTP_USER_AGENT'] ?? 'unknown',
            'context' => $context
        ];
        
        error_log(
            json_encode($log_entry) . "\n",
            3,
            '/var/log/app_security.log'
        );
        
        // Alert on critical events
        if ($level === 'CRITICAL') {
            mail(
                'admin@yourdomain.com',
                'Security Alert',
                json_encode($log_entry, JSON_PRETTY_PRINT)
            );
        }
    }
}
```

---

## 11. CONCLUSION

### Current Status: 🔴 NOT PRODUCTION READY

Your application has several critical security vulnerabilities that MUST be fixed before deployment. The most urgent issues are:

1. **File permissions (0777)** - Immediate security risk
2. **Hardcoded credentials** - Can lead to full database compromise
3. **Unrestricted CORS** - Allows attacks from any site
4. **No authentication** - Anyone can access/modify data
5. **XSS vulnerabilities** - Can lead to account takeover

### Estimated Effort to Fix:
- **Critical Issues:** 16-24 hours
- **High Priority:** 24-32 hours
- **Medium Priority:** 8-16 hours
- **Total:** ~3-5 days of focused work

### Timeline Recommendation:
1. **Week 1:** Fix all critical issues
2. **Week 2:** Address high priority items
3. **Week 3:** Testing and validation
4. **Week 4:** Deploy to production

### Network Blocking Risk:
**Current Risk Level:** MEDIUM

- Proxying external APIs helps avoid direct ISP blocking ✅
- HTTPS will prevent some DPI issues (needs enabling) ⚠️
- No suspicious patterns that would trigger automated blocks ✅

---

## 12. SUPPORT & RESOURCES

### Security Best Practices:
- [OWASP Top 10](https://owasp.org/Top10/)
- [PHP Security Guide](https://www.php.net/manual/en/security.php)
- [Web Security Academy](https://portswigger.net/web-security)

### Contact for Security Concerns:
- Create a security@yourdomain.com email
- Set up responsible disclosure program

---

**Report Generated:** June 6, 2026  
**Next Review:** After fixes are implemented

**Note:** This is a comprehensive audit. Please address issues by priority level. Do not deploy to production until all CRITICAL issues are resolved.
