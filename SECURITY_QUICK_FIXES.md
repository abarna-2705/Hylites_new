# Quick Security Fixes Implementation Guide

This file contains immediate fixes for the most critical security vulnerabilities found in the security audit.

---

## ✅ COMPLETED FIXES

### 1. File Permissions (CRITICAL) - FIXED ✅
**Files Updated:**
- `userDetails/getUserDetail.php`
- `userDestinationLogs/logDestination.php`

**Change:** Directory permissions changed from 0777 to 0755
- Owner can read/write/execute
- Group and others can only read/execute
- Prevents unauthorized file modifications

---

## 🚀 IMMEDIATE ACTIONS REQUIRED

### Step 1: Set Up Environment Configuration (15 minutes)

1. **Copy the environment template:**
   ```bash
   cp .env.example .env
   ```

2. **Edit .env file with your actual credentials:**
   ```bash
   # Use a text editor to update .env
   nano .env  # or use notepad, vim, etc.
   ```

3. **Generate secure passwords:**
   ```bash
   # For SECRET_KEY (64 characters)
   openssl rand -base64 64
   
   # For DB_PASS (32 characters)
   openssl rand -base64 32
   ```

4. **Update .env with your domain:**
   ```env
   ALLOWED_ORIGINS=https://trackmytrain.in,https://www.trackmytrain.in
   ```

5. **Secure the .env file:**
   ```bash
   chmod 600 .env
   ```

---

### Step 2: Update Database Credentials (10 minutes)

**File:** `api/contact_submit.php`

**Replace lines 236-239:**

```php
// OLD (INSECURE):
$db_host = 'localhost';
$db_name = 'hylites'; 
$db_user = 'hylites';
$db_pass = 'hylites';

// NEW (SECURE):
require_once __DIR__ . '/../config/secure_config.php';
$db_host = DB_HOST;
$db_name = DB_NAME;
$db_user = DB_USER;
$db_pass = DB_PASS;
```

**Then set up the configuration:**
```bash
# Copy the template
cp config/secure_config.template.php config/secure_config.php

# Edit with your values
nano config/secure_config.php

# Secure it
chmod 600 config/secure_config.php
```

---

### Step 3: Fix CORS Vulnerabilities (10 minutes per file)

**Files to update:**
1. `api/contact_submit.php`
2. `api/gps_proxy.php`
3. `userDetails/getUserDetail.php`
4. `userDestinationLogs/logDestination.php`

**For each file, replace the CORS headers at the top:**

```php
// OLD (INSECURE):
header("Access-Control-Allow-Origin: *");

// NEW (SECURE):
require_once __DIR__ . '/../config/cors_handler.php';
// CORS headers are now handled securely by cors_handler.php
```

**Example for `api/contact_submit.php`:**
```php
<?php
// At the top of the file, replace lines 22-24:

// OLD:
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

// NEW:
require_once __DIR__ . '/../config/cors_handler.php';
// CORS is now handled by cors_handler.php
```

---

### Step 4: Add Rate Limiting (5 minutes per endpoint)

**For each API endpoint, add at the top after CORS:**

```php
<?php
require_once __DIR__ . '/../config/cors_handler.php';
require_once __DIR__ . '/../config/rate_limiter.php';

// Check rate limit
$client_ip = $_SERVER['REMOTE_ADDR'];
RateLimiter::check($client_ip, 'contact_submit', 10, 300); // 10 requests per 5 minutes

// ... rest of your code
```

**Endpoints to update:**
- `api/contact_submit.php` - 10 req/5min
- `api/gps_proxy.php` - 100 req/hour
- `userDetails/getUserDetail.php` - 50 req/hour
- `userDestinationLogs/logDestination.php` - 50 req/hour

---

### Step 5: Add Input Validation (10 minutes per endpoint)

**Update `userDetails/getUserDetail.php`:**

```php
<?php
// Add after the initial headers
require_once __DIR__ . '/../config/validation.php';

// Add after line 12 (after receiving JSON):
InputValidator::validatePayloadSize(102400); // 100KB max

// Update line 69 (sanitize deviceId):
$safeDeviceId = InputValidator::sanitizeDeviceId($deviceId);

// Update lines 60-61 (validate coordinates):
$lat = InputValidator::sanitizeCoordinate($data['lat'], -90, 90);
$lng = InputValidator::sanitizeCoordinate($data['lng'], -180, 180);
```

---

### Step 6: Fix JavaScript XSS Vulnerabilities (30 minutes)

**1. Add the security utilities script to all HTML pages:**

Add this line in the `<head>` section of all HTML files:
```html
<script src="assets/js/security-utils.js"></script>
```

**2. Update `assets/js/live-station.js` (Line 376):**

```javascript
// OLD (VULNERABLE):
li.innerHTML = `${station_name} (${station_code})`;

// NEW (SECURE):
li.textContent = `${station_name} (${station_code})`;
```

**3. Update `assets/js/common.js`:**

Find all instances of `innerHTML` with user data and replace:

```javascript
// OLD:
element.innerHTML = userContent;

// NEW:
SecurityUtils.safeSetText(element, userContent);
```

---

### Step 7: Enable HTTPS (30 minutes)

**1. Install Let's Encrypt SSL Certificate:**
```bash
# For Ubuntu/Debian
sudo apt-get update
sudo apt-get install certbot python3-certbot-apache

# Get certificate
sudo certbot --apache -d yourdomain.com -d www.yourdomain.com
```

**2. Uncomment HTTPS redirect in `.htaccess` (lines 9-11):**
```apache
# Force HTTPS
RewriteCond %{HTTPS} off
RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
```

**3. Uncomment HSTS header in `.htaccess` (line 46):**
```apache
Header always set Strict-Transport-Security "max-age=31536000; includeSubDomains; preload"
```

---

### Step 8: Create Logs Directory (5 minutes)

```bash
# Create logs directory outside web root if possible
# If not possible, create in project root
mkdir -p logs
chmod 755 logs

# Add write permissions for web server
chown www-data:www-data logs

# Secure logs from web access
cat > logs/.htaccess << EOF
Order deny,allow
Deny from all
EOF
```

---

### Step 9: Install APCu for Rate Limiting (10 minutes)

```bash
# Ubuntu/Debian
sudo apt-get install php-apcu

# Enable the extension
echo "extension=apcu.so" | sudo tee /etc/php/8.x/mods-available/apcu.ini
sudo phpenmod apcu

# Restart web server
sudo systemctl restart apache2  # or nginx/php-fpm
```

---

### Step 10: Update .htaccess curl_exec Issue (2 minutes)

**Edit `.htaccess` line 77:**

```apache
# OLD (BREAKS YOUR CODE):
php_value disable_functions "exec,passthru,shell_exec,system,proc_open,popen,curl_exec,curl_multi_exec,parse_ini_file,show_source"

# NEW (ALLOWS CURL):
php_value disable_functions "exec,passthru,shell_exec,system,proc_open,popen,parse_ini_file,show_source"
```

---

## 📋 VERIFICATION CHECKLIST

After completing all fixes, verify:

- [ ] `.env` file created and secured (chmod 600)
- [ ] Database credentials moved to config
- [ ] CORS restricted to your domain(s)
- [ ] Rate limiting active (test with multiple requests)
- [ ] Input validation working
- [ ] JavaScript XSS fixes applied
- [ ] HTTPS enabled and working
- [ ] Logs directory created
- [ ] APCu installed for rate limiting
- [ ] .htaccess updated (curl_exec allowed)
- [ ] All user data directories have 0755 permissions
- [ ] .gitignore includes sensitive files
- [ ] No .env or config/secure_config.php in git

---

## 🧪 TESTING

### Test Rate Limiting:
```bash
# Should succeed 10 times, then get 429 error
for i in {1..15}; do 
    curl -X POST http://yoursite.com/api/contact_submit.php \
         -H "Content-Type: application/json" \
         -d '{"type":"contact","name":"Test","email":"test@test.com","location":"Test","message":"Test"}'
done
```

### Test CORS:
```bash
# Should block requests from unauthorized origins
curl -H "Origin: http://evil.com" \
     -H "Access-Control-Request-Method: POST" \
     -X OPTIONS \
     http://yoursite.com/api/contact_submit.php
```

### Test HTTPS:
```bash
# Should redirect to HTTPS
curl -I http://yoursite.com
```

### Test File Permissions:
```bash
# Should show 755 for directories, 644 for files
ls -la userDetails/
ls -la userDestinationLogs/
```

---

## ⚠️ COMMON ISSUES

### Issue 1: APCu not available
**Solution:** Rate limiting will be bypassed. Install APCu or use file-based fallback.

### Issue 2: CORS still not working
**Solution:** Check that your domain in .env matches exactly (with/without www).

### Issue 3: Database connection fails
**Solution:** Verify credentials in config/secure_config.php match your database.

### Issue 4: Rate limiting too strict
**Solution:** Adjust limits in RateLimiter::check() calls (increase maxRequests or windowSeconds).

---

## 📞 SUPPORT

If you encounter issues:
1. Check logs in `logs/` directory
2. Check PHP error log
3. Check browser console for JavaScript errors
4. Review COMPREHENSIVE_SECURITY_AUDIT.md for detailed explanations

---

## ⏱️ TOTAL TIME ESTIMATE

- **Critical fixes:** 1-2 hours
- **Testing:** 30 minutes
- **Total:** 1.5-2.5 hours

---

## 🎯 NEXT STEPS

After completing these fixes:
1. Review COMPREHENSIVE_SECURITY_AUDIT.md for remaining issues
2. Implement authentication system (HIGH priority)
3. Add backup strategy
4. Create privacy policy
5. Set up monitoring/alerting
6. Plan for GDPR compliance if needed

---

**Last Updated:** June 6, 2026
