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
  <title>HYLITES - Settings</title>
  <link rel="icon" href="assets/img/ninja-hylite-logo.png" type="image/png">

  <link rel="stylesheet" href="assets/css/global.css">
  <link rel="stylesheet" href="assets/css/settings.css">
  <link rel="stylesheet" href="assets/css/enhanced-animations.css">
  <link rel="stylesheet" href="assets/lib/fontawesome/css/all.min.css">
  <link rel="stylesheet" href="assets/fonts/poppins/poppins-400.css">
  <link rel="stylesheet" href="assets/fonts/poppins/poppins-600.css">
  <link rel="stylesheet" href="assets/fonts/poppins/poppins-700.css">
</head>

<body>
  <div class="mobile-wrapper">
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

      <!-- Page Header -->
      <div class="page-header">
        <h2><i class="fa-solid fa-gear"></i> App Settings</h2>
        <p>Manage passenger preferences and offline caching choices</p>
      </div>

      <!-- Settings List -->
      <div class="settings-container">

        <!-- General Preferences -->
        <div class="settings-card">
          <div class="settings-section-title">
            <i class="fa-solid fa-sliders"></i> General Preferences
          </div>

          <!-- Landing Page preference -->
          <div class="setting-row">
            <div class="setting-label">
              <span class="setting-name">Default Landing View</span>
              <span class="setting-desc">Primary view loaded upon launching app</span>
            </div>
            <select class="setting-select" id="landingSelect" onchange="saveLandingPreference()">
              <option value="login">Login Page</option>
              <option value="home">Home Dashboard</option>
              <option value="live">Live Trains</option>
              <option value="route">From-To Planner</option>
              <option value="station">At Station Status</option>
            </select>
          </div>

          <!-- Theme preference -->
          <div class="setting-row">
            <div class="setting-label">
              <span class="setting-name">Selected Theme</span>
              <span class="setting-desc">Choose a personal color combination</span>
            </div>
            <select class="setting-select" id="themeSelect" onchange="saveThemePreference()">
              <option value="default">Default Magenta</option>
              <option value="midnight">Royal Midnight</option>
              <option value="ocean">Ocean Teal</option>
              <option value="carbon">Carbon Slate (Dark Mode)</option>
            </select>
          </div>
        </div>

        <!-- Diagnostics card -->
        <div class="settings-card">
          <div class="settings-section-title" style="color: #ef4444;">
            <i class="fa-solid fa-triangle-exclamation"></i> Diagnostics & Data
          </div>

          <div class="setting-row" style="flex-direction: column; align-items: stretch; gap: 12px;">
            <div class="setting-label">
              <span class="setting-name">Local Caching Choices</span>
              <span class="setting-desc">Flushes all search intent queries, station histories, and telemetry logs cached
                offline.</span>
            </div>
            <button class="reset-btn" onclick="clearAppData()">
              <i class="fa-solid fa-trash-can"></i> Clear App Data & Cache
            </button>
          </div>
        </div>
      </div>
    </main>


    <!-- Bottom Navigation Bar -->
    <?php include 'navfooter.php'; ?>
  </div>

  <script src="assets/js/common.js?v=121"></script>
  <script src="assets/js/enhanced-interactions.js"></script>

  <script>
    // Load existing local storage settings on launch
    document.addEventListener('DOMContentLoaded', () => {
      // 1. Default Landing Page Preference
      const landing = localStorage.getItem('defaultLanding') || 'home';
      document.getElementById('landingSelect').value = landing;

      // 2. Theme Preference
      const theme = localStorage.getItem('appTheme') || 'default';
      document.getElementById('themeSelect').value = theme;
    });

    function saveLandingPreference() {
      const view = document.getElementById('landingSelect').value;
      localStorage.setItem('defaultLanding', view);
      showToast('Default view configuration saved');
    }

    function saveThemePreference() {
      const theme = document.getElementById('themeSelect').value;
      localStorage.setItem('appTheme', theme);
      payload = {
        "theme": theme,
        "action": "theme"
      }

      window.postMessage(payload, "*");
      // Update body classes live so the user sees the color changes instantly!
      document.body.className = '';
      if (theme !== 'default') {
        document.body.classList.add(`theme-${theme}`);
      }

      showToast('Theme preference updated successfully');
    }

    async function clearAppData() {
      const isConfirmed = await showCustomConfirm('Reset Application', 'Are you sure you want to clear all offline cached details and settings? This will reset all preferences.');
      if (isConfirmed) {
        localStorage.clear();
        showToast('Local app cache successfully cleared!', 'success');

        setTimeout(() => {
          window.location.reload();
        }, 1200);
      }
    }
  </script>
</body>

</html>