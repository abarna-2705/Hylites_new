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
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>HYLITES - Indian Railway Feeds</title>

  <!-- CSS Stylesheets -->
  <link rel="stylesheet" href="assets/css/global.css">
  <link rel="stylesheet" href="assets/css/railway-feeds.css">
  <link rel="stylesheet" href="assets/css/enhanced-animations.css">

  <link rel="icon" href="assets/img/ninja-hylite-logo.png">

  <!-- Typography (Poppins) -->
  <link rel="stylesheet" href="assets/fonts/poppins/poppins-400.css">
  <link rel="stylesheet" href="assets/fonts/poppins/poppins-600.css">
  <link rel="stylesheet" href="assets/fonts/poppins/poppins-700.css">

  <!-- Font Awesome Icons -->
  <link rel="stylesheet" href="assets/lib/fontawesome/css/all.min.css">
</head>

<body>
  <div class="mobile-wrapper">
    <?php include 'header2.php' ?>

    <!-- App Content Wrapper -->
    <main class="app-content">
      <!-- Full Screen Loader Overlay -->
      <div id="loader-main" style="display: none;">
        <div class="loader"></div>
      </div>

      <!-- Scrollable Container (date-bar-wrapper removed entirely) -->
      <div class="feeds-scroller">

        <!-- Immersive Bulletins Hero Banner -->
        <section class="feeds-hero">
          <h2>Indian Railway Feeds</h2>
          <p>Latest news and updates from Indian Railways</p>
          <div class="last-updated-chip">
            <i class="fa-solid fa-clock-rotate-left"></i> Last updated: <span id="lastUpdated">Loading...</span>
          </div>
        </section>

        <!-- Dynamic Category Filter Pills Row -->
        <section class="filter-section">
          <button class="filter-btn active" data-category="all">
            <i class="fa-solid fa-globe"></i> All Feeds
          </button>
          <button class="filter-btn" data-category="updates">
            <i class="fa-solid fa-bell"></i> Updates
          </button>
          <button class="filter-btn" data-category="schemes">
            <i class="fa-solid fa-ticket"></i> Schemes
          </button>
          <button class="filter-btn" data-category="safety">
            <i class="fa-solid fa-shield"></i> Safety
          </button>
        </section>

        <!-- News Cards Container -->
        <section class="feeds-container" id="feedsContainer">
          <!-- Skeleton Loading State -->
          <div class="feed-loading">
            <div class="spinner loading-spinner"></div>
            <p>Fetching latest bulletins...</p>
          </div>
        </section>

        <!-- High-Fidelity Error / No Data Message -->
        <div id="noFeedsMessage" class="no-data-message" style="display: none;">
          <div class="error-badge-icon">
            <i class="fa-solid fa-newspaper"></i>
          </div>
          <h3>Bulletins Offline</h3>
          <p>We are currently unable to download the latest news feeds. Please check your network connection and try
            again.</p>
          <button class="retry-btn" onclick="window.location.reload()">
            <i class="fa-solid fa-rotate-right"></i> Retry Connection
          </button>
        </div>
      </div>
    </main>


    <!-- Bottom Navigation Bar -->
    <?php include 'navfooter.php' ?>

  </div>

  <!-- Javascript Modules -->
  <script src="assets/js/common.js"></script>
  <script src="assets/js/enhanced-interactions.js"></script>
  <script src="assets/js/railway-feeds.js"></script>
</body>

</html>
