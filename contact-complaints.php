<?php if (session_status() === PHP_SESSION_NONE) session_start(); ?>
<!DOCTYPE html>
<html lang="en">

<head>
  <meta charset="UTF-8">
  <script>
    // Immediate inline script to enforce dynamic theme mapping upon render and prevent design flickers
    (function () {
      const theme = localStorage.getItem('appTheme') || 'default';
      if (theme !== 'default') {
        document.documentElement.classList.add('theme-' + theme);
      }
    })();
  </script>
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>HYLITES - Support & Complaints</title>
  <link rel="icon" href="assets/img/ninja-hylite-logo.png" type="image/png">

  <!-- CSS Stylesheets -->
  <link rel="stylesheet" href="assets/css/global.css">
  <link rel="stylesheet" href="assets/css/contact-complaints.css?v=1">
  <link rel="stylesheet" href="assets/css/enhanced-animations.css">

  <!-- Font Awesome Icons -->
  <link rel="stylesheet" href="assets/lib/fontawesome/css/all.min.css">

  <!-- Typography (Poppins) -->
  <link rel="stylesheet" href="assets/fonts/poppins/poppins-400.css">
  <link rel="stylesheet" href="assets/fonts/poppins/poppins-600.css">
  <link rel="stylesheet" href="assets/fonts/poppins/poppins-700.css">
</head>

<body>
  <div class="mobile-wrapper">
    <?php include 'header2.php' ?>


    <!-- Main Content Container with Scroller -->
    <div class="contact-scroller">

      <!-- Full Screen Loader Overlay -->
      <div id="loader-main" style="display: none;">
        <div class="loader"></div>
      </div>

      <!-- Immersive Support Hero Section -->
      <section class="support-hero">
        <div class="hero-icon-container">
          <i class="fa-solid fa-headset"></i>
        </div>
        <h2>Support & Grievances</h2>
        <p>Do you have inquiries about MMTS services or want to share feedback? Let us know, we are here to support you!
        </p>
        <button class="hero-cta-btn" id="hero-scroll-btn">
          Inquiry / Complaint <i class="fa-solid fa-arrow-down-long"></i>
        </button>
      </section>

      <!-- Grid Cards Block (Phone and WhatsApp removed entirely to prevent spam) -->
      <section class="info-grid">
        <div class="info-badge-card">
          <div class="badge-icon">
            <i class="fa-solid fa-location-dot"></i>
          </div>
          <div class="badge-text">
            <h4>Division Location</h4>
            <p>Secunderabad, SCR</p>
          </div>
        </div>

        <div class="info-badge-card">
          <div class="badge-icon">
            <i class="fa-solid fa-clock"></i>
          </div>
          <div class="badge-text">
            <h4>Working Hours</h4>
            <p>24/7 Support Active</p>
          </div>
        </div>
      </section>

      <!-- Forms Hook Section -->
      <div id="forms-section"></div>

      <!-- Sliding Tab Controllers -->
      <section class="tabs-container">
        <button class="tab-trigger active" id="tab-contact" aria-selected="true">
          <i class="fa-solid fa-paper-plane"></i> Contact Us
        </button>
        <button class="tab-trigger" id="tab-complaint" aria-selected="false">
          <i class="fa-solid fa-circle-exclamation"></i> Complaints / Sug.
        </button>
      </section>

      <!-- Form Card 1: Contact Form Card (Default active) -->
      <section class="form-card active" id="form-contact-card">
        <p class="form-description">Send us your detailed queries. All fields are mandatory.</p>

        <form id="contact-form" novalidate autocomplete="off">
          <!-- 🛡️ Bot Honeypot Input Shield (Completely hidden) -->
          <div class="bot-shield-honeypot">
            <label for="contact-website">Website field. Leave empty.</label>
            <input type="text" id="contact-website" name="website" placeholder="website link">
          </div>

          <!-- Name Field (Floating Label) -->
          <div class="input-field-group">
            <input type="text" id="contact-name" name="name" placeholder=" " required>
            <label for="contact-name">Full Name</label>
            <div class="field-error-text"></div>
          </div>

          <!-- Prefilled Location Hyderabad (Floating Label & Read-only) -->
          <div class="input-field-group prefilled-group">
            <input type="text" id="contact-location" name="location" value="Hyderabad" readonly required>
            <label for="contact-location">Location</label>
            <div class="field-error-text"></div>
          </div>

          <!-- Email Field (Floating Label) -->
          <div class="input-field-group">
            <input type="email" id="contact-email" name="email" placeholder=" " required>
            <label for="contact-email">Email Address</label>
            <div class="field-error-text"></div>
          </div>

          <!-- Message Textarea (Floating Label) -->
          <div class="input-field-group textarea-group">
            <textarea id="contact-message" name="message" rows="4" maxlength="1000" placeholder=" " required></textarea>
            <label for="contact-message">Your Message</label>
            <div class="field-error-text"></div>
          </div>

          <button type="submit" class="form-submit-btn">
            Send Message <i class="fa-solid fa-paper-plane"></i>
          </button>
        </form>
      </section>

      <!-- Form Card 2: Complaint/Suggestion Form Card -->
      <section class="form-card" id="form-complaint-card">
        <p class="form-description">Submit a formal complaint or share suggestions. Grievance message is mandatory.</p>

        <form id="complaint-form" novalidate autocomplete="off">
          <!-- 🛡️ Bot Honeypot Input Shield (Completely hidden) -->
          <div class="bot-shield-honeypot">
            <label for="complaint-website">Website field. Leave empty.</label>
            <input type="text" id="complaint-website" name="website" placeholder="website link">
          </div>

          <!-- Category Selector (Floating Label) -->
          <div class="input-field-group prefilled-group">
            <select id="complaint-category" name="category" required>
              <option value="complaint" selected>Complaint</option>
              <option value="suggestion">Suggestion</option>
            </select>
            <label for="complaint-category">Type of Submission</label>
            <div class="field-error-text"></div>
          </div>

          <!-- Name Field (Floating Label - Optional) -->
          <div class="input-field-group">
            <input type="text" id="complaint-name" name="name" placeholder=" ">
            <label for="complaint-name">Full Name (Optional)</label>
            <div class="field-error-text"></div>
          </div>

          <!-- Email Field (Floating Label - Optional) -->
          <div class="input-field-group">
            <input type="email" id="complaint-email" name="email" placeholder=" ">
            <label for="complaint-email">Email Address (Optional)</label>
            <div class="field-error-text"></div>
          </div>

          <!-- Grievance Message Textarea (Floating Label - Required) -->
          <div class="input-field-group textarea-group">
            <textarea id="complaint-message" name="message" rows="5" maxlength="1500" placeholder=" "
              required></textarea>
            <label for="complaint-message">Details of Complaint / Suggestion</label>
            <div class="field-error-text"></div>
          </div>

          <!-- Image Upload Field (Custom Card Layout) -->
          <div class="input-field-group file-field-group">
            <div class="file-upload-wrapper">
              <input type="file" id="complaint-image" name="image" accept="image/*" class="file-input-hidden">
              <label for="complaint-image" class="file-upload-label-card">
                <i class="fa-solid fa-cloud-arrow-up file-upload-icon"></i>
                <span class="file-upload-text">Upload Screenshot / Image</span>
                <span class="file-upload-desc">Max size: 5MB. Formats: JPG, PNG, GIF, WebP (Optional)</span>
              </label>
            </div>
            <div class="file-preview-container" id="file-preview-container" style="display: none;">
              <img id="file-preview-img" src="" alt="Selected Preview">
              <button type="button" class="remove-file-btn" id="remove-file-btn">
                <i class="fa-solid fa-trash-can"></i> Remove
              </button>
            </div>
            <div class="field-error-text"></div>
          </div>

          <button type="submit" class="form-submit-btn">
            Submit Grievance <i class="fa-solid fa-circle-check"></i>
          </button>
        </form>
      </section>

      <!-- WhatsApp Support CTA Section -->
      <section class="whatsapp-support-section">
        <button type="button" class="whatsapp-btn" id="whatsapp-support-btn">
          <i class="fa-brands fa-whatsapp"></i> Chat on WhatsApp
        </button>
      </section>

      <!-- Downside Station Advertising CTA Banner -->
      <section class="ad-banner-card">
        <i class="fa-solid fa-rectangle-ad"></i>
        <p>For Audio advertising on stations, contact Us via the Contact page.</p>
        <button class="ad-action-btn" id="ad-contact-btn">Get in Touch</button>
      </section>
    </div>

    <!-- Success Feedback Overlay Modal (Premium Custom UI) -->
    <div class="success-modal-overlay" id="success-modal">
      <div class="success-modal-content">
        <div class="success-modal-icon-holder">
          <i class="fa-solid fa-check"></i>
        </div>
        <h3>Grievance Submitted!</h3>
        <p id="success-modal-text">Your submission was received. We will look into it promptly.</p>
        <button class="success-close-btn" id="success-close-btn">Done</button>
      </div>
    </div>


    <!-- Bottom Navigation Bar -->
    <?php include 'navfooter.php' ?>
  </div>

  <!-- Javascript Modules -->
  <script src="assets/js/common.js"></script>
  <script src="assets/js/enhanced-interactions.js"></script>
  <script src="assets/js/contact-complaints.js?v=1"></script>
</body>

</html>
