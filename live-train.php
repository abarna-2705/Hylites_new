<?php 
if (session_status() === PHP_SESSION_NONE) session_start();
require_once 'config/db.php';
require_once 'auth_check.php';

$favouriteTrains = [];
if ($userId !== null) {
    $stmt = $pdo->prepare("SELECT train_no FROM favourite_trains WHERE user_id = ?");
    $stmt->execute([$userId]);
    $favouriteTrains = $stmt->fetchAll(PDO::FETCH_COLUMN);
}
?>
<!DOCTYPE html>
<html lang="en">

<head>
  <meta charset="UTF-8">
  <script>
    // Immediate theme loading IIFE to avoid design flicker
    (function() {
      const theme = localStorage.getItem('appTheme') || 'default';
      if (theme !== 'default') {
        document.documentElement.classList.add('theme-' + theme);
      }
    })();
  </script>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>HYLITES - Live Trains</title>

  <link rel="stylesheet" href="assets/css/global.css">
  <link rel="stylesheet" href="assets/css/live-train.css?v=1">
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
    <?php include 'header2.php' ?>

    <!-- Date Bar -->
    <div class="date-bar-wrapper">
      <strong class="date-bar-text" id="todayDate"></strong>
      <strong id="currentTime" class="time-text"></strong>
    </div>

    <!-- App Content -->
    <main class="app-content">
      <div id="loader-main">
        <div class="loader"></div>
      </div>

      <div id="no_data_found_live_train"></div>

      <div class="live-train-tab" id="live_train_tab_hide">
        <div class="table-wrapper text-center">
          <table id="livetable">
            <thead>
              <tr>
                <th>S.No.</th>
                <th>Train No.</th>
                <th>From→To</th>
                <th>Last Stn.</th>
                <th>Exp Dep</th>
                <th>RT/LT</th>
              </tr>
            </thead>
            <tbody id="live_train_tbody">
              <tr>
                <td class="loading-cell" colspan="7">
                  <div class="spinner loading-spinner">
                  </div>
                  Fetching updates...
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

    </main>

    <!-- Jingles Video Container -->
    <div id="jingle-container" class="jingle-container live-jingle-wrapper">
      <div class="jingle-label">JINGLE</div>
      <video id="jingle-player" class="jingle-player" muted playsinline preload="auto"></video>
      <button id="jingle-unmute-btn" class="jingle-unmute-btn">
        <i class="fa-solid fa-volume-xmark"></i>
      </button>
    </div>

    <!-- Floating WhatsApp Button -->
    <button title="Contact/Complaint on whatsapp" id="floating-whatsapp-btn" class="floating-contact-btn"
      aria-label="Chat on WhatsApp">
      <i class="fa-brands fa-whatsapp"></i>
    </button>
    

    <!-- Route Map Toggle Button -->
    <div class="route-map-toggle-wrapper">
      <span class="route-map-label">Hyderabad Train Route Map</span>
      <button id="routeMapToggleBtn" class="route-map-toggle-btn" onclick="toggleRouteMap()" aria-label="Toggle Route Map">
        <i class="fa-solid fa-chevron-up" id="routeMapArrowIcon"></i>
      </button>
    </div>

    <!-- Route Map Image Overlay -->
    <div class="route-map-overlay" id="routeMapOverlay">
      <div class="route-map-overlay-content">

        <!-- Controls -->
        <div class="route-map-controls">
          <button class="route-map-ctrl-btn" onclick="zoomIn()" aria-label="Zoom In">
            <i class="fa-solid fa-plus"></i>
          </button>
          <button class="route-map-ctrl-btn" onclick="zoomOut()" aria-label="Zoom Out">
            <i class="fa-solid fa-minus"></i>
          </button>
          <button class="route-map-ctrl-btn" onclick="resetZoom()" aria-label="Reset Zoom">
            <i class="fa-solid fa-arrows-rotate"></i>
          </button>
          <button class="route-map-close-btn" onclick="closeRouteMap()" aria-label="Close Route Map">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>

        <!-- Zoomable Image Wrapper -->
        <div class="route-map-img-wrapper" id="routeMapImgWrapper">
          <img src="assets/img/hyd_train_route_map.png" alt="Hyderabad Train Route Map"
            class="route-map-image" id="routeMapImage" />
        </div>

      </div>
    </div>

    <!-- Bottom Navigation Bar -->
    <?php include 'navfooter.php' ?>

    <!-- Overlay Modal for Cancelled Trains routes -->
    <div class="modal-overlay-custom" id="cancelRouteModalOverlay"
      onclick="if(event.target===this) closeCancelledRouteModal();">
      <div class="modal-content-custom">
        <div class="modal-header-custom">
          <div>
            <div class="modal-title-small">Route Details</div>
            <div class="modal-title-large" id="cancelRouteModalTitle"></div>
          </div>
          <button class="modal-close-btn-custom" onclick="closeCancelledRouteModal()">&#10005;</button>
        </div>
        <div class="modal-body-custom" id="cancelRouteModalBody"></div>
      </div>
    </div>
  </div>

  <script src="assets/js/common.js"></script>
  <script src="assets/js/enhanced-interactions.js"></script>
  <script src="assets/js/index.js"></script>
  <script>
      window.userFavourites = <?= json_encode($favouriteTrains) ?>;
  </script>
  <script src="assets/js/live-train.js?v=1238"></script>

  <script>
    function toggleRouteMap() {
      const overlay = document.getElementById('routeMapOverlay');
      const icon = document.getElementById('routeMapArrowIcon');
      const isOpen = overlay.classList.contains('active');

      if (isOpen) {
        overlay.classList.remove('active');
        icon.classList.replace('fa-chevron-down', 'fa-chevron-up');
      } else {
        overlay.classList.add('active');
        icon.classList.replace('fa-chevron-up', 'fa-chevron-down');
      }
    }


    let currentZoom = 1;
    const ZOOM_STEP = 0.25;
    const ZOOM_MIN = 0.5;
    const ZOOM_MAX = 3;

    function applyZoom() {
      const img = document.getElementById('routeMapImage');
      img.style.transform = `scale(${currentZoom})`;
      img.style.transformOrigin = 'top center';
    }

    function zoomIn() {
      if (currentZoom < ZOOM_MAX) {
        currentZoom = Math.min(ZOOM_MAX, currentZoom + ZOOM_STEP);
        applyZoom();
      }
    }

    function zoomOut() {
      if (currentZoom > ZOOM_MIN) {
        currentZoom = Math.max(ZOOM_MIN, currentZoom - ZOOM_STEP);
        applyZoom();
      }
    }

    function resetZoom() {
      currentZoom = 1;
      applyZoom();
    }

    function closeRouteMap() {
      document.getElementById('routeMapOverlay').classList.remove('active');
      document.getElementById('routeMapArrowIcon').classList.replace('fa-chevron-down', 'fa-chevron-up');
      resetZoom();
    }

    // Close on backdrop click
    document.getElementById('routeMapOverlay').addEventListener('click', function(e) {
      if (e.target === this) closeRouteMap();
    });
  </script>
  <script src="assets/lib/bootstrap.bundle.min.js"></script>
</body>

</html>
