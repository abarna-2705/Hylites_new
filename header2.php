<header class="app-header">
      <div class="header-left-group">
        <button class="header-back-btn" onclick="window.history.back()" aria-label="Go back">
          <i class="fa-solid fa-arrow-left"></i>
        </button>
        <a href="index.php" class="logo-link show-loader">
          <img src="assets/img/ninja-white.png" alt="Ninja Media Logo" class="logo-img">
        </a>
      </div>
      <div class="marquee-container">
        <div class="marquee-track">
          <span class="marquee-text">HYLITES MMTS LOCAL - SECUNDERABAD DIVISION, SCR</span>
        </div>
      </div>
      <!-- Three-Dots Dropdown Menu -->
      <div class="header-menu-container">
        <button class="menu-trigger-btn" aria-label="More options" onclick="toggleHeaderMenu(event)">
          <i class="fa-solid fa-ellipsis-vertical"></i>
        </button>
        <div class="header-menu-dropdown" id="headerMenuDropdown">
          <a href="contact-complaints.php" class="menu-item show-loader">
            <i class="fa-solid fa-headset"></i> Contact & Complaints
          </a>
          <a href="favourite_list.php" class="menu-item show-loader">
            <i class="fa-solid fa-heart"></i> Favourites
          </a>
          <a href="settings.php" class="menu-item show-loader">
            <i class="fa-solid fa-gear"></i> Settings
          </a>
          <a href="profile.php" class="menu-item show-loader">
            <i class="fa-solid fa-user"></i> My Profile
          </a>
        </div>
      </div>
    </header>