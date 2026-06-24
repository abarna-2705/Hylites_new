/**
 * Global utility to parse and apply the user's active color theme.
 * Standardizes Plum (default), Midnight Navy, Ocean Teal, and Carbon Slate (Dark Mode) classes.
 */
function applyActiveTheme() {
  const theme = localStorage.getItem('appTheme') || 'default';

  // Remove all potential settings theme classes to prevent double allocation
  document.body.classList.remove('theme-midnight', 'theme-ocean', 'theme-carbon');
  document.documentElement.classList.remove('theme-midnight', 'theme-ocean', 'theme-carbon');

  if (theme !== 'default') {
    document.body.classList.add(`theme-${theme}`);
    document.documentElement.classList.add(`theme-${theme}`);
  }
}

// Immediate theme loading to avoid FOUC design flickers on page parses
applyActiveTheme();


/**
 * Global utility to show the full screen loader
 */
function showLoader() {
  const loader = document.getElementById('loader-main');
  if (loader) {
    loader.style.display = 'flex';
  }
}

/**
 * Global utility to hide the full screen loader
 */
function hideLoader() {
  const loader = document.getElementById('loader-main');
  if (loader) {
    loader.style.display = 'none';
  }
}

// Bind showLoader to any link with class 'show-loader'
document.addEventListener('DOMContentLoaded', () => {
  hideLoader(); // Force hide on DOM load just in case
  const loaderLinks = document.querySelectorAll('.show-loader');
  loaderLinks.forEach(link => {
    link.addEventListener('click', () => {
      showLoader();
    });
  });

  // Force all header back buttons to navigate to index.html instead of browser history back
  const backButtons = document.querySelectorAll('.header-back-btn');
  backButtons.forEach(btn => {
    btn.removeAttribute('onclick');
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      showLoader();
      window.location.href = 'index.html';
    });
    if (btn.tagName.toLowerCase() === 'a') {
      btn.href = 'index.html';
    }
  });

  // Delegated click listener in the capture phase to intercept inline onclick handlers
  document.addEventListener('click', (e) => {
    const backBtn = e.target.closest('.header-back-btn');
    if (backBtn) {
      e.preventDefault();
      e.stopPropagation();
      showLoader();
      window.location.href = 'index.html';
    }
  }, true);

  // Automatically append ?nav=true to all index.html links inside bottom-nav and app-header to prevent landing redirect during tab navigations!
  const indexLinks = document.querySelectorAll('a[href="index.html"]');
  indexLinks.forEach(link => {
    link.href = 'index.html?nav=true';
  });
});

// Fix infinite loader issue and apply fresh theme when navigating back via browser "Back" button (bfcache)
window.addEventListener('pageshow', (event) => {
  hideLoader();
  applyActiveTheme();
});

// Also hide when window is fully loaded
window.addEventListener('load', () => {
  hideLoader();
});

/**
 * Global utility to show a premium non-blocking toast message with a close button and icons
 * Signature: showToast(message, type = 'info', duration = 5000)
 */
function showToast(message, type = 'info', duration = 5000) {
  // Support legacy signature showToast(message, duration)
  if (typeof type === 'number') {
    duration = type;
    type = 'info';
  }

  // Find or create toaster element
  let toaster = document.getElementById('global-custom-toaster');
  if (!toaster) {
    toaster = document.createElement('div');
    toaster.id = 'global-custom-toaster';
    toaster.className = 'custom-toaster';
    document.body.appendChild(toaster);
  }

  // Clear any existing timeout
  if (toaster.timeoutId) {
    clearTimeout(toaster.timeoutId);
  }

  // Map icon class based on alert type
  let iconClass = 'fa-solid fa-circle-info';
  if (type === 'error') {
    iconClass = 'fa-solid fa-circle-xmark';
  } else if (type === 'success') {
    iconClass = 'fa-solid fa-circle-check';
  } else if (type === 'warning') {
    iconClass = 'fa-solid fa-triangle-exclamation';
  }

  // Reset classes and set new ones
  toaster.className = `custom-toaster toaster-${type}`;

  // Escape message to prevent XSS
  const escapeHtml = (text) => {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  };
  const safeMessage = escapeHtml(message);

  // Populate innerHTML with escaped message
  toaster.innerHTML = `
    <i class="${iconClass} custom-toaster-icon"></i>
    <div class="custom-toaster-content">${safeMessage}</div>
    <button class="custom-toaster-close" onclick="closeCustomToaster()" aria-label="Close message">
      <i class="fa-solid fa-xmark"></i>
    </button>
  `;

  // Display toaster with a tiny delay to trigger transition smoothly
  setTimeout(() => {
    toaster.classList.add('show');
  }, 10);

  // Auto dismiss after duration (if duration is greater than 0)
  if (duration > 0) {
    toaster.timeoutId = setTimeout(() => {
      closeCustomToaster();
    }, duration);
  }
}

/**
 * Global helper to close the custom toaster immediately
 */
function closeCustomToaster() {
  const toaster = document.getElementById('global-custom-toaster');
  if (toaster) {
    toaster.classList.remove('show');
  }
}

/**
 * Global utility to show a custom modal alert
 */
function showCustomAlert(title, message) {
  let overlay = document.getElementById('global-custom-alert');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'global-custom-alert';
    overlay.className = 'custom-modal-overlay';

    overlay.innerHTML = `
      <div class="custom-modal-box">
        <div class="custom-modal-header" id="custom-alert-title">Alert</div>
        <div class="custom-modal-body" id="custom-alert-message"></div>
        <div class="custom-modal-footer">
          <button class="custom-modal-btn" onclick="document.getElementById('global-custom-alert').classList.remove('show')">OK</button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);
  }

  document.getElementById('custom-alert-title').innerText = title || "Notification";
  document.getElementById('custom-alert-message').innerText = message;

  // Use a tiny timeout to ensure CSS transitions trigger reliably after display
  setTimeout(() => {
    overlay.classList.add('show');
  }, 10);
}

// Override native alert to use the custom alert automatically across all scripts!
window.alert = function (message) {
  showCustomAlert("Notice", message);
};

/**
 * Global utility to show a custom modal confirm dialog.
 * Exposes an asynchronous Promise-based API for modern, non-blocking confirm dialogs.
 */
function showCustomConfirm(title, message) {
  return new Promise((resolve) => {
    let overlay = document.getElementById('global-custom-confirm');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'global-custom-confirm';
      overlay.className = 'custom-modal-overlay';

      overlay.innerHTML = `
        <div class="custom-modal-box">
          <div class="custom-modal-header" id="custom-confirm-title">Confirm</div>
          <div class="custom-modal-body" id="custom-confirm-message"></div>
          <div class="custom-modal-footer">
            <button class="custom-modal-btn custom-cancel-btn" id="custom-confirm-cancel-btn">Cancel</button>
            <button class="custom-modal-btn custom-confirm-btn" id="custom-confirm-ok-btn">OK</button>
          </div>
        </div>
      `;
      document.body.appendChild(overlay);
    }

    document.getElementById('custom-confirm-title').innerText = title || "Confirm Action";
    document.getElementById('custom-confirm-message').innerText = message;

    const cancelBtn = document.getElementById('custom-confirm-cancel-btn');
    const okBtn = document.getElementById('custom-confirm-ok-btn');

    const cleanup = (value) => {
      overlay.classList.remove('show');
      cancelBtn.onclick = null;
      okBtn.onclick = null;
      resolve(value);
    };

    cancelBtn.onclick = () => cleanup(false);
    okBtn.onclick = () => cleanup(true);

    setTimeout(() => {
      overlay.classList.add('show');
    }, 10);
  });
}

/**
 * Scroll to Top Button functionality
 */
document.addEventListener('DOMContentLoaded', () => {
  // Create scroll-to-top button if it doesn't exist
  let scrollBtn = document.getElementById('scroll-to-top-btn');
  if (!scrollBtn) {
    scrollBtn = document.createElement('button');
    scrollBtn.id = 'scroll-to-top-btn';
    scrollBtn.className = 'scroll-to-top';
    scrollBtn.innerHTML = '<i class="fa-solid fa-arrow-up"></i>';
    scrollBtn.setAttribute('aria-label', 'Scroll to top');
    document.body.appendChild(scrollBtn);

    // Scroll to top on click
    scrollBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }

  // Show/hide button based on scroll position
  window.addEventListener('scroll', () => {
    if (window.pageYOffset > 300) {
      scrollBtn.classList.add('show');
    } else {
      scrollBtn.classList.remove('show');
    }
  });
});

/**
 * Add smooth reveal animation to table rows
 */
function animateTableRows() {
  const rows = document.querySelectorAll('tbody tr');
  rows.forEach((row, index) => {
    // Reset opacity and clear vertical transition transforms
    row.style.opacity = '1';
    row.style.transform = 'none';
    row.style.transition = 'none';

    // Remove glow class first to cleanly restart the animation on data updates
    row.classList.remove('row-glow-animate');

    // Force browser reflow to trigger the keyframe glow animation
    void row.offsetWidth;

    // Apply staggered delays to create a fluid glow-to-bottom cascade effect
    row.style.animationDelay = `${index * 60}ms`;
    row.classList.add('row-glow-animate');
  });
}

/**
 * Toggles the header menu dropdown visibility
 */
function toggleHeaderMenu(event) {
  if (event) {
    event.stopPropagation();
  }
  const dropdown = document.getElementById('headerMenuDropdown');
  if (dropdown) {
    dropdown.classList.toggle('show');
  }
}

// Auto close dropdown when clicking anywhere outside
document.addEventListener('click', (event) => {
  const dropdown = document.getElementById('headerMenuDropdown');
  if (dropdown && dropdown.classList.contains('show')) {
    const container = document.querySelector('.header-menu-container');
    if (container && !container.contains(event.target)) {
      dropdown.classList.remove('show');
    }
  }
});

/**
 * Generates premium visual error card markup
 * @param {Object} options
 * @param {string} options.title - The title of the error
 * @param {string} options.message - The detailed user-friendly message
 * @param {string} options.iconClass - FontAwesome icon class (e.g. 'fa-wifi')
 * @param {boolean} options.isOffline - Whether it's an offline connection error
 * @param {string} options.retryCallback - Inline javascript or function statement to run on retry
 * @param {Object} options.diagnostic - Diagnostic details object to show in collapsible dropdown
 */
function createErrorCardHTML(options = {}) {
  const title = options.title || "Something Went Wrong";
  const message = options.message || "An unexpected error occurred while retrieving updates. Please try again.";
  const isOffline = options.isOffline || false;
  const isInfo = options.isInfo || false;
  const iconClass = options.iconClass || (isOffline ? "fa-solid fa-wifi-slash" : "fa-solid fa-triangle-exclamation");
  const retryCallback = options.retryCallback || "window.location.reload()";
  const buttonText = options.buttonText || "Retry Connection";
  const buttonIcon = options.buttonIcon || "fa-solid fa-rotate-right";

  let iconContainerClass = "";
  if (isOffline) iconContainerClass = "offline";
  else if (isInfo) iconContainerClass = "info";

  return `
    <div class="error-card-container"> 
      <div class="error-card">
        <div class="error-card-icon-container ${iconContainerClass}">
          <i class="${iconClass} error-card-icon"></i>
        </div>
        <h3 class="error-card-title">${title}</h3>
        <p class="error-card-text">${message}</p>
        <button class="error-retry-btn" onclick="${retryCallback}">
          <i class="${buttonIcon}"></i> ${buttonText}
        </button>
      </div>
    </div>
  `;
}

// Global click interceptor for opening external websites in device default browser under Cordova
document.addEventListener('click', (event) => {
  const anchor = event.target.closest('a');
  if (!anchor) return;

  const href = anchor.getAttribute('href');
  if (!href) return;

  let isExternal = false;
  let absoluteUrl = '';
  try {
    const url = new URL(href, window.location.href);
    isExternal = (url.protocol === 'http:' || url.protocol === 'https:') && (url.origin !== window.location.origin);
    absoluteUrl = url.href;
  } catch (e) {
    isExternal = false;
  }

  if (isExternal) {
    let isCordovaActive = false;
    try {
      if (typeof isCordova !== 'undefined' && isCordova === true) {
        isCordovaActive = true;
      }
    } catch (err) {
      console.log(err);
      isCordovaActive = false;
    }

    if (isCordovaActive) {
      event.preventDefault();
      const payload = {
        action: "openInBrowser",
        url: absoluteUrl
      };
      window.postMessage(payload, "*");
    }
  }
}, true);


