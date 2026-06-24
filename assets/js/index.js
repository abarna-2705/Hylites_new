// index.js

document.addEventListener('DOMContentLoaded', () => {
  // Start the loop immediately
  playNextJingle();
});

<<<<<<< HEAD
const API_URL = 'https://suburban.trackmytrain.in/config/devices/hylite-jingle/jingle-api.php';
const JINGLES_DIR = 'https://suburban.trackmytrain.in/config/devices/hylite-jingle/jingles/';
=======
const suburbanBase = (window.SUBURBAN_BASE || 'https://suburban.trackmytrain.in').replace(/\/+$/, '');

const API_URL = suburbanBase + '/config/devices/hylite-jingle/jingle-api.php';
const JINGLES_DIR = suburbanBase + '/config/devices/hylite-jingle/jingles/';
>>>>>>> old-repo/main
const LOCAL_JINGLES_URL = 'assets/jingles/jingle_data.json';
const LOCAL_JINGLES_DIR = 'assets/jingles/';
const ENABLE_REMOTE_JINGLE_API = window.ENABLE_REMOTE_JINGLE_API === true;

let isRemoteJingleApiUnavailable = !ENABLE_REMOTE_JINGLE_API;
let hasLoggedRemoteFallback = false;
let localJingleQueue = [];
let localJingleIndex = 0;
 
/**
 * Toggles .jingle-active on the nearest scrollable content container,
 * so CSS can conditionally apply max-height to the table wrapper.
 */
function toggleJingleActive(isActive) {
  // Try common container IDs used across pages
  const targets = [
    document.querySelector('.app-content'),
    document.querySelector('.cancel-app-content'),
    document.querySelector('.dashboard-container'),
    document.getElementById('table_data_hide'),
  ];
  targets.forEach(el => {
    if (el) el.classList.toggle('jingle-active', isActive);
  });
}

/**
 * Fetches the next jingle via consumeNext, plays it, then calls itself.
 */
async function playNextJingle() {
  const container = document.getElementById('jingle-container');
  const player = document.getElementById('jingle-player');
  const unmuteBtn = document.getElementById('jingle-unmute-btn');

  try {
    const remoteJingle = await getNextRemoteJingle();
    const selectedJingle = remoteJingle || await getNextLocalJingle();
    console.log(remoteJingle);
    console.log(selectedJingle);

    if (selectedJingle && selectedJingle.filename) {
      // Setup the UI
      container.style.display = 'block';
      toggleJingleActive(true);

      const videoUrl = selectedJingle.baseDir + selectedJingle.filename;
      player.src = videoUrl;

      // Unmute button functionality
      if (unmuteBtn) {
        const icon = unmuteBtn.querySelector('i');
        unmuteBtn.onclick = () => {
          player.muted = !player.muted;
          icon.className = player.muted ? 'fa-solid fa-volume-xmark' : 'fa-solid fa-volume-high';
        };
      }

      // Play and handle next iteration on end
      const playPromise = player.play();
      if (playPromise !== undefined) {
        playPromise.catch(error => console.warn("Autoplay was prevented:", error));
      }

      player.onended = () => {
        playNextJingle(); // Loop immediately grabs the next one
      };

    } else {
      hidePlayer();
      // Retry in exactly 1 minute if no jingles are available right now
      setTimeout(playNextJingle, 60000);
    }
  } catch (error) {
    console.error("Error loading next jingle:", error);
    hidePlayer();
    setTimeout(playNextJingle, 60000);
  }
}

async function getNextRemoteJingle() {
  if (isRemoteJingleApiUnavailable) return null;

  try {
    const res = await fetch(`${API_URL}?action=consumeNext`, { method: 'POST' });
    if (!res.ok) {
      if (res.status === 404) {
        isRemoteJingleApiUnavailable = true;
      }
      return null;
    }

    const raw = (await res.text()).trim();
    if (!raw || raw.startsWith('<')) {
      // HTML response means endpoint is not available on this host.
      isRemoteJingleApiUnavailable = true;
      return null;
    }

    const data = JSON.parse(raw);
    if (data.success && data.filename) {
      return { filename: data.filename, baseDir: JINGLES_DIR };
    }

    return null;
  } catch (error) {
    isRemoteJingleApiUnavailable = true;
    return null;
  } finally {
    if (isRemoteJingleApiUnavailable && !hasLoggedRemoteFallback) {
      hasLoggedRemoteFallback = true;
      console.warn('Remote jingle API unavailable. Using local jingles fallback.');
    }
  }
}

async function getNextLocalJingle() {
  if (localJingleQueue.length === 0) {
    try {
      const res = await fetch(LOCAL_JINGLES_URL, { cache: 'no-store' });
      if (!res.ok) return null;

      const data = await res.json();
      const active = Object.entries(data || {})
        .filter(([_, value]) => value && value.active)
        .map(([filename]) => filename);

      localJingleQueue = active;
      localJingleIndex = 0;
    } catch (_) {
      return null;
    }
  }

  if (localJingleQueue.length === 0) return null;

  const filename = localJingleQueue[localJingleIndex % localJingleQueue.length];
  localJingleIndex += 1;
  return { filename, baseDir: LOCAL_JINGLES_DIR };
}

function hidePlayer() {
  document.getElementById('jingle-container').style.display = 'none';
  toggleJingleActive(false);
  const player = document.getElementById('jingle-player');
  if (player) player.pause();
}
