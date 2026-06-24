<?php if (session_status() === PHP_SESSION_NONE) session_start(); ?>
<!DOCTYPE html>
<html lang="en">

<head>
  <meta charset="UTF-8">
  <script>
    (function() {
      const theme = localStorage.getItem('appTheme') || 'default';
      if (theme !== 'default') {
        document.documentElement.classList.add('theme-' + theme);
      }
    })();
  </script>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>HYLITES - Train Route Map</title>

  <link rel="stylesheet" href="assets/css/global.css">
  <link rel="stylesheet" href="assets/css/map.css">
  <link rel="stylesheet" href="assets/css/enhanced-animations.css">

  <link rel="icon" href="assets/img/ninja-hylite-logo.png">
  <link rel="stylesheet" href="assets/fonts/poppins/poppins-400.css">
  <link rel="stylesheet" href="assets/fonts/poppins/poppins-600.css">
  <link rel="stylesheet" href="assets/fonts/poppins/poppins-700.css">
  <link rel="stylesheet" href="assets/lib/fontawesome/css/all.min.css">
  <link rel="stylesheet" href="assets/lib/leaflet.css" />
</head>

<body>
  <div class="mobile-wrapper" style="display: flex; flex-direction: column; height: 100vh; overflow: hidden;">
    <!-- App Header -->
    <?php include 'header.php'; ?>

    <!-- Train Info Banner Floating over the Map -->
    <div class="train-info-banner" id="train-info" style="display: none;">
      <div class="train-title-wrapper">
        <span class="train-no-badge">
          <i class="fa-solid fa-train-subway"></i> <span id="display-train-no"></span>
        </span>
        <span id="display-train-name" class="train-name-badge"></span>
      </div>

      <div class="train-details-row" id="last-stn-details" style="display: none;">
        <div class="last-station-header-row">
          <div class="last-station-title">Last Station: <span id="last-stn-name" class="last-station-highlight"></span>
          </div>
          <div id="delay-status" class="tracker-delay-status">Checking status...</div>
        </div>
        <div class="station-time-stats">
          <span><i class="fa-regular fa-clock"></i> Sch: <span id="last-stn-sch">-</span></span>
          <span><i class="fa-solid fa-bolt"></i> Arr: <span id="last-stn-arr">-</span></span>
        </div>
      </div>
    </div>

    <!-- App Content -->
    <main class="app-content map-content">
      <div id="loader-main" style="display: flex;">
        <div class="loader"></div>
      </div>
      <div id="map"></div>
    </main>

    <!-- Bottom Navigation Bar -->
    <?php include 'navfooter.php' ?>
  </div>

  <script src="assets/lib/leaflet.js"></script>
  <script src="assets/js/common.js"></script>
  <script src="assets/js/enhanced-interactions.js"></script>
  <script src="assets/js/map.js"></script>
</body>

</html>
