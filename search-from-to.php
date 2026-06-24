<?php if (session_status() === PHP_SESSION_NONE) session_start(); ?>
<!DOCTYPE html>
<html lang="en">

<head>
  <meta charset="UTF-8">
  <script>
    (function () {
      const theme = localStorage.getItem('appTheme') || 'default';
      if (theme !== 'default') {
        document.documentElement.classList.add('theme-' + theme);
      }
    })();
  </script>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>HYLITES - Search Trains</title>

  <link rel="stylesheet" href="assets/css/global.css">
  <link rel="stylesheet" href="assets/css/search-from-to.css">
  <link rel="stylesheet" href="assets/css/enhanced-animations.css">

  <link rel="icon" href="assets/img/ninja-hylite-logo.png">
  <link rel="stylesheet" href="assets/fonts/poppins/poppins-400.css">
  <link rel="stylesheet" href="assets/fonts/poppins/poppins-600.css">
  <link rel="stylesheet" href="assets/fonts/poppins/poppins-700.css">
  <link rel="stylesheet" href="assets/lib/fontawesome/css/all.min.css">

  <!-- <link rel="stylesheet" href="assets/css/extracted-styles.css"> -->
</head>

<body>

  <div class="mobile-wrapper">
    <!-- App Header -->
    <?php include 'header2.php' ?>

    <!-- App Content -->
    <main class="app-content search-main-content">
      <div id="loader-main">
        <div class="loader"></div>
      </div>
      <!-- Card for search -->
      <div class="search-card">

        <!-- Search Navigation Tabs -->
        <div class="search-tabs">
          <button type="button" class="tab-btn active" id="tab-route" onclick="switchSearchTab('route')">
            <i class="fa-solid fa-route"></i> Route Planner
          </button>
          <button type="button" class="tab-btn" id="tab-train" onclick="switchSearchTab('train')">
            <i class="fa-solid fa-train"></i> Search by Train
          </button>
        </div>

        <!-- Route Search Fields -->
        <div id="route-search-fields" class="search-fields-group">
          <div class="input-group">
            <i class="fa-regular fa-circle-dot input-icon"></i>
            <input oninput="handleSearch(this.value)" type="text" id="fromst" class="search-input"
              placeholder="Source Station" autocomplete="off" />
            <ul class="results-dropdown hidden" id="researchResult"></ul>
          </div>

          <div class="swap-container">
            <button class="swap-btn" onclick="swapStation()">
              <i class="fa-solid fa-arrow-right-arrow-left fa-rotate-90"></i>
            </button>
          </div>

          <div class="input-group">
            <i class="fa-solid fa-location-dot input-icon"></i>
            <input oninput="handleSearch123(this.value)" type="text" id="tost" class="search-input"
              placeholder="Destination Station" autocomplete="off" />
            <ul class="results-dropdown hidden" id="researchResult123"></ul>
          </div>

          <div class="time-container">
            <div class="time-group">
              <label>From Time</label>
              <input type="time" id="from-standard" class="time-input" />
            </div>
            <div class="time-group">
              <label>To Time</label>
              <input type="time" id="to-standard" class="time-input" />
            </div>
          </div>

          <div class="action-buttons">
            <button type="button" onclick="showtrainfromandto();" class="btn-primary">
              Next Trains <i class="fa-regular fa-paper-plane"></i>
            </button>
            <button type="button" onclick="fromandto_forlivetrain();" class="btn-primary">
              Live Train <i class="fa-solid fa-train-subway"></i>
            </button>
            <button type="button" onclick="fromandto();" class="btn-primary">
              All Trains <i class="fa-solid fa-list"></i>
            </button>
            <button type="button" onclick="showmap()" class="btn-secondary">
              Train Map <i class="fa-solid fa-map-location-dot"></i>
            </button>
          </div>
        </div>

        <!-- Train Search Fields -->
        <div id="train-search-fields" class="search-fields-group hidden">
          <div class="input-group">
            <i class="fa-solid fa-train input-icon"></i>
            <input type="text" id="train-number-input" class="search-input"
              placeholder="Enter Train Number (e.g. 12707)" autocomplete="off" />
          </div>

          <div class="action-buttons single-btn">
            <button type="button" onclick="searchByTrainNumber();" class="btn-primary">
              Search Train <i class="fa-solid fa-magnifying-glass"></i>
            </button>
          </div>
        </div>

      </div>
    </main>

    <!-- Jingles Video Container -->
    <div id="jingle-container" class="jingle-container search-jingle">
      <div class="jingle-label">JINGLE</div>
      <video id="jingle-player" class="jingle-player" muted playsinline preload="auto"></video>
      <button id="jingle-unmute-btn" class="jingle-unmute-btn">
        <i class="fa-solid fa-volume-xmark"></i>
      </button>
    </div>



    <!-- Bottom Navigation Bar -->
    <?php include 'navfooter.php' ?>
  </div>

  <script src="assets/js/livetrain_proxy.php"></script>
  <script src="assets/js/common.js"></script>
  <script src="assets/js/enhanced-interactions.js"></script>
  <script src="assets/js/index.js"></script>
  <script src="assets/js/livetrain_cache.js"></script>
  <script src="assets/js/search-from-to.js"></script>
</body>

</html>
