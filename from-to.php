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
    (function () {
      const theme = localStorage.getItem('appTheme') || 'default';
      if (theme !== 'default') {
        document.documentElement.classList.add('theme-' + theme);
      }
    })();
  </script>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>HYLITES - Search Results</title>

  <link rel="stylesheet" href="assets/css/global.css">
  <link rel="stylesheet" href="assets/css/live-train.css">
  <link rel="stylesheet" href="assets/css/enhanced-animations.css">

  <link rel="icon" href="assets/img/ninja-hylite-logo.png">
  <link rel="stylesheet" href="assets/fonts/poppins/poppins-400.css">
  <link rel="stylesheet" href="assets/fonts/poppins/poppins-600.css">
  <link rel="stylesheet" href="assets/fonts/poppins/poppins-700.css">
  <link rel="stylesheet" href="assets/lib/fontawesome/css/all.min.css">

  <link rel="stylesheet" href="assets/css/from-to.css">
  <!--<link rel="stylesheet" href="assets/css/extracted-styles.css">-->

  <style>
    .app-content {
      padding: 5px 10px 10px 10px;
    }
  </style>
</head>

<body>

  <div class="mobile-wrapper">
    <?php include 'header.php'; ?>

    <!-- Sub-header Station Info -->
    <div class="station-info-header">
      <div class="station-name">
        <span id="ui-from-stn">---</span>
      </div>
      <i class="fa-solid fa-arrow-right-long station-divider-icon"></i>
      <div class="station-name">
        <span id="ui-to-stn">---</span>
      </div>
    </div>

    <!-- App Content -->
    <main class="app-content">

      <div id="no_data_found_live_train"></div>

      <div id="table_data_hide" style="display: none;">
        <div class="table-wrapper text-center">
          <table class="results-table" id="livetable">
            <thead>
              <tr>
                <th>S.No.</th>
                <th>Train No.</th>
                <th>Dep Time</th>
                <th>Arr Time</th>
                <th>Days</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody id="tbody_show_data">
              <tr>
                <td class="loading-cell" colspan="6">
                  <div class="spinner loading-spinner-small">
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
    <div id="jingle-container" class="jingle-container" style="display: none; margin-top: auto; margin-bottom: 20px;">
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
  <script>
    window.userFavourites = <?= json_encode($favouriteTrains) ?>;
  </script>
  <script src="assets/js/from-to.js?v=<?php echo time(); ?>"></script>
</body>

</html>
