// station-facilities.js

const FACILITY_TYPES = [
    { key: 'atms', label: 'ATMs', icon: 'fa-building-columns' },
    { key: 'restaurants', label: 'Restaurants', icon: 'fa-utensils' },
    { key: 'hospitals', label: 'Hospitals', icon: 'fa-hospital' },
    { key: 'pharmacies', label: 'Pharmacies', icon: 'fa-pills' },
    { key: 'restrooms', label: 'Public Toilets', icon: 'fa-restroom' },
    { key: 'bus_stops', label: 'Bus Stops', icon: 'fa-bus' },
    { key: 'taxi_stands', label: 'Taxi Stands', icon: 'fa-taxi' },
];

let facilitiesData = null;
let currentFilter = 'all';
let allStationsCoords = [];

document.addEventListener('DOMContentLoaded', () => {
    const urlParams = new URLSearchParams(window.location.search);
    const lat = urlParams.get('lat');
    const lng = urlParams.get('lng');
    const station = urlParams.get('station') || 'Choose Station';
    const code = urlParams.get('code') || '';

    // Populate header
    updateHeaderInfo(station, code);

    // Fetch full station list → populate the hero select
    fetchStationList(station, code, lat, lng);

    // Back button
    document.getElementById('sf-back-btn').addEventListener('click', () => {
        window.history.back();
    });

    // Filter tab clicks — use event delegation so it works even if tabs are
    // re-rendered. The click target could be the <i> inside the button, so
    // always walk up to the button itself.
    document.getElementById('sf-filter-tabs').addEventListener('click', (e) => {
        const tab = e.target.closest('.sf-filter-tab');
        if (!tab) return;

        document.querySelectorAll('.sf-filter-tab').forEach(t => {
            t.classList.remove('active');
            t.setAttribute('aria-selected', 'false');
        });

        tab.classList.add('active');
        tab.setAttribute('aria-selected', 'true');
        currentFilter = tab.getAttribute('data-filter');
        renderFacilities();
    });

    // Load facilities if coordinates already in URL
    if (lat && lng) {
        fetchFacilities(lat, lng, station, code);
    } else {
        showStatus('Please select a station from the dropdown above to view nearby Amenities.');
    }
});

/* ── Header ─────────────────────────────────────────────────────────────── */
function updateHeaderInfo(station, code) {
    document.getElementById('sf-station-name').textContent = station;

    const badge = document.getElementById('sf-station-code-badge');
    if (code) {
        badge.textContent = code;
        badge.style.display = 'inline-block';
    } else {
        badge.style.display = 'none';
    }
}

/* ── Station dropdown ────────────────────────────────────────────────────── */
function fetchStationList(selectedStation, selectedCode, initialLat, initialLng) {
    fetch('api/getAllStationCoords.php')
        .then(res => res.json())
        .then(stations => {
            if (Array.isArray(stations)) {
                allStationsCoords = stations;
                populateStationDropdown(selectedStation, selectedCode, initialLat, initialLng);
            }
        })
        .catch(err => console.error('Failed to load station coordinates:', err));
}

function populateStationDropdown(selectedStation, selectedCode, initialLat, initialLng) {
    // The single select now lives inside .sf-hero-select-row
    const selectEl = document.getElementById('facility-station-select');
    if (!selectEl) return;

    // Keep the placeholder option; clear any stale dynamic options
    selectEl.innerHTML = '<option value="" disabled>Search or select a station...</option>';

    allStationsCoords.forEach(stn => {
        const option = document.createElement('option');
        option.value = stn.code;
        option.textContent = `${stn.name} (${stn.code})`;
        option.dataset.lat = stn.lat;
        option.dataset.lng = stn.lng;
        option.dataset.name = stn.name;

        // ✅ Only auto-select if URL actually had a station param
        const hasValidStation = selectedCode ||
            (selectedStation && selectedStation !== 'Unknown Station');

        if (hasValidStation) {
            if (selectedCode && stn.code === selectedCode) {
                option.selected = true;
            } else if (!selectedCode && selectedStation &&
                stn.name.toLowerCase() === selectedStation.toLowerCase()) {
                option.selected = true;
            }
        }

        // Auto-select matching station
        if (selectedCode && stn.code === selectedCode) {
            option.selected = true;
        } else if (!selectedCode && selectedStation &&
            stn.name.toLowerCase() === selectedStation.toLowerCase()) {
            option.selected = true;
        }

        selectEl.appendChild(option);
    });

    // When the user picks a station from the hero select
    selectEl.addEventListener('change', (e) => {
        const opt = e.target.options[e.target.selectedIndex];
        if (!opt || !opt.value) return;

        const lat = opt.dataset.lat;
        const lng = opt.dataset.lng;
        const name = opt.dataset.name;
        const code = opt.value;

        // Sync URL
        const newUrl = new URL(window.location);
        newUrl.searchParams.set('lat', lat);
        newUrl.searchParams.set('lng', lng);
        newUrl.searchParams.set('station', name);
        newUrl.searchParams.set('code', code);
        window.history.pushState({}, '', newUrl);

        updateHeaderInfo(name, code);

        // Reset filter to All
        document.querySelectorAll('.sf-filter-tab').forEach(t => {
            t.classList.remove('active');
            t.setAttribute('aria-selected', 'false');
        });
        const allTab = document.querySelector('.sf-filter-tab[data-filter="all"]');
        if (allTab) {
            allTab.classList.add('active');
            allTab.setAttribute('aria-selected', 'true');
        }
        currentFilter = 'all';

        fetchFacilities(lat, lng, name, code);
    });
}

/* ── Facilities fetch ────────────────────────────────────────────────────── */
function fetchFacilities(lat, lng, station, code) {
    showLoader();
    facilitiesData = null;

    const params = new URLSearchParams({ lat, lng, station, code });

    fetch(`api/getNearbyFacilities.php?${params.toString()}`)
        .then(response => {
            if (!response.ok) throw new Error('Failed to load facilities');
            return response.json();
        })
        .then(data => {
            hideLoader();
            facilitiesData = data;

            const radius = data.radius || 1000;
            document.getElementById('sf-hero-meta').textContent =
                `Showing facilities within ${radius}m of ${station}`;
            document.getElementById('sf-attribution').hidden = false;

            renderFacilities();
        })
        .catch(error => {
            hideLoader();
            console.error('Fetch error:', error);
            showStatus('Unable to load nearby Amenities. Please try again later.', true);
        });
}

/* ── Render results ──────────────────────────────────────────────────────── */
function renderFacilities() {
    const resultsContainer = document.getElementById('sf-results');
    resultsContainer.innerHTML = '';

    if (!facilitiesData || !facilitiesData.categories) {
        showStatus('No facilities data available.', true);
        return;
    }

    const categories = facilitiesData.categories;
    let hasAnyResults = false;

    FACILITY_TYPES.forEach(type => {
        if (currentFilter !== 'all' && currentFilter !== type.key) return;

        const items = categories[type.key];
        if (!Array.isArray(items) || items.length === 0) return;

        hasAnyResults = true;

        const listHtml = items.map(item => `
            <li class="sf-facility-item">
                <h4 class="sf-facility-name">${escapeHtml(item.name || item.fallback || 'Available nearby')}</h4>
                <span class="sf-facility-dist">${Math.round(item.distance || 0)}m</span>
            </li>
        `).join('');

        resultsContainer.insertAdjacentHTML('beforeend', `
            <section class="sf-category-section" data-category="${type.key}">
                <div class="sf-category-header">
                    <div class="sf-category-icon">
                        <i class="fa-solid ${type.icon}"></i>
                    </div>
                    <h3 class="sf-category-title">${escapeHtml(type.label)}</h3>
                    <span class="sf-category-count">${items.length}</span>
                </div>
                <ul class="sf-facility-list">${listHtml}</ul>
            </section>
        `);
    });

    if (!hasAnyResults) {
        showStatus(
            currentFilter === 'all'
                ? 'No mapped facilities found near this station.'
                : 'No facilities of this type found nearby.'
        );
    } else {
        document.getElementById('sf-status-wrap').hidden = true;
    }
}

/* ── Helpers ─────────────────────────────────────────────────────────────── */
function showStatus(message, isError = false) {
    const wrap = document.getElementById('sf-status-wrap');
    const msg = document.getElementById('sf-status-msg');
    wrap.hidden = false;
    msg.textContent = message;
    msg.style.color = isError ? '#ef4444' : 'var(--text-muted)';
}

function escapeHtml(value) {
    return String(value || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}