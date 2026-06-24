<?php if (!isset($custom_women_safety) || !$custom_women_safety): ?>
    <?php include 'women-safety-btn.php'; ?>
<?php endif; ?>

    <nav class="bottom-nav">
      <a href="search-from-to.php" class="nav-item">
        <i class="fa-solid fa-right-left"></i>
        <span>From-To</span>
      </a>
      <a href="live-train.php" class="nav-item">
        <i class="fa-solid fa-train-subway"></i>
        <span>Live Train</span>
      </a>
      <a href="live-station.php" class="nav-item">
        <i class="fa-solid fa-location-dot"></i>
        <span>At Station</span>
      </a>
      <a href="cancel-train.php" class="nav-item">
        <i class="fa-solid fa-circle-xmark"></i>
        <span>Cancelled</span>
      </a>
      <?php
      if (isset($_SESSION['user_id'])): ?>
      <a href="logout.php" class="nav-item">
        <i class="fa-solid fa-right-from-bracket"></i>
        <span>Logout</span>
      </a>
      <?php else: ?>
      <a href="login.php" class="nav-item">
        <i class="fa-solid fa-user"></i>
        <span>Login</span>
      </a>
      <?php endif; ?>
    </nav>
    <!-- Bottom Marquee Banner -->
    <div class="ad-marquee-nav-wrapper">
      <div class="marquee-footer-container">
        <div class="marquee-footer-track">
          <span class="marquee-footer-text">FOR ADVERTISEMENT CONTACT NINJA MEDIA - 91 9176075757</span>
        </div>
      </div>
    </div>

    <script>
      function initWomenSafetyMode() {
        const toggleBtn = document.getElementById('women-safety-toggle');
        const panel = document.getElementById('women-safety-panel');
        const sosBtn = document.getElementById('sos-location-btn');
        const shareOptions = document.getElementById('sos-share-options');
        const whatsappLink = document.getElementById('sos-whatsapp-link');
        const smsLink = document.getElementById('sos-sms-link');

        if (!toggleBtn || !panel || !sosBtn || !shareOptions || !whatsappLink || !smsLink) return;

        // Toggle panel open/close
        toggleBtn.addEventListener('click', (event) => {
          event.stopPropagation();
          const isHidden = panel.hasAttribute('hidden');
          if (isHidden) {
            panel.removeAttribute('hidden');
            toggleBtn.setAttribute('aria-expanded', 'true');
          } else {
            panel.setAttribute('hidden', 'hidden');
            toggleBtn.setAttribute('aria-expanded', 'false');
            // Reset SOS share options when panel closes
            shareOptions.setAttribute('hidden', 'hidden');
          }
        });

        // Close when clicking outside
        document.addEventListener('click', (event) => {
          if (panel.hasAttribute('hidden')) return;
          if (event.target.closest('.women-safety')) return;
          panel.setAttribute('hidden', 'hidden');
          toggleBtn.setAttribute('aria-expanded', 'false');
          shareOptions.setAttribute('hidden', 'hidden');
        });

        // SOS button — SINGLE listener only
        sosBtn.addEventListener('click', async (event) => {
          event.stopPropagation();

          // If share options already visible, hide them (toggle off)
          if (!shareOptions.hasAttribute('hidden')) {
            shareOptions.setAttribute('hidden', 'hidden');
            return;
          }

          sosBtn.disabled = true;
          const label = sosBtn.querySelector('span');
          const oldLabel = label ? label.textContent : 'SOS Location Sharing';
          if (label) label.textContent = 'Getting location...';

          try {
            const location = await getCurrentLocation();
            const mapsUrl = `https://maps.google.com/?q=${location.lat},${location.lng}`;
            const message = `Emergency Alert: I need help. My current location is ${mapsUrl}`;
            const encoded = encodeURIComponent(message);

            whatsappLink.href = `https://wa.me/?text=${encoded}`;
            smsLink.href = buildSmsLink(message);

            // ✅ Only reveal WhatsApp & SMS AFTER location is ready
            shareOptions.removeAttribute('hidden');
          } catch (_) {
            alert('Unable to fetch location. Please allow location access and try again.');
          } finally {
            sosBtn.disabled = false;
            if (label) label.textContent = oldLabel;
          }
        });

        // SMS link handler
        smsLink.addEventListener('click', (event) => {
          const smsHref = smsLink.getAttribute('href');
          if (!smsHref || smsHref === '#') return;
          event.preventDefault();
          window.location.href = smsHref;
        });
      }
    </script>

    <script src="assets/lib/bootstrap.bundle.min.js"></script>