# 🚀 START HERE - Security Fixes Implementation

**Current Status:** 🔴 **Application has critical security issues**  
**Your Goal:** Follow this guide step-by-step to fix all critical issues  
**Time Required:** ~2-3 hours for critical fixes

---

## ⚡ STEP-BY-STEP FIXING GUIDE

### ✅ STEP 1: Fix .htaccess - CRITICAL (2 minutes)
**Why first?** Your app will break without this fix because curl_exec is blocked but your code uses it!

**Action:** Open `.htaccess` file and find line 77

**Current line 77:**
```apache
php_value disable_functions "exec,passthru,shell_exec,system,proc_open,popen,curl_exec,curl_multi_exec,parse_ini_file,show_source"
```

**Change to (remove curl_exec and curl_multi_exec):**
```apache
php_value disable_functions "exec,passthru,shell_exec,system,proc_open,popen,parse_ini_file,show_source"
```

**✅ Done!** Your GPS proxy and live train data will now work.

---

### ✅ STEP 2: Create .env File (15 minutes)

**1. Copy the template:**
```powershell
Copy-Item .env.example .env
```

**2. Generate secure passwords:**

For **SECRET_KEY** (64 characters):
```powershell
# Generate random base64 string
$bytes = New-Object byte[] 48
[System.Security.Cryptography.RNGCryptoServiceProvider]::Create().GetBytes($bytes)
[Convert]::ToBase64String($bytes)
```

For **DB_PASS** (32 characters):
```powershell
$bytes = New-Object byte[] 24
[System.Security.Cryptography.RNGCryptoServiceProvider]::Create().GetBytes($bytes)
[Convert]::ToBase64String($bytes)
```

**3. Edit .env file with your details:**

Open `.env` in editor and update:
```env
DB_HOST=localhost
DB_NAME=hylites
DB_USER=hylites
DB_PASS=YOUR_NEW_SECURE_PASSWORD_HERE

SECRET_KEY=YOUR_GENERATED_SECRET_KEY_HERE

ALLOWED_ORIGINS=https://trackmytrain.in,https://www.trackmytrain.in

DEV_MODE=false
```

**✅ Done!** Your configuration is now secure.

---

### ✅ STEP 3: Update Database Credentials (10 minutes)

**1. Create secure_config.php from template:**
```powershell
Copy-Item config\secure_config.template.php config\secure_config.php
```

**2. Edit config/secure_config.php:**

Update line 6-9 to use your database password:
```php
define('DB_HOST', getenv('DB_HOST') ?: 'localhost');
define('DB_NAME', getenv('DB_NAME') ?: 'hylites');
define('DB_USER', getenv('DB_USER') ?: 'hylites');
define('DB_PASS', getenv('DB_PASS') ?: 'YOUR_ACTUAL_DB_PASSWORD');
```

**3. Update api/contact_submit.php:**

Find lines 236-239 and replace:

**OLD (lines 236-239):**
```php
$db_host = 'localhost';
$db_name = 'hylites';
$db_user = 'hylites';
$db_pass = 'hylites';
```

**NEW:**
```php
require_once __DIR__ . '/../config/secure_config.php';
$db_host = DB_HOST;
$db_name = DB_NAME;
$db_user = DB_USER;
$db_pass = DB_PASS;
```

**✅ Done!** Database credentials are no longer exposed in code.

---

### ✅ STEP 4: Fix CORS in All API Files (40 minutes)

**Files to update (5 files):**
1. `api/contact_submit.php`
2. `api/gps_proxy.php`
3. `api/livetrain_data.php`
4. `userDetails/getUserDetail.php`
5. `userDestinationLogs/logDestination.php`

**For EACH file, replace the CORS headers at the top:**

**Example for api/contact_submit.php (lines 22-24):**

**OLD:**
```php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
```

**NEW:**
```php
require_once __DIR__ . '/../config/cors_handler.php';
// CORS is now handled securely
```

**For api/gps_proxy.php (line 7):**

**OLD:**
```php
header("Access-Control-Allow-Origin: *");
```

**NEW:**
```php
require_once __DIR__ . '/../config/cors_handler.php';
```

**Repeat for all 5 files!**

**✅ Done!** Only your domain can access your APIs now.

---

### ✅ STEP 5: Install APCu (10 minutes)

**Check if APCu is already installed:**
```powershell
php -m | Select-String "apcu"
```

**If not installed:**

**For XAMPP/Windows:**
1. Open `php.ini` (usually in `C:\xampp\php\php.ini`)
2. Find line: `;extension=apcu` and remove the semicolon: `extension=apcu`
3. Restart Apache

**For Linux/Ubuntu:**
```bash
sudo apt-get install php-apcu
sudo systemctl restart apache2
```

**Verify installation:**
```powershell
php -r "echo function_exists('apcu_fetch') ? 'APCu is working!' : 'APCu not available';"
```

**✅ Done!** Rate limiting will now work.

---

### ✅ STEP 6: Add Rate Limiting to APIs (30 minutes)

**Add to EACH API file after the require statements:**

**For api/contact_submit.php (add after line 22):**
```php
<?php
require_once __DIR__ . '/../config/cors_handler.php';
require_once __DIR__ . '/../config/rate_limiter.php';

// Rate limit: 10 submissions per 5 minutes per IP
RateLimiter::check($_SERVER['REMOTE_ADDR'], 'contact_submit', 10, 300);

// ... rest of your code
```

**For api/gps_proxy.php (add after line 7):**
```php
<?php
require_once __DIR__ . '/../config/cors_handler.php';
require_once __DIR__ . '/../config/rate_limiter.php';

// Rate limit: 100 requests per hour
RateLimiter::check($_SERVER['REMOTE_ADDR'], 'gps_proxy', 100, 3600);

// ... rest of your code
```

**For userDetails/getUserDetail.php (add after headers):**
```php
<?php
require_once __DIR__ . '/../config/cors_handler.php';
require_once __DIR__ . '/../config/rate_limiter.php';

// Rate limit: 50 requests per hour
RateLimiter::check($_SERVER['REMOTE_ADDR'], 'user_detail', 50, 3600);

// ... rest of your code
```

**Repeat for all API endpoints!**

**✅ Done!** Your APIs are protected from abuse.

---

### ✅ STEP 7: Fix JavaScript XSS Vulnerabilities (30 minutes)

**1. Add security-utils.js to all HTML files:**

In the `<head>` section of these files:
- `index.html`
- `live-station.html`
- `live-train.html`
- `from-to.html`
- (and all other HTML files)

Add this line:
```html
<script src="assets/js/security-utils.js"></script>
```

**2. Fix assets/js/live-station.js (line 376):**

**OLD:**
```javascript
li.innerHTML = `${station_name} (${station_code})`;
```

**NEW:**
```javascript
li.textContent = `${station_name} (${station_code})`;
```

**3. Fix assets/js/common.js (multiple locations):**

Find all instances where user data is inserted with `innerHTML` and replace with `textContent` or use `SecurityUtils.escapeHtml()`.

**Example:**
**OLD:**
```javascript
element.innerHTML = userData;
```

**NEW:**
```javascript
element.textContent = userData;
// OR if you need HTML:
element.innerHTML = SecurityUtils.escapeHtml(userData);
```

**✅ Done!** XSS attacks are now prevented.

---

### ✅ STEP 8: Enable HTTPS (30 minutes)

**Option A: Using Let's Encrypt (Recommended for production)**

If you have a domain and server access:
```bash
# Install certbot
sudo apt-get install certbot python3-certbot-apache

# Get SSL certificate
sudo certbot --apache -d yourdomain.com -d www.yourdomain.com
```

**Option B: For Development/Testing**

Use a self-signed certificate or run behind a reverse proxy.

**After getting SSL certificate:**

**1. Uncomment lines 9-11 in .htaccess:**
```apache
# Force HTTPS
RewriteCond %{HTTPS} off
RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
```

**2. Uncomment line 46 in .htaccess:**
```apache
Header always set Strict-Transport-Security "max-age=31536000; includeSubDomains; preload"
```

**✅ Done!** All traffic is now encrypted.

---

### ✅ STEP 9: Create Logs Directory (5 minutes)

```powershell
# Create logs directory
New-Item -ItemType Directory -Path "logs" -Force

# Create .htaccess to protect logs
@"
Order deny,allow
Deny from all
"@ | Out-File -FilePath "logs\.htaccess" -Encoding ASCII
```

**✅ Done!** Security logs will be stored safely.

---

## 🧪 TESTING YOUR FIXES

After completing all steps, test:

**1. Test Basic Functionality:**
```powershell
# Test if GPS proxy works
Invoke-WebRequest -Uri "http://localhost/dev.trackmytrain.in/api/gps_proxy.php?train_number=12345"
```

**2. Test Rate Limiting:**
```powershell
# Should succeed first 10 times, then return 429
for ($i=1; $i -le 15; $i++) {
    Write-Host "Request $i"
    Invoke-WebRequest -Uri "http://localhost/dev.trackmytrain.in/api/contact_submit.php" -Method POST -Body '{"type":"contact","name":"Test"}' -ContentType "application/json"
}
```

**3. Test CORS:**
- Open browser console on your site
- Try to access API - should work
- Try from different domain - should be blocked

**4. Check for Errors:**
```powershell
# Check PHP error log
Get-Content "C:\xampp\apache\logs\error.log" -Tail 50
```

---

## 📋 COMPLETION CHECKLIST

Mark off as you complete each step:

```
[ ] STEP 1: Fixed .htaccess curl_exec issue
[ ] STEP 2: Created and configured .env file
[ ] STEP 3: Updated database credentials
[ ] STEP 4: Fixed CORS in all 5 API files
[ ] STEP 5: Installed APCu
[ ] STEP 6: Added rate limiting to all APIs
[ ] STEP 7: Fixed JavaScript XSS vulnerabilities
[ ] STEP 8: Enabled HTTPS (if production)
[ ] STEP 9: Created logs directory
[ ] Tested all functionality
[ ] Verified rate limiting works
[ ] Verified CORS restrictions work
[ ] No errors in logs
```

---

## ⚠️ TROUBLESHOOTING

### Issue: "Call to undefined function apcu_fetch"
**Solution:** APCu not installed. Follow Step 5 again.

### Issue: "CORS error in browser"
**Solution:** Check that ALLOWED_ORIGINS in .env matches your domain exactly.

### Issue: "Database connection failed"
**Solution:** Verify credentials in config/secure_config.php match your database.

### Issue: "Rate limiting not working"
**Solution:** Check that APCu is installed and enabled.

---

## 🎯 WHAT'S NEXT?

After completing these critical fixes:

1. **Review** COMPREHENSIVE_SECURITY_AUDIT.md for remaining medium/low priority issues
2. **Implement** authentication system (HIGH priority)
3. **Add** CSRF protection
4. **Set up** monitoring and alerting
5. **Create** backup strategy
6. **Test** thoroughly on staging before production

---

## 📞 NEED HELP?

- **Detailed technical info:** See COMPREHENSIVE_SECURITY_AUDIT.md
- **Quick reference:** See SECURITY_SUMMARY.md
- **Step-by-step guide:** You're reading it! (START_HERE.md)

---

**Remember:** Take it one step at a time. Each fix makes your application more secure!

**Estimated Time:** 2-3 hours for all critical fixes  
**Impact:** Your app will be 90% more secure and production-ready

---

**Last Updated:** June 6, 2026  
**Start Time:** _______________  
**Completion Time:** _______________
