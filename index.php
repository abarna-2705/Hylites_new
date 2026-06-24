<?php if (session_status() === PHP_SESSION_NONE) session_start(); ?>
<!DOCTYPE html>
<html lang="en">

<head>
  <meta charset="UTF-8">
  <script>
    // Immediate theme loading IIFE to avoid design flicker
    (function () {
      const theme = localStorage.getItem('appTheme') || 'default';
      if (theme !== 'default') {
        document.documentElement.classList.add('theme-' + theme);
      }
    })();

    // Handle Default Landing View preference upon initial entry!
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('nav') !== 'true') {
      const defaultLanding = localStorage.getItem('defaultLanding') || 'home';
      if (defaultLanding === 'live') {
        window.location.replace('live-train.php');
      } else if (defaultLanding === 'route') {
        window.location.replace('search-from-to.php');
      } else if (defaultLanding === 'station') {
        window.location.replace('live-station.php');
      } else if (defaultLanding === 'login') {
        window.location.replace('login.php');
      }
    }
  </script>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>HYLITES - Home</title>

  <link rel="stylesheet" href="assets/css/global.css">
  <link rel="stylesheet" href="assets/css/index.css">
  <link rel="stylesheet" href="assets/css/enhanced-animations.css">

  <link rel="icon" href="assets/img/ninja-hylite-logo.png">
  <link rel="stylesheet" href="assets/fonts/poppins/poppins-400.css">
  <link rel="stylesheet" href="assets/fonts/poppins/poppins-600.css">
  <link rel="stylesheet" href="assets/fonts/poppins/poppins-700.css">
  <link rel="stylesheet" href="assets/lib/fontawesome/css/all.min.css">
</head>

<body>

  <div class="mobile-wrapper">
    <!-- App Header -->
    <?php include 'header.php'; ?>
    <!-- App Content -->
    <main class="dashboard-container">
      <!-- Full Screen Loader Overlay -->
      <div id="loader-main" style="display: none;">
        <div class="loader"></div>
      </div>

      <!-- Branding / Hero Section -->
      <section class="dashboard-hero">
        <h1>HYLITES MMTS</h1>
        <h4>HYDERABAD LIVE TRAIN ENQUIRY SYSTEM</h4>
        <p>( Secunderabad & Hyderabad Divisions )</p>
      </section>

      <!-- Dashboard Grid -->
      <section class="dashboard-grid">
        <!-- FROM/TO Card -->
        <a href="search-from-to.php" class="dashboard-card show-loader">
          <i class="fa-solid fa-right-left"></i>
          <span>From/To</span>
        </a>

        <!-- AT STATION Card -->
        <a href="live-station.php" class="dashboard-card show-loader">
          <i class="fa-solid fa-location-dot"></i>
          <span>At Station</span>
        </a>

        <!-- LIVE TRAIN Card -->
        <a href="live-train.php" class="dashboard-card show-loader">
          <i class="fa-solid fa-train-subway"></i>
          <span>Live Train</span>
        </a>

        <!-- CANCELLED TRAIN Card -->
        <a href="cancel-train.php" class="dashboard-card show-loader">
          <i class="fa-solid fa-xmark"></i>
          <span>Cancelled Train</span>
        </a>

        <!-- INDIAN RAILWAY FEEDS Card -->
        <a href="railway-feeds.php" class="dashboard-card show-loader">
          <i class="fa-solid fa-newspaper"></i>
          <span>Indian Railway Feeds</span>
        </a>

        <!-- CONTACT & COMPLAINTS Card -->
        <a href="contact-complaints.php" class="dashboard-card show-loader">
          <i class="fa-solid fa-headset"></i>
          <span>Contact & Complaints</span>
        </a>

        <!-- NEAREST FACILITIES Card -->
        <a href="station-facilities.php" class="dashboard-card show-loader">
          <i class="fa-solid fa-building-columns"></i>
          <span>Nearby Amenities</span>
        </a>
      </section>

      <!-- Jingles Video Container (for video advertisements) -->
      <div id="jingle-container" class="jingle-container"
        style="display: none; width: 100%; margin-top: auto; margin-bottom: 12px;">
        <div class="jingle-label">JINGLE</div>
        <video id="jingle-player" class="jingle-player" muted playsinline preload="auto"></video>
        <button id="jingle-unmute-btn" class="jingle-unmute-btn">
          <i class="fa-solid fa-volume-xmark"></i>
        </button>
      </div>

    </main>

    <!-- Unified Dashboard Footer -->
    <?php include 'footer.php'; ?>
  </div>

  <script src="assets/js/common.js"></script>
  <script src="assets/js/enhanced-interactions.js"></script>
  <script src="assets/js/index.js"></script>
</body>

</html>
