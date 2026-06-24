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
  <title>HYLITES - At Station</title>

  <link rel="stylesheet" href="assets/css/global.css">
  <link rel="stylesheet" href="assets/css/live-station.css?v=1">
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

    <!-- App Content -->
    <main class="app-content">
      <div id="loader-main">
        <div class="loader"></div>
      </div>

      <!-- Voice and Text Search Banner -->
      <div class="search-container">
        <div class="search-box text-center">
          <input type="text" id="search" placeholder="Enter Station Name" onkeyup="filterStations()">
        </div>
        <div class="microphone" onclick="voiceSearchStations()">
          <i class="fa-solid fa-microphone mic-icon" id="mic-btn"></i>
        </div>
      </div>

      <!-- Results Hidden Until Picked -->
      <div id="no_data_found123"></div>

      <div id="at_st_tab_hide" style="display: none;">
        <div class="mb-3 text-start" style="padding-top: 5px; padding-bottom: 5px;">
          <button class="home-btn" id="btnBackToStations" onclick="showStationListSelection()"
            style="cursor: pointer; display: inline-flex; align-items: center; gap: 8px;">
            <i class="fa-solid fa-arrow-left"></i> Back to Stations
          </button>
        </div>
        <div class="results-table-wrapper text-center">
          <table class="results-table" id="livetable">
            <thead>
              <tr>
                <th>S.No.</th>
                <th>Train No.</th>
                <th>From → To</th>
                <th>Dep Time</th>
                <th>Arr Time</th>
                <th>PF No.</th>
                <th>Last Stn.</th>
              </tr>
            </thead>
            <tbody id="at_st_tbody">
              <!-- Dynamically mapped here -->
            </tbody>
          </table>
        </div>
      </div>

      <!-- Live Station Interactive List Base -->
      <div class="station-list text-center" id="stationList">
        <ul id="stationListDetail">
          <!-- Dynamically filled with data -->
        </ul>
      </div>

    </main>


    <!-- Bottom Navigation Bar -->
    <?php include 'navfooter.php'?>
  </div>

  <script src="assets/lib/jquery-3.5.1.min.js"></script>
  <script src="assets/js/livetrain_proxy.php"></script>
  <script src="assets/lib/sweetalert2.min.js"></script>
  <script src="assets/js/common.js"></script>
  <script src="assets/js/enhanced-interactions.js"></script>
  <script src="assets/js/live-station.js"></script>

</body>

</html>
