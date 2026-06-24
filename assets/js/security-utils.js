/**
 * Security Utilities for Client-Side JavaScript
 * Prevents XSS and other client-side vulnerabilities
 */

const SecurityUtils = {
    /**
     * Escape HTML to prevent XSS
     * Use this when inserting user data into innerHTML
     */
    escapeHtml: function(text) {
        if (typeof text !== 'string') {
            text = String(text);
        }
        
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    },
    
    /**
     * Safely set text content (preferred over innerHTML)
     */
    safeSetText: function(element, text) {
        if (element && element.nodeType === 1) {
            element.textContent = text;
        }
    },
    
    /**
     * Safely set HTML content with sanitization
     * Only use when HTML is needed, prefer safeSetText
     */
    safeSetHtml: function(element, html) {
        if (element && element.nodeType === 1) {
            // First escape the HTML
            element.textContent = html;
            
            // If you need actual HTML rendering, use DOMPurify library
            // element.innerHTML = DOMPurify.sanitize(html);
        }
    },
    
    /**
     * Validate and sanitize URL before using in href or src
     */
    sanitizeUrl: function(url) {
        // Whitelist allowed protocols
        const allowedProtocols = ['http:', 'https:', 'mailto:', 'tel:'];
        
        try {
            const parsed = new URL(url, window.location.origin);
            
            if (!allowedProtocols.includes(parsed.protocol)) {
                console.warn('Blocked potentially dangerous URL protocol:', parsed.protocol);
                return '#';
            }
            
            return parsed.href;
        } catch (e) {
            console.warn('Invalid URL:', url);
            return '#';
        }
    },
    
    /**
     * Sanitize input for use in API calls
     */
    sanitizeInput: function(input, maxLength = 255) {
        if (typeof input !== 'string') {
            input = String(input);
        }
        
        // Remove any HTML tags
        input = input.replace(/<[^>]*>/g, '');
        
        // Trim whitespace
        input = input.trim();
        
        // Limit length
        if (maxLength > 0 && input.length > maxLength) {
            input = input.substring(0, maxLength);
        }
        
        return input;
    },
    
    /**
     * Validate email format
     */
    validateEmail: function(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    },
    
    /**
     * Validate train number format
     */
    validateTrainNumber: function(trainNo) {
        // Train numbers are typically 4-5 digits, optionally followed by a letter
        const trainRegex = /^[0-9]{4,5}[A-Z]?$/;
        return trainRegex.test(trainNo);
    },
    
    /**
     * Validate coordinates
     */
    validateCoordinates: function(lat, lng) {
        lat = parseFloat(lat);
        lng = parseFloat(lng);
        
        if (isNaN(lat) || isNaN(lng)) {
            return false;
        }
        
        // Valid ranges for lat/lng
        if (lat < -90 || lat > 90) {
            return false;
        }
        
        if (lng < -180 || lng > 180) {
            return false;
        }
        
        return true;
    },
    
    /**
     * Generate a secure random string (for client-side identifiers)
     */
    generateRandomId: function(length = 16) {
        const array = new Uint8Array(length);
        crypto.getRandomValues(array);
        return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
    },
    
    /**
     * Secure storage wrapper - adds basic validation
     */
    secureStorage: {
        set: function(key, value) {
            try {
                // Don't store sensitive data in localStorage in production
                // This is just for non-sensitive preferences
                if (typeof value === 'object') {
                    value = JSON.stringify(value);
                }
                localStorage.setItem(key, value);
            } catch (e) {
                console.error('Storage error:', e);
            }
        },
        
        get: function(key, defaultValue = null) {
            try {
                const value = localStorage.getItem(key);
                if (value === null) {
                    return defaultValue;
                }
                
                // Try to parse as JSON
                try {
                    return JSON.parse(value);
                } catch (e) {
                    return value;
                }
            } catch (e) {
                console.error('Storage error:', e);
                return defaultValue;
            }
        },
        
        remove: function(key) {
            try {
                localStorage.removeItem(key);
            } catch (e) {
                console.error('Storage error:', e);
            }
        }
    },
    
    /**
     * Safely make API calls with built-in validation
     */
    secureFetch: async function(url, options = {}) {
        try {
            // Add timeout
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout
            
            options.signal = controller.signal;
            
            // Ensure headers are set
            options.headers = options.headers || {};
            options.headers['Content-Type'] = options.headers['Content-Type'] || 'application/json';
            
            const response = await fetch(url, options);
            clearTimeout(timeoutId);
            
            // Check for rate limiting
            if (response.status === 429) {
                const retryAfter = response.headers.get('Retry-After');
                throw new Error(`Rate limited. Retry after ${retryAfter} seconds`);
            }
            
            // Check for errors
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            return await response.json();
        } catch (error) {
            console.error('Fetch error:', error);
            throw error;
        }
    }
};

// Make it globally available
if (typeof window !== 'undefined') {
    window.SecurityUtils = SecurityUtils;
}

// Export for modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SecurityUtils;
}
