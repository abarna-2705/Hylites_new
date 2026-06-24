<<<<<<< HEAD
// map.js
document.addEventListener('DOMContentLoaded', () => {
    const urlParams = new URLSearchParams(window.location.search);
    let trainNo = urlParams.get('trainno') || urlParams.get('trainNumber') || localStorage.getItem('trainno');
    
    // Set the Back Button URL immediately
    const backBtn = document.getElementById('back-to-track-btn');
    if (trainNo) {
        backBtn.href = `trainTrack.html?trainNumber=${trainNo}`;
    } else {
        backBtn.href = `trainTrack.html`;
    }

    if (!trainNo) {
        document.getElementById('map').innerHTML = "<div style='display:flex; justify-content:center; align-items:center; height:100%;'><h3>No Train Number Provided</h3></div>";
=======
// map.js — Merged: route selection + delay badge + status class

const facilityState = {
    map: null,
    stations: [],
    cache: new Map(),
    selectedIndex: -1,
    lastStationIndex: -1,
    currentMarker: null
};

// ─── Boot ─────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
    const urlParams = new URLSearchParams(window.location.search);
    const explicitTrainNo = (urlParams.get('trainno') || urlParams.get('trainNumber') || '').trim();
    const fromCode = normalizeStationCode(urlParams.get('from') || localStorage.getItem('from'));
    const toCode   = normalizeStationCode(urlParams.get('to')   || localStorage.getItem('to'));
    const hasRouteSelection = !!fromCode && !!toCode;

    showLoader();

    // 1. Explicit train number wins
    if (explicitTrainNo) {
        setBackButton(explicitTrainNo);
        fetchAndInitMap(explicitTrainNo);
        return;
    }

    // 2. From-To route selection
    if (hasRouteSelection) {
        resolveTrainByRoute(fromCode, toCode)
            .then(result => {
                hideLoader();
                if (!result || !result.trainNo || !result.trainData) {
                    renderNoRouteTrainCard(fromCode, toCode);
                    return;
                }
                localStorage.setItem('trainno', result.trainNo);
                setBackButton(result.trainNo);
                initMap(result.trainData, result.trainNo);
            })
            .catch(err => {
                hideLoader();
                console.error('Fetch error:', err);
                renderMapFetchError(err, 'api/livetrain_data.php', '-');
            });
        return;
    }

    // 3. Fallback to localStorage
    const trainNo = localStorage.getItem('trainno');
    setBackButton(trainNo);

    if (!trainNo) {
        document.getElementById('map').innerHTML =
            "<div style='display:flex;justify-content:center;align-items:center;height:100%;'><h3>No Train Number Provided</h3></div>";
>>>>>>> old-repo/main
        hideLoader();
        return;
    }

<<<<<<< HEAD
    showLoader();
    
    // Fetch Live Tracking Data via API
    const API_URL = `api/traindetails_proxy.php?filename=${trainNo}.txt`;
    
    fetch(API_URL)
        .then(response => {
            if (!response.ok) throw new Error("Network response was not ok");
=======
    fetchAndInitMap(trainNo);
});

// ─── Helpers ──────────────────────────────────────────────────────────────────
function normalizeStationCode(value) {
    if (!value || typeof value !== 'string') return '';
    const raw = value.includes(' - ') ? value.split(' - ').pop() : value;
    return raw.trim().toUpperCase();
}

function setBackButton(trainNo) {
    const backBtn = document.getElementById('back-to-track-btn');
    if (!backBtn) return;
    backBtn.href = trainNo ? `trainTrack.php?trainNumber=${trainNo}` : 'trainTrack.php';
}

function fetchAndInitMap(trainNo) {
    const API_URL = `api/traindetails_proxy.php?filename=${trainNo}.txt`;
    fetch(API_URL)
        .then(response => {
            if (!response.ok) throw new Error('Network response was not ok');
>>>>>>> old-repo/main
            return response.json();
        })
        .then(data => {
            hideLoader();
            initMap(data, trainNo);
        })
        .catch(err => {
            hideLoader();
<<<<<<< HEAD
            console.error("Fetch error:", err);
            
            const isOffline = !navigator.onLine;
            let cardHTML = "";
            
            if (isOffline) {
                cardHTML = createErrorCardHTML({
                    title: "Connection Lost",
                    message: "You are currently offline. Please check your cellular network or Wi-Fi settings and try again.",
                    isOffline: true,
                    retryCallback: "window.location.reload()",
                    diagnostic: {
                        "Connection Status": "Offline",
                        "Source": "Navigator Network Telemetry",
                        "Train No": trainNo
                    }
                });
            } else {
                cardHTML = createErrorCardHTML({
                    title: "Map Data Unavailable",
                    message: "Failed to load train details from the tracking service. Please try again in a few moments.",
                    isOffline: false,
                    retryCallback: "window.location.reload()",
                    diagnostic: {
                        "Error": err.message || "Failed to fetch map data",
                        "Endpoint": API_URL,
                        "Train No": trainNo
                    }
                });
            }
            
            document.getElementById('map').innerHTML = `
                <div style='display:flex; flex-direction:column; justify-content:center; align-items:center; height:100%; text-align:center;'>
                    ${cardHTML}
                </div>
            `;
        });
});

/**
 * Initializes and populates the Map
 */
function initMap(data, trainNo) {
    const cleanData = data[trainNo] || data;
    if (!cleanData || !cleanData.routes) {
        document.getElementById('map').innerHTML = "<div style='display:flex; justify-content:center; align-items:center; height:100%;'><h3>Invalid Train Data structure received.</h3></div>";
        return;
    }

    // Dynamic theme colors from document styles
    const rootStyle = getComputedStyle(document.documentElement);
    const activePrimary = rootStyle.getPropertyValue('--primary-color').trim() || '#b81c81';
    const activeMuted = rootStyle.getPropertyValue('--text-muted').trim() || '#64748b';

    // Header updates
    const infoDiv = document.getElementById('train-info');
    document.getElementById('display-train-no').textContent = trainNo;
    document.getElementById('display-train-name').textContent = cleanData.details.trainname || "Unknown Train";
    infoDiv.style.display = 'block';

    // Update delay status badge in train details banner
    const delay = (cleanData.details.RTLT || "On Time").trim();
    const statusStr = delay.toUpperCase();
    const delayStatusEl = document.getElementById('delay-status');
    if (delayStatusEl) {
        delayStatusEl.classList.remove('ontime', 'late', 'early', 'future-start');
        if (statusStr.includes("READY TO START") || statusStr.includes("WILL START TOMORROW")) {
            delayStatusEl.textContent = delay;
            delayStatusEl.classList.add('future-start');
        } else {
            const isOntime = statusStr.includes("TIME");
            const isEarly = statusStr.includes("EARLY");
            delayStatusEl.textContent = isOntime ? "On Time" : isEarly ? `Early: ${delay}` : `Late: ${delay}`;
=======
            console.error('Fetch error:', err);
            renderMapFetchError(err, API_URL, trainNo);
        });
}

function resolveTrainByRoute(fromCode, toCode) {
    return fetch('api/livetrain_data.php')
        .then(r => {
            if (!r.ok) throw new Error(`HTTP error! Status: ${r.status}`);
            return r.json();
        })
        .then(data => {
            const trains = Object.entries(data || {})
                .filter(([, train]) => train && train.details && Array.isArray(train.routes));

            const matches = trains
                .map(([trainNo, train]) => ({
                    trainNo,
                    train,
                    score: getRouteMatchScore(train, fromCode, toCode)
                }))
                .filter(item => item.score !== null)
                .sort((a, b) => {
                    if (a.score.liveRank !== b.score.liveRank) return a.score.liveRank - b.score.liveRank;
                    return a.score.depTime.localeCompare(b.score.depTime);
                });

            if (!matches.length) return null;
            return { trainNo: matches[0].trainNo, trainData: matches[0].train };
        });
}

function getRouteMatchScore(train, fromCode, toCode) {
    const routes = train.routes || [];
    const fromIndex = routes.findIndex(r => (r.StnCode || '').toUpperCase() === fromCode);
    const toIndex   = routes.findIndex(r => (r.StnCode || '').toUpperCase() === toCode);
    if (fromIndex === -1 || toIndex === -1 || fromIndex >= toIndex) return null;
    const depTime  = (routes[fromIndex] && routes[fromIndex].DT) ? routes[fromIndex].DT : '99:99';
    const liveRank = (train.details && (train.details.islive === true || train.details.islive === 'true')) ? 0 : 1;
    return { depTime, liveRank };
}

// ─── Error Renderers ──────────────────────────────────────────────────────────
function renderNoRouteTrainCard(fromCode, toCode) {
    document.getElementById('map').innerHTML = `
        <div style='display:flex;flex-direction:column;justify-content:center;align-items:center;height:100%;text-align:center;'>
            ${createErrorCardHTML({
                title: 'No Trains Found For This Route',
                message: `No active trains are currently available between ${fromCode || 'selected source'} and ${toCode || 'selected destination'}.`,
                isInfo: true,
                iconClass: 'fa-solid fa-map-location-dot',
                buttonText: 'Search Another Route',
                buttonIcon: 'fa-solid fa-magnifying-glass',
                retryCallback: "window.location.href='search-from-to.php'"
            })}
        </div>`;
}

function renderMapFetchError(err, endpoint, trainNo) {
    const isOffline = !navigator.onLine;
    const cardHTML = isOffline
        ? createErrorCardHTML({
            title: 'Connection Lost',
            message: 'You are currently offline. Please check your cellular network or Wi-Fi settings and try again.',
            isOffline: true,
            retryCallback: 'window.location.reload()',
            diagnostic: { 'Connection Status': 'Offline', 'Source': 'Navigator Network Telemetry', 'Train No': trainNo }
        })
        : createErrorCardHTML({
            title: 'Map Data Unavailable',
            message: 'Failed to load train details from the tracking service. Please try again in a few moments.',
            isOffline: false,
            retryCallback: 'window.location.reload()',
            diagnostic: { 'Error': err.message || 'Failed to fetch map data', 'Endpoint': endpoint, 'Train No': trainNo }
        });

    document.getElementById('map').innerHTML = `
        <div style='display:flex;flex-direction:column;justify-content:center;align-items:center;height:100%;text-align:center;'>
            ${cardHTML}
        </div>`;
}

// ─── Map Init ─────────────────────────────────────────────────────────────────
function initMap(data, trainNo) {
    const cleanData = data[trainNo] || data;
    if (!cleanData || !cleanData.routes) {
        document.getElementById('map').innerHTML =
            "<div style='display:flex;justify-content:center;align-items:center;height:100%;'><h3>Invalid Train Data structure received.</h3></div>";
        return;
    }

    // Theme colors
    const rootStyle    = getComputedStyle(document.documentElement);
    const activePrimary = rootStyle.getPropertyValue('--primary-color').trim() || '#b81c81';
    const activeMuted   = rootStyle.getPropertyValue('--text-muted').trim()    || '#64748b';

    // Header
    document.getElementById('display-train-no').textContent   = trainNo;
    document.getElementById('display-train-name').textContent = cleanData.details.trainname || 'Unknown Train';
    document.getElementById('train-info').style.display       = 'block';

    // Delay status badge (from second map.js)
    const delay        = (cleanData.details.RTLT || 'On Time').trim();
    const statusStr    = delay.toUpperCase();
    const delayStatusEl = document.getElementById('delay-status');
    if (delayStatusEl) {
        delayStatusEl.classList.remove('ontime', 'late', 'early', 'future-start');
        if (statusStr.includes('READY TO START') || statusStr.includes('WILL START TOMORROW')) {
            delayStatusEl.textContent = delay;
            delayStatusEl.classList.add('future-start');
        } else {
            const isOntime = statusStr.includes('TIME');
            const isEarly  = statusStr.includes('EARLY');
            delayStatusEl.textContent = isOntime ? 'On Time' : isEarly ? `Early: ${delay}` : `Late: ${delay}`;
>>>>>>> old-repo/main
            delayStatusEl.classList.add(isOntime ? 'ontime' : isEarly ? 'early' : 'late');
        }
    }

<<<<<<< HEAD
    // Map Instantiation
=======
    // Map instantiation
>>>>>>> old-repo/main
    const map = L.map('map').setView([17.3850, 78.4867], 11);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '© OpenStreetMap - hylites'
    }).addTo(map);

<<<<<<< HEAD
    const routes = cleanData.routes;
    const latlngs = [];
    const lastStnName = (cleanData.details.laststn || "").toUpperCase().trim();

    // Check last station match to detect passed vs upcoming stations
=======
    facilityState.map = map;
    facilityState.currentMarker = null;
    facilityState.cache.clear();

    const routes      = cleanData.routes;
    const latlngs     = [];
    const lastStnName = (cleanData.details.laststn || '').toUpperCase().trim();
    const stationPoints = [];

    // Find last-passed station index
>>>>>>> old-repo/main
    let lastStnIndex = -1;
    routes.forEach((stn, idx) => {
        if (stn.nth && stn.nth.trim().toUpperCase() === lastStnName) {
            lastStnIndex = idx;
        }
    });

<<<<<<< HEAD
    // Populate stations
=======
    // Build markers + stationPoints for facilities panel
>>>>>>> old-repo/main
    routes.forEach((stn, index) => {
        let lat = parseFloat(stn.stnlatitude || stn.lat);
        let lng = parseFloat(stn.stnlongitude || stn.lng);

<<<<<<< HEAD
        // Simple validation rule matching the PHP logic for coordinate flip mistakes
        if (lat > 60 && lng < 30) {
            let temp = lat;
            lat = lng;
            lng = temp;
        }

        if (!isNaN(lat) && !isNaN(lng) && lat !== 0 && lng !== 0) {
            // Rough bounds restriction
            if (lat < 6 || lat > 38 || lng < 68 || lng > 98) {
                return;
            }

            const pos = [lat, lng];
            latlngs.push(pos);

            let markerColor = activePrimary;     // Upcoming station defaults to active primary theme color
            let isCrossed = false;
            
            if (lastStnIndex !== -1 && index <= lastStnIndex) {
                markerColor = '#94a3b8'; // Passed stations are muted gray
                isCrossed = true;
            }

            const markerHtml = `
                <i class="fa-solid fa-location-dot" style="color: ${markerColor}; font-size: 24px; text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);"></i>
            `;

            const customIcon = L.divIcon({
                html: markerHtml,
                className: '',
                iconSize: [24, 24],
                iconAnchor: [12, 24]
            });

            const stationCode = (stn.stncode || stn.stn || "").toUpperCase();
            const stationName = stn.nth || "";

            let terminalLabel = "";
            if (index === 0) terminalLabel = "<div class='start-dot-label'>START</div>";
            if (index === routes.length - 1) terminalLabel = "<div class='end-dot-label'>END</div>";

            L.marker(pos, { icon: customIcon }).addTo(map)
                .bindTooltip(`
                    ${terminalLabel}
                    <div class="station-code">${stationCode}</div>
                    <div class="stn-name">${stationName}</div>
                `, {
                    permanent: true,
                    direction: 'top',
                    offset: [0, -25],
                    className: 'station-tooltip' + (isCrossed ? ' crossed' : '')
                })
                .bindPopup(`
                    <div style="font-family: inherit; font-size: 13px;">
                        <b style="color: var(--primary-color); font-size: 14px;">${stationName} (${stationCode})</b><br>
                        <b>Arrival:</b> ${stn.AT}<br>
                        <b>Departure:</b> ${stn.DT}
                    </div>
                `);
        }
    });

    if (latlngs.length > 0) {
        // Recenter around all nodes
        map.fitBounds(L.polyline(latlngs).getBounds(), { padding: [50, 50] });

        // Retrieve and paint Live Train position
        const liveLat = parseFloat(cleanData.details.livelat);
        const liveLng = parseFloat(cleanData.details.livelng);

        if (!isNaN(liveLat) && !isNaN(liveLng)) {
            // Update upper banner UI data
            if (lastStnIndex !== -1 && routes[lastStnIndex]) {
                const lastStnObj = routes[lastStnIndex];
                document.getElementById('last-stn-name').textContent = lastStnObj.nth;
                document.getElementById('last-stn-sch').textContent = lastStnObj.AT;
                document.getElementById('last-stn-arr').textContent = lastStnObj.EAT || lastStnObj.AT;
                document.getElementById('last-stn-details').style.display = 'block';
            }

            // Estimate angle vector to next node
            let rotation = 0;
            if (lastStnIndex + 1 < routes.length) {
                const nextStn = routes[lastStnIndex + 1];
                const nextLat = parseFloat(nextStn.stnlatitude || nextStn.lat);
                const nextLng = parseFloat(nextStn.stnlongitude || nextStn.lng);
                if (!isNaN(nextLat) && !isNaN(nextLng)) {
                    rotation = getBearing(liveLat, liveLng, nextLat, nextLng);
                }
            }

            // Slice out lines between passed stations and future ones
            const passedLatLngs = [];
            const upcomingLatLngs = [];

            latlngs.forEach((pos, index) => {
                if (lastStnIndex !== -1 && index <= lastStnIndex) {
                    passedLatLngs.push(pos);
                } else {
                    upcomingLatLngs.push(pos);
                }
            });

            // Draw MUTED line for traversed
            if (passedLatLngs.length > 1) {
                L.polyline(passedLatLngs, { color: activeMuted, weight: 4, opacity: 0.8 }).addTo(map);
            }

            // Draw PRIMARY THEME line for upcoming
            if (upcomingLatLngs.length > 1) {
                L.polyline(upcomingLatLngs, { color: activePrimary, weight: 5, opacity: 0.9 }).addTo(map);
            }
            
            // Connect last passed to first upcoming using theme primary color
            if (passedLatLngs.length > 0 && upcomingLatLngs.length > 0) {
                L.polyline([passedLatLngs[passedLatLngs.length - 1], upcomingLatLngs[0]], { color: activePrimary, weight: 5, opacity: 0.9 }).addTo(map);
            }

            // Determine status class based on RTLT (late vs on-time/early)
            const delay = (cleanData.details.RTLT || "On Time").trim();
            const statusStr = delay.toUpperCase();
            let statusClass = "ontime";
            
            if (statusStr.includes("LATE")) {
                statusClass = "late";
            } else if (statusStr.includes("EARLY") || statusStr.includes("TIME") || statusStr.includes("READY") || statusStr.includes("WILL START") || delay === "-" || delay === "") {
                statusClass = "ontime";
            } else if (/\d/.test(statusStr)) {
                statusClass = "late";
            }

            // Overlay the Train Node 
            const trainIcon = L.divIcon({
                html: `<div class="pulsing-train-container">
                            <div class="pulsing-train ${statusClass}"><i class="fa-solid fa-train"></i></div>
                        </div>`,
                className: '',
                iconSize: [35, 35],
                iconAnchor: [17.5, 17.5]
            });

            L.marker([liveLat, liveLng], {
                    icon: trainIcon,
                    zIndexOffset: 2000
                }).addTo(map)
                .bindPopup(`<div style="font-family: inherit;"><b>Current Train Position</b><br>Direction: ${Math.round(rotation)}°</div>`);
        } else {
             // Fallback full solid line
             const activePrimary = getComputedStyle(document.body).getPropertyValue('--primary-color').trim() || '#b81c81';
             L.polyline(latlngs, { color: activePrimary, weight: 4 }).addTo(map);
        }
    }
}

/**
 * Calculates geographical heading
 */
function getBearing(startLat, startLng, destLat, destLng) {
    const startLatRad = startLat * Math.PI / 180;
    const startLngRad = startLng * Math.PI / 180;
    const destLatRad = destLat * Math.PI / 180;
    const destLngRad = destLng * Math.PI / 180;

    const y = Math.sin(destLngRad - startLngRad) * Math.cos(destLatRad);
    const x = Math.cos(startLatRad) * Math.sin(destLatRad) -
        Math.sin(startLatRad) * Math.cos(destLatRad) * Math.cos(destLngRad - startLngRad);
    const brng = Math.atan2(y, x);
    return (brng * 180 / Math.PI + 360) % 360;
}
=======
        if (lat > 60 && lng < 30) { let t = lat; lat = lng; lng = t; }   // coordinate flip fix
        if (isNaN(lat) || isNaN(lng) || lat === 0 || lng === 0) return;
        if (lat < 6 || lat > 38 || lng < 68 || lng > 98)        return;  // rough India bounds

        const pos = [lat, lng];
        latlngs.push(pos);

        const isCrossed   = lastStnIndex !== -1 && index <= lastStnIndex;
        const markerColor = isCrossed ? '#94a3b8' : activePrimary;

        const customIcon = L.divIcon({
            html: `<i class="fa-solid fa-location-dot" style="color:${markerColor};font-size:24px;text-shadow:0 2px 4px rgba(0,0,0,.3);"></i>`,
            className: '',
            iconSize: [24, 24],
            iconAnchor: [12, 24]
        });

        const stationCode = (stn.stncode || stn.StnCode || stn.stn || '').toUpperCase();
        const stationName = stn.nth || '';

        // Save for facilities panel
        stationPoints.push({ index, code: stationCode, name: stationName, lat, lng, arrival: stn.AT || '-', departure: stn.DT || '-', isCrossed });
        const stationPanelIndex = stationPoints.length - 1;

        let terminalLabel = '';
        if (index === 0)                terminalLabel = "<div class='start-dot-label'>START</div>";
        if (index === routes.length - 1) terminalLabel = "<div class='end-dot-label'>END</div>";

        L.marker(pos, { icon: customIcon }).addTo(map)
            .bindTooltip(`
                ${terminalLabel}
                <div class="station-code">${stationCode}</div>
                <div class="stn-name">${stationName}</div>
            `, { permanent: true, direction: 'top', offset: [0, -25], className: 'station-tooltip' + (isCrossed ? ' crossed' : '') })
            .bindPopup(`
                <div style="font-family:inherit;font-size:13px;">
                    <b style="color:var(--primary-color);font-size:14px;">${stationName} (${stationCode})</b><br>
                    <b>Arrival:</b> ${stn.AT}<br>
                    <b>Departure:</b> ${stn.DT}
                </div>
            `)
            .on('click', () => {
                const params = new URLSearchParams({
                    lat: String(lat),
                    lng: String(lng),
                    station: stationName,
                    code: stationCode
                });
                window.location.href = `station-facilities.php?${params.toString()}`;
            });
    });

    if (!latlngs.length) {
        return;
    }

    map.fitBounds(L.polyline(latlngs).getBounds(), { padding: [50, 50] });

    const liveLat = parseFloat(cleanData.details.livelat);
    const liveLng = parseFloat(cleanData.details.livelng);

    if (!isNaN(liveLat) && !isNaN(liveLng)) {
        // Last-station banner
        if (lastStnIndex !== -1 && routes[lastStnIndex]) {
            const lastStnObj = routes[lastStnIndex];
            document.getElementById('last-stn-name').textContent    = lastStnObj.nth;
            document.getElementById('last-stn-sch').textContent     = lastStnObj.AT;
            document.getElementById('last-stn-arr').textContent     = lastStnObj.EAT || lastStnObj.AT;
            document.getElementById('last-stn-details').style.display = 'block';
        }

        // Bearing to next station
        let rotation = 0;
        if (lastStnIndex + 1 < routes.length) {
            const nextStn = routes[lastStnIndex + 1];
            const nLat = parseFloat(nextStn.stnlatitude || nextStn.lat);
            const nLng = parseFloat(nextStn.stnlongitude || nextStn.lng);
            if (!isNaN(nLat) && !isNaN(nLng)) rotation = getBearing(liveLat, liveLng, nLat, nLng);
        }

        // Passed / upcoming polylines
        const passedLatLngs   = [];
        const upcomingLatLngs = [];
        latlngs.forEach((pos, i) => {
            if (lastStnIndex !== -1 && i <= lastStnIndex) passedLatLngs.push(pos);
            else upcomingLatLngs.push(pos);
        });

        if (passedLatLngs.length > 1)
            L.polyline(passedLatLngs,   { color: activeMuted,   weight: 4, opacity: 0.8 }).addTo(map);
        if (upcomingLatLngs.length > 1)
            L.polyline(upcomingLatLngs, { color: activePrimary, weight: 5, opacity: 0.9 }).addTo(map);
        if (passedLatLngs.length > 0 && upcomingLatLngs.length > 0)
            L.polyline([passedLatLngs[passedLatLngs.length - 1], upcomingLatLngs[0]], { color: activePrimary, weight: 5, opacity: 0.9 }).addTo(map);

        // Train icon status class (from second map.js)
        let statusClass = 'ontime';
        if (statusStr.includes('LATE')) {
            statusClass = 'late';
        } else if (/\d/.test(statusStr) && !statusStr.includes('TIME') && !statusStr.includes('EARLY')) {
            statusClass = 'late';
        }

        const trainIcon = L.divIcon({
            html: `<div class="pulsing-train-container">
                       <div class="pulsing-train ${statusClass}"><i class="fa-solid fa-train"></i></div>
                   </div>`,
            className: '',
            iconSize: [35, 35],
            iconAnchor: [17.5, 17.5]
        });

        L.marker([liveLat, liveLng], { icon: trainIcon, zIndexOffset: 2000 }).addTo(map)
            .bindPopup(`<div style="font-family:inherit;"><b>Current Train Position</b><br>Direction: ${Math.round(rotation)}°</div>`);

    } else {
        // Fallback solid line
        L.polyline(latlngs, { color: activePrimary, weight: 4 }).addTo(map);
    }
}

// ─── Geo Utils ────────────────────────────────────────────────────────────────
function getDistanceInMeters(startLat, startLng, destLat, destLng) {
    const R    = 6371000;
    const dLat = (destLat - startLat) * Math.PI / 180;
    const dLng = (destLng - startLng) * Math.PI / 180;
    const a    =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(startLat * Math.PI / 180) * Math.cos(destLat * Math.PI / 180) *
        Math.sin(dLng / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function getBearing(startLat, startLng, destLat, destLng) {
    const sLatR = startLat * Math.PI / 180;
    const dLatR = destLat  * Math.PI / 180;
    const dLngR = (destLng - startLng) * Math.PI / 180;
    const y     = Math.sin(dLngR) * Math.cos(dLatR);
    const x     = Math.cos(sLatR) * Math.sin(dLatR) - Math.sin(sLatR) * Math.cos(dLatR) * Math.cos(dLngR);
    return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
}

function escapeHtml(value) {
    return String(value || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}
>>>>>>> old-repo/main
