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
  <title>HYLITES - Station Facilities</title>
  <meta name="description" content="Explore nearby Amenities at MMTS train stations – ATMs, hospitals, restaurants, bus stops and more.">

  <link rel="stylesheet" href="assets/css/global.css">
  <link rel="stylesheet" href="assets/css/station-facilities.css">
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
    <header class="app-header sf-header">
      <button class="sf-back-btn header-back-btn" id="sf-back-btn" aria-label="Go back">
        <i class="fa-solid fa-arrow-left"></i>
      </button>
      <div class="sf-header-title">
        <span class="sf-header-label">Nearby Amenities</span>
        <span class="sf-header-station" id="sf-station-name">Loading…</span>
      </div>
      <div class="sf-header-badge" id="sf-station-code-badge"></div>
    </header>

    <!-- Hero — station selector lives here, search icon inside the select row -->
    <div class="sf-hero" id="sf-hero">
      <div class="sf-hero-icon">
        <i class="fa-solid fa-building-columns"></i>
      </div>
      <div class="sf-hero-info">
        <span class="sf-hero-label-pill">Selected Station</span>
        <div class="sf-hero-select-row">
          <i class="fa-solid fa-magnifying-glass"></i>
          <select id="facility-station-select" aria-label="Search or select a station">
            <option value="" selected>Search or select a station...</option>
          </select>
          <i class="fa-solid fa-chevron-down"></i>
        </div>
        <p class="sf-hero-meta" id="sf-hero-meta">Select a station to explore nearby amenities</p>
      </div>
    </div>

    <!-- Facility type filter tabs — icon only, tooltip on hover -->
    <div class="sf-filter-tabs" id="sf-filter-tabs" role="tablist" aria-label="Filter by facility type">
      <button class="sf-filter-tab active" data-filter="all" role="tab" aria-selected="true" aria-label="All">
        <i class="fa-solid fa-border-all"></i>
        <span class="sf-tab-tip">All</span>
      </button>
      <button class="sf-filter-tab" data-filter="atms" role="tab" aria-selected="false" aria-label="ATMs">
        <i class="fa-solid fa-building-columns"></i>
        <span class="sf-tab-tip">ATMs</span>
      </button>
      <button class="sf-filter-tab" data-filter="restaurants" role="tab" aria-selected="false" aria-label="Restaurants">
        <i class="fa-solid fa-utensils"></i>
        <span class="sf-tab-tip">Restaurants</span>
      </button>
      <button class="sf-filter-tab" data-filter="hospitals" role="tab" aria-selected="false" aria-label="Hospitals">
        <i class="fa-solid fa-hospital"></i>
        <span class="sf-tab-tip">Hospitals</span>
      </button>
      <button class="sf-filter-tab" data-filter="pharmacies" role="tab" aria-selected="false" aria-label="Pharmacies">
        <i class="fa-solid fa-pills"></i>
        <span class="sf-tab-tip">Pharmacies</span>
      </button>
      <button class="sf-filter-tab" data-filter="restrooms" role="tab" aria-selected="false" aria-label="Toilets">
        <i class="fa-solid fa-restroom"></i>
        <span class="sf-tab-tip">Toilets</span>
      </button>
      <button class="sf-filter-tab" data-filter="bus_stops" role="tab" aria-selected="false" aria-label="Bus Stops">
        <i class="fa-solid fa-bus"></i>
        <span class="sf-tab-tip">Bus Stops</span>
      </button>
      <button class="sf-filter-tab" data-filter="taxi_stands" role="tab" aria-selected="false" aria-label="Taxi Stands">
        <i class="fa-solid fa-taxi"></i>
        <span class="sf-tab-tip">Taxi</span>
      </button>
    </div>

    <!-- Main content -->
    <main class="app-content sf-main">
      <div id="loader-main">
        <div class="loader"></div>
      </div>

      <div class="sf-status-wrap" id="sf-status-wrap" hidden>
        <p class="sf-status-msg" id="sf-status-msg"></p>
      </div>

      <div class="sf-results" id="sf-results"></div>

      <p class="sf-attribution" id="sf-attribution" hidden>
        Data sourced from <a href="https://www.openstreetmap.org" target="_blank" rel="noopener">OpenStreetMap</a> via Overpass API.
      </p>
    </main>

    <?php include 'navfooter.php' ?>
  </div>

  <script src="assets/js/common.js"></script>
  <script src="assets/js/enhanced-interactions.js"></script>
  <script src="assets/js/station-facilities.js"></script>
</body>

</html>
