# DEPLOYMENT GUIDE - HYLITES MMTS Application

## 🚀 Pre-Deployment Checklist

### 1. File Preparation
- [ ] All files uploaded to web server
- [ ] Correct file permissions set (644 for files, 755 for directories)
- [ ] .htaccess file uploaded and enabled
- [ ] PHP version 7.4+ confirmed on server

### 2. Security Configuration

#### A. Update CORS Settings
Edit `api/cancelled_trains.php` line 10:
```php
// Change from:
$allowedOrigins = ['*'];

// To your actual domain:
$allowedOrigins = ['https://yourdomain.com'];
```

#### B. Enable HTTPS Redirect
After SSL certificate is installed, uncomment in `.htaccess`:
```apache
RewriteCond %{HTTPS} off
RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
```

#### C. Enable HSTS (After HTTPS works)
Uncomment in `.htaccess`:
```apache
Header always set Strict-Transport-Security "max-age=31536000; includeSubDomains; preload"
```

### 3. Domain Configuration
- [ ] Domain DNS A record points to server IP
- [ ] SSL certificate installed (Let's Encrypt recommended)
- [ ] WWW vs non-WWW redirect configured
- [ ] Test domain resolves correctly

### 4. PHP Configuration
- [ ] `display_errors = Off` in php.ini
- [ ] `error_reporting = E_ALL` in php.ini
- [ ] `log_errors = On` in php.ini
- [ ] Check PHP extensions: curl, json, fileinfo

### 5. File Permissions
```bash
# Set correct permissions
find . -type f -exec chmod 644 {} \;
find . -type d -exec chmod 755 {} \;

# Specific directories
chmod 755 api/
chmod 755 assets/
chmod 644 .htaccess
```

### 6. Testing Checklist

#### Functionality Tests
- [ ] Home page loads correctly
- [ ] All navigation links work
- [ ] Live train data loads
- [ ] From/To search works
- [ ] Cancelled trains display
- [ ] Railway feeds load
- [ ] Contact page works
- [ ] Map displays correctly
- [ ] Share buttons work

#### Security Tests
- [ ] HTTPS works without warnings
- [ ] No mixed content errors in console
- [ ] Security headers present (check with securityheaders.com)
- [ ] XSS protection verified
- [ ] CSRF protection not needed (read-only app)
- [ ] File upload not possible
- [ ] Directory listing disabled

#### Performance Tests
- [ ] Page load time < 3 seconds
- [ ] Images optimized
- [ ] CSS/JS minified (optional)
- [ ] Caching headers working
- [ ] Gzip compression enabled

#### Mobile Tests
- [ ] Responsive design works on mobile
- [ ] Touch events work correctly
- [ ] No horizontal scrolling
- [ ] Forms submit correctly on mobile
- [ ] Call/WhatsApp/Email links work

### 7. Monitoring Setup
- [ ] Set up error logging
- [ ] Monitor access logs
- [ ] Set up uptime monitoring
- [ ] Configure Google Analytics (optional)
- [ ] Set up security scanning (optional)

---

## 📝 Post-Deployment Steps

### Immediate Actions (Day 1)
1. Test all pages thoroughly
2. Check browser console for errors
3. Verify HTTPS is working
4. Test on multiple devices
5. Check security headers
6. Monitor error logs

### Week 1 Actions
1. Monitor traffic and errors
2. Check load times
3. Test under load (if expecting traffic)
4. Gather user feedback
5. Fix any reported issues

### Monthly Maintenance
1. Review error logs
2. Update dependencies if needed
3. Check for security updates
4. Monitor uptime statistics
5. Backup files and database (if any)

---

## 🔧 Common Deployment Issues & Solutions

### Issue 1: 404 Errors
**Problem:** Pages not found
**Solution:** 
- Check .htaccess is uploaded
- Verify mod_rewrite is enabled
- Check file permissions

### Issue 2: Mixed Content Warnings
**Problem:** HTTP resources on HTTPS page
**Solution:**
- All fixes already applied in code
- Verify trainTrack.js uses dynamic protocol
- Check browser console for remaining issues

### Issue 3: CORS Errors
**Problem:** API calls blocked
**Solution:**
- Update CORS settings in PHP files
- Add specific domain in $allowedOrigins
- Check browser console for details

### Issue 4: PHP Errors
**Problem:** White screen or errors
**Solution:**
- Check PHP error log
- Verify PHP version 7.4+
- Check all required extensions installed
- Set display_errors = Off in production

### Issue 5: Slow Performance
**Problem:** Pages load slowly
**Solution:**
- Enable gzip compression
- Optimize images
- Enable browser caching
- Use CDN for external resources

---

## 🌐 Server Requirements

### Minimum Requirements
- **PHP:** 7.4 or higher
- **Apache:** 2.4+ (with mod_rewrite, mod_headers)
- **Disk Space:** 50 MB
- **Bandwidth:** 1 GB/month (low traffic)
- **SSL:** Required (Let's Encrypt free)

### Recommended Requirements
- **PHP:** 8.0+
- **Apache:** 2.4+ or Nginx 1.18+
- **Disk Space:** 100 MB
- **Bandwidth:** 5 GB/month
- **RAM:** 512 MB minimum
- **SSL:** Wildcard SSL (for subdomains)

### Required PHP Extensions
- curl
- json
- mbstring
- fileinfo
- openssl

---

## 📞 Emergency Contacts

### If Site Goes Down
1. Check server status
2. Review error logs
3. Check DNS settings
4. Verify SSL certificate
5. Contact hosting support

### Support Resources
- Hosting Provider Support
- Domain Registrar Support
- SSL Certificate Provider
- PHP Documentation: php.net
- Apache Documentation: httpd.apache.org

---

## ✅ Deployment Complete Checklist

- [ ] All files uploaded
- [ ] .htaccess configured
- [ ] SSL certificate installed
- [ ] HTTPS redirect enabled
- [ ] Security headers active
- [ ] CORS settings updated
- [ ] All pages tested
- [ ] Mobile functionality verified
- [ ] Performance optimized
- [ ] Error logging enabled
- [ ] Monitoring set up
- [ ] Backup created
- [ ] Documentation saved
- [ ] User testing completed
- [ ] Launch announced

---

## 📊 Success Metrics

### Monitor These KPIs
- Uptime percentage (target: 99.9%)
- Average page load time (target: <3s)
- Error rate (target: <0.1%)
- Mobile traffic percentage
- User engagement metrics
- API response times

---

**Last Updated:** May 31, 2026  
**Version:** 1.0  
**Next Review:** June 30, 2026
