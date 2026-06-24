# APCu Installation Guide for XAMPP (Windows)

## Current Status
✅ Rate limiting code is installed in all API endpoints
⚠️ APCu extension is NOT currently enabled
ℹ️  Rate limiting will be bypassed until APCu is installed (safe fallback)

## Why Install APCu?
APCu (Alternative PHP Cache - User Cache) is a fast, in-memory cache that enables:
- Effective rate limiting to prevent API abuse
- Protection against DDoS attacks
- Tracking request counts per IP address

## Installation Steps for XAMPP

### Step 1: Locate your PHP version
1. Open XAMPP Control Panel
2. Click "Shell" button
3. Run: `php -v`
4. Note your PHP version (e.g., PHP 8.1.10)

### Step 2: Edit php.ini
1. In XAMPP Control Panel, click "Config" next to Apache
2. Select "PHP (php.ini)"
3. Find the line: `;extension=apcu` (usually around line 900-950)
4. Remove the semicolon to uncomment it: `extension=apcu`
5. If the line doesn't exist, add it in the "Dynamic Extensions" section:
   ```ini
   extension=apcu
   ```

### Step 3: Add APCu configuration (optional but recommended)
Add these lines at the end of php.ini:
```ini
[apcu]
apc.enabled=1
apc.shm_size=32M
apc.ttl=7200
apc.enable_cli=0
```

### Step 4: Restart Apache
1. In XAMPP Control Panel, click "Stop" for Apache
2. Wait 2-3 seconds
3. Click "Start" for Apache

### Step 5: Verify Installation
1. Create a test file: `C:\xampp\htdocs\test_apcu.php`
2. Add this code:
   ```php
   <?php
   phpinfo();
   ```
3. Open: http://localhost/test_apcu.php
4. Search for "apcu" (Ctrl+F)
5. You should see an APCu section with configuration details

**Alternative verification:**
```bash
php -m | findstr apcu
```
Should output: `apcu`

### Step 6: Test Rate Limiting
Once APCu is installed, test rate limiting:
```powershell
# This should succeed 10 times, then return 429 (Too Many Requests)
for ($i=1; $i -le 15; $i++) {
    Write-Host "Request $i"
    Invoke-WebRequest -Uri "http://localhost/dev.trackmytrain.in/api/contact_submit.php" `
         -Method POST `
         -Body '{"type":"contact","name":"Test","email":"test@test.com","message":"Test"}' `
         -ContentType "application/json"
}
```

## Troubleshooting

### Issue: APCu extension not found
**Solution:** APCu should be included with XAMPP 7.4+. If missing:
1. Download from: https://pecl.php.net/package/APCu
2. Extract php_apcu.dll to: C:\xampp\php\ext\
3. Add `extension=php_apcu.dll` to php.ini

### Issue: Apache won't start after enabling APCu
**Solution:** 
1. Check Apache error log: C:\xampp\apache\logs\error.log
2. Comment out the APCu line in php.ini (add semicolon back)
3. Restart Apache
4. The rate limiting will still work (just without enforcement)

### Issue: Rate limiting not working
**Solution:**
1. Check if APCu is actually loaded: `php -m | findstr apcu`
2. Verify logs directory exists and is writable
3. Check rate_limit.log in logs/ directory for entries
4. Ensure config/rate_limiter.php exists

## Current Rate Limits (configured)

| Endpoint | Limit | Window |
|----------|-------|--------|
| contact_submit.php | 10 requests | 5 minutes |
| gps_proxy.php | 100 requests | 1 hour |
| livetrain_data.php | 100 requests | 1 hour |
| getUserDetail.php | 50 requests | 1 hour |
| logDestination.php | 50 requests | 1 hour |

## What Happens Without APCu?

✅ **Safe Fallback:** Your application will work normally
⚠️ **No Rate Limiting:** APIs won't be protected from abuse
⚠️ **Vulnerable to:** DDoS attacks, data scraping, brute force

**Recommendation:** Install APCu as soon as possible for production deployment.

## For Linux/Ubuntu Users

If you're deploying to Linux later:
```bash
# Install APCu
sudo apt-get update
sudo apt-get install php-apcu

# Enable the module
sudo phpenmod apcu

# Restart Apache/PHP-FPM
sudo systemctl restart apache2
# OR
sudo systemctl restart php8.1-fpm
```

## Need Help?

- Check XAMPP forums: https://community.apachefriends.org/
- APCu documentation: https://www.php.net/manual/en/book.apcu.php
- Contact system administrator if on shared hosting

---

**Status:** Rate limiting code is active. Install APCu to enable enforcement.
**Priority:** HIGH - Install before production deployment
**Time Required:** 5-10 minutes
