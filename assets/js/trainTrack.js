document.addEventListener('DOMContentLoaded', () => {
    const API_BASE_URL = "api/traindetails_proxy.php?filename=";
    const LIVE_COORDS_API = "api/gps_proxy.php";
    const SEND_COORDS_API = "api/gps_proxy.php";

    // State
    let trainData = null;
    let refreshInterval = null;
    let popupTimeout = null;
    let watchId = null;
    let isInsideTrain = false;
    let userVerified = false;
    let lastLiveCallTs = 0;
    let lastUserPosition = null;
    let isPageLoadRestoration = false;
    let shouldScrollToTrain = false;

    // Persistent Destination Helpers
    function getStoredDest(trainNo) {
        let dests = JSON.parse(localStorage.getItem('trainDestinations') || '{}');
        let today = new Date().toISOString().split('T')[0];
        let changed = false;
        for (let t in dests) {
            if (dests[t].date !== today) {
                delete dests[t];
                changed = true;
            }
        }
        if (changed) localStorage.setItem('trainDestinations', JSON.stringify(dests));
        return dests[trainNo] || null;
    }

    function setStoredDest(trainNo, destData) {
        let dests = JSON.parse(localStorage.getItem('trainDestinations') || '{}');
        let today = new Date().toISOString().split('T')[0];
        if (destData === null) {
            delete dests[trainNo];
        } else {
            destData.date = today;
            dests[trainNo] = destData;
        }
        localStorage.setItem('trainDestinations', JSON.stringify(dests));
    }

    let selectedDestinationIndex = -1;
    let announcedNextStop = false;
    let announcedReached = false;
    let sourceStation = '';

    let destinationAudioNextStop = new Audio('assets/voice/Next_stop_is_your_.mp3');
    let destinationAudioReached = new Audio('assets/voice/You_have_reached_your_destination.mp3');

    // DOM Elements
    const els = {
        trainNumber: document.getElementById('train-number'),
        trainName: document.getElementById('train-name'),
        startStation: document.getElementById('start-station'),
        endStation: document.getElementById('end-station'),
        delayStatus: document.getElementById('delay-status'),
        lastUpdated: document.getElementById('last-updated-time'),
        stationsList: document.getElementById('stations-list'),
        trainMarker: document.getElementById('train-marker'),
        refreshBtn: document.getElementById('refresh-btn'),
        insideTrainToggle: document.getElementById('inside-train-toggle'),
        messageContainer: document.getElementById('messageContainer'),
        message: document.getElementById('message'),
        todayDate: document.getElementById('today-date'),

        // Popup Elements
        destPopupOverlay: document.getElementById('dest-popup-overlay'),
        destPopupMsg: document.getElementById('dest-popup-msg'),
        destPopupCancel: document.getElementById('dest-popup-cancel'),
        destPopupConfirm: document.getElementById('dest-popup-confirm'),
        destPopupClear: document.getElementById('dest-popup-clear'),

        // Source Station UI Element
        uiSourceStation: document.getElementById('ui-source-station')
    };

    // Helper for background notifications
    async function showBackgroundNotification(title, body) {
        if (Notification.permission === 'granted') {
            new Notification(title, { body: body, icon: 'assets/img/ninja-white.png' });
        }
    }

    // Initialize
    init();

    async function init() {
        const urlParams = new URLSearchParams(window.location.search);
        let urlTrainNo = urlParams.get('trainNumber');
        if (urlTrainNo) {
            localStorage.setItem('trainno', urlTrainNo);
        }

        setupShareFeature();

        let trainNo = localStorage.getItem('trainno');

        // Restore persistent destination state specific to this train for today
        let savedDest = getStoredDest(trainNo);
        if (savedDest) {
            selectedDestinationIndex = savedDest.index;
            announcedNextStop = savedDest.announcedNextStop;
            announcedReached = savedDest.announcedReached;
            sourceStation = savedDest.sourceStation || '';
        } else {
            selectedDestinationIndex = -1;
            announcedNextStop = false;
            announcedReached = false;
            sourceStation = '';
        }

        if (!trainNo) {
            els.message.innerText = "No train number selected";
            els.messageContainer.classList.add('show')

            els.insideTrainToggle.checked = false;
            isInsideTrain = false;

            let data = {
                "action": "saveInsideTrain",
                "inside": false,
                "trainNo": ""
            }
            window.postMessage(data, "*");


            setTimeout(() => {
                els.messageContainer.classList.remove('show');
            }, 3000);
            return;
        }

        // Initial Fetch
        shouldScrollToTrain = true;
        fetchTrainData(trainNo);

<<<<<<< HEAD
        // Setup Polling (every 30 seconds)
        refreshInterval = setInterval(() => {
            fetchTrainData(trainNo);
        }, 30000);
=======
        // Setup Polling (every 10 seconds)
        refreshInterval = setInterval(() => {
            fetchTrainData(trainNo);
        }, 10000);
>>>>>>> old-repo/main

        // Destination Popup State variables
        let pendingDestIndex = -1;

        // Hide overlay helper
        const closeDestPopup = () => {
            els.destPopupOverlay.classList.remove('show');
            pendingDestIndex = -1;
        };

        // Helper to log destination usage remotely
        const logDestinationAction = async (action, stationName, trainNo, srcStation, lat = null, lng = null) => {
            try {
                const payload = {
                    action: action, // "selected" or "cleared"
                    trainNo: trainNo,
                    stationName: stationName,
                    sourceStation: srcStation,
                    lat: lat,
                    lng: lng,
                    deviceId: localStorage.getItem('deviceId') || 'web_user', // Fallback if no device ID
                    Date: new Date().toISOString().split('T')[0],
                    Time: new Date().toTimeString().split(' ')[0]
                };

                await fetch('userDestinationLogs/logDestination.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
            } catch (err) {
                console.error("Destination Logging Failed:", err);
            }
        };

        // Add Event delegation for Destination Image Icon Clicks
        els.stationsList.addEventListener('click', (e) => {
            if (e.target.closest('.dest-icon-btn')) {
                const btn = e.target.closest('.dest-icon-btn');
                const stnIndex = parseInt(btn.getAttribute('data-index'), 10);

                // Determine current lastStnIndex with normalization
                let currentLastStnIndex = -1;
                if (trainData && trainData.details && trainData.details.laststn && trainData.routes) {
                    let lastStnName = trainData.details.laststn;
                    if (lastStnName === "-") lastStnName = "";
                    if (lastStnName) {
                        currentLastStnIndex = trainData.routes.findIndex(r => r.nth.toUpperCase() === lastStnName.toUpperCase());
                    }
                }

                // Disallow selecting a station that the train is already AT or has passed
                if (currentLastStnIndex >= stnIndex) {
                    alert("This station has already passed or you are currently there. Please select a future destination.");
                    return;
                }

                // Open popup logic
                pendingDestIndex = stnIndex;
                const stationName = trainData.routes[stnIndex].nth;
<<<<<<< HEAD
                
=======

>>>>>>> old-repo/main
                // Escape station name to prevent XSS
                const escapeHtml = (text) => {
                    const div = document.createElement('div');
                    div.textContent = text;
                    return div.innerHTML;
                };
                const safeStationName = escapeHtml(stationName);

                if (selectedDestinationIndex === stnIndex) {
                    // It's already the destination, ask to keep or clear
                    els.destPopupMsg.innerHTML = `<b>${safeStationName}</b> is currently your destination.`;
                    els.destPopupConfirm.style.display = 'none';
                    els.destPopupClear.style.display = 'block';
                } else {
                    // It's a new destination, ask to confirm
                    els.destPopupMsg.innerHTML = `Choose <b>${safeStationName}</b> as your destination?`;
                    els.destPopupConfirm.style.display = 'block';
                    els.destPopupClear.style.display = 'none';
                }

                els.destPopupOverlay.classList.add('show');
            }
        });

        // Popup Actions - Confirm
        els.destPopupConfirm.addEventListener('click', () => {
            // Request Notification Permission
            if ("Notification" in window && Notification.permission !== "granted" && Notification.permission !== "denied") {
                Notification.requestPermission();
            }

            if (pendingDestIndex >= 0) {
                const stnIndex = pendingDestIndex;

                let currentLastStnIndex = -1;
                if (trainData && trainData.details && trainData.details.laststn && trainData.routes) {
                    let lastStnName = trainData.details.laststn;
                    if (lastStnName === "-") lastStnName = "";
                    if (lastStnName) {
                        currentLastStnIndex = trainData.routes.findIndex(r => r.nth.toUpperCase() === lastStnName.toUpperCase());
                    }
                }

                // Fallback: If train hasn't started, assume source is the first station
                if (currentLastStnIndex === -1) currentLastStnIndex = 0;

                selectedDestinationIndex = stnIndex;
                announcedNextStop = currentLastStnIndex >= (stnIndex - 1);
                announcedReached = false;
<<<<<<< HEAD
                
=======

>>>>>>> old-repo/main
                sourceStation = 'Unknown';
                if (trainData && trainData.routes && trainData.routes[currentLastStnIndex]) {
                    sourceStation = trainData.routes[currentLastStnIndex].nth;
                }

                setStoredDest(trainNo, {
                    index: selectedDestinationIndex,
                    announcedNextStop: announcedNextStop,
                    announcedReached: announcedReached,
                    sourceStation: sourceStation
                });

                const stationName = trainData.routes[stnIndex].nth;

                let lat = null, lng = null;
                if (isInsideTrain && lastUserPosition) {
                    lat = lastUserPosition.lat;
                    lng = lastUserPosition.lng;
                }

                logDestinationAction('selected', stationName, trainNo, sourceStation, lat, lng);

                if (trainData) renderApp(trainData, false);

                let destStn = trainData.routes[stnIndex].StnCode;
                let data = {
                    "action": "saveInsideTrain",
                    "inside": true,
                    "trainNo": trainNo,
                    "destCode": destStn
                };
                window.postMessage(data, "*");
                closeDestPopup();
            }
        });

        // Popup Actions - Clear
        els.destPopupClear.addEventListener('click', () => {
            let clearedStationName = 'Unknown';
            if (selectedDestinationIndex >= 0 && trainData && trainData.routes && trainData.routes[selectedDestinationIndex]) {
                clearedStationName = trainData.routes[selectedDestinationIndex].nth;
            }

            selectedDestinationIndex = -1;
            announcedNextStop = false;
            announcedReached = false;
            setStoredDest(trainNo, null);

            let lat = null, lng = null;
            if (isInsideTrain && lastUserPosition) {
                lat = lastUserPosition.lat;
                lng = lastUserPosition.lng;
            }

            logDestinationAction('cleared', clearedStationName, trainNo, sourceStation, lat, lng);
            sourceStation = '';
            localStorage.removeItem('sourceStation');

            closeDestPopup();
            if (trainData) renderApp(trainData, false);

            let data = {
                "action": "saveInsideTrain",
                "inside": false,
                "trainNo": ""
            };
            window.postMessage(data, "*");
        });

        // Popup Actions - Cancel
        els.destPopupCancel.addEventListener('click', closeDestPopup);

        // Hide popup if clicked out
        els.destPopupOverlay.addEventListener('click', (e) => {
            if (e.target === els.destPopupOverlay) {
                closeDestPopup();
            }
        });

        // Event Listeners
        els.refreshBtn.addEventListener('click', () => {
            els.refreshBtn.classList.add('spinning');
            shouldScrollToTrain = true;
            fetchTrainData(trainNo);
        });

        // Compact Panel Toggle Logic
        const gpsBtn = document.getElementById('gps-btn');
        const gpsPanel = document.getElementById('gps-panel');
        const closePanel = document.getElementById('close-panel');

        function togglePanel(show) {
            if (show) {
                gpsPanel.classList.add('open');
                // Optional: Hide FAB when panel is open if desired, but user asked to "replace/cover"
                // The z-index handles covering, but we can also fade it out
<<<<<<< HEAD
                gpsBtn.style.opacity = '0';
                gpsBtn.style.pointerEvents = 'none';
=======
                gpsBtn.style.opacity = '1';
                gpsBtn.style.pointerEvents = 'auto';
>>>>>>> old-repo/main
            } else {
                gpsPanel.classList.remove('open');
                gpsBtn.style.opacity = '1';
                gpsBtn.style.pointerEvents = 'auto';
            }
        }

        gpsBtn.addEventListener('click', () => togglePanel(true));
        closePanel.addEventListener('click', () => togglePanel(false));

        els.insideTrainToggle.addEventListener('change', (e) => {
            const checked = e.target.checked;
            let trainNo = localStorage.getItem('trainno');
            const isSilent = isPageLoadRestoration;
            isPageLoadRestoration = false; // Reset immediately

            if (checked) {
                // Helper: Handle Denial or Errors
                const handleDenial = (err) => {
                    const code = (err && typeof err === 'object') ? err.code : 0;
                    const msg = (err && typeof err === 'object') ? err.message : (err || "Unknown error");
<<<<<<< HEAD
                    
                    console.warn(`Geolocation Error [${code}]: ${msg}`);
                    
=======

                    console.warn(`Geolocation Error [${code}]: ${msg}`);

>>>>>>> old-repo/main
                    if (!isSilent) {
                        if (code === 1) { // PERMISSION_DENIED
                            alert("Location access is required. Please enable it in App Settings.");
                        } else if (code === 3) { // TIMEOUT
                            alert("GPS Signal is taking too long. Please move near a window or ensure GPS is ON.");
                        } else {
                            alert("Could not get location. Please ensure GPS is enabled and you have a clear sky view.");
                        }
                    }
<<<<<<< HEAD
                    
=======

>>>>>>> old-repo/main
                    e.target.checked = false;
                    isInsideTrain = false;
                    let data = {
                        "action": "saveInsideTrain",
                        "inside": false,
                        "trainNo": ""
                    }
                    window.postMessage(data, "*");
                    localStorage.removeItem('InsideTrain');
                };

                // Helper: Run Standard Geolocation
                const runGeolocation = () => {
                    if (!navigator.geolocation) {
                        alert("Geolocation is not supported by your device.");
                        e.target.checked = false;
                        return;
                    }
                    navigator.geolocation.getCurrentPosition(
                        (pos) => {
                            isInsideTrain = true;
                            localStorage.setItem('InsideTrain', trainNo);
                            startTracking(trainNo, isSilent);
                        },
                        (err) => {
                            handleDenial(err);
                        },
                        { enableHighAccuracy: true, timeout: 30000, maximumAge: 0 }
                    );
                };

                // Cordova Permission Handling (Android 6+)
                if (window.cordova && window.cordova.plugins && window.cordova.plugins.permissions) {
                    const permissions = window.cordova.plugins.permissions;
                    const perm = permissions.ACCESS_FINE_LOCATION;

                    permissions.checkPermission(perm, (status) => {
                        if (status.hasPermission) {
                            runGeolocation();
                        } else {
                            // Request Permission
                            permissions.requestPermission(perm, (status) => {
                                if (status.hasPermission) {
                                    runGeolocation();
                                } else {
                                    handleDenial({ code: 1, message: "Permission denied by user." });
                                }
                            }, (err) => {
                                handleDenial({ code: 0, message: "Permission request error." });
                            });
                        }
                    }, () => {
                        // If check fails, try standard
                        runGeolocation();
                    });
                } else {
                    // Standard Web
                    runGeolocation();
                }

            } else {
                isInsideTrain = false;
                localStorage.removeItem('InsideTrain');
                let data = {
                    "action": "saveInsideTrain",
                    "inside": false,
                    "trainNo": ""
                }
                window.postMessage(data, "*");
                stopTracking();
            }
        });

        // Restore "Inside Train" state if persisted
        const savedTrain = localStorage.getItem('InsideTrain');
        if (savedTrain && savedTrain === localStorage.getItem('trainno')) {
            // Trigger the change event to run permission/tracking flow
            isPageLoadRestoration = true;
            els.insideTrainToggle.checked = true;
            els.insideTrainToggle.dispatchEvent(new Event('change'));
        }
    }

    function startTracking(trainNo, isSilent = false) {
        if (!navigator.geolocation) {
            els.message.innerText = "Geolocation is not supported by your browser.";
            els.insideTrainToggle.checked = false;
            els.messageContainer.classList.add('show');
            isInsideTrain = false;
            let data = {
                "action": "saveInsideTrain",
                "inside": false,
                "trainNo": ""
            };
            window.postMessage(data, "*");
            setTimeout(() => {
                els.messageContainer.classList.remove('show');
            }, 3000);
            return;
        }

        // Generate/Retrieve Unique Device ID
        let deviceId = localStorage.getItem('deviceId');
        if (!deviceId) {
            deviceId = 'device_' + Math.random().toString(36).substr(2, 9) + '_' + Date.now();
            localStorage.setItem('deviceId', deviceId);
        }

        // We need trainData to verify location. If not loaded yet, wait or fail.
        if (!trainData || !trainData.routes || !trainData.details) {
            els.message.innerText = "Train data not loaded yet. Please wait.";
            els.messageContainer.classList.add('show')
            els.insideTrainToggle.checked = false;
            isInsideTrain = false;
            let data = {
                "action": "saveInsideTrain",
                "inside": false,
                "trainNo": ""
            };
            window.postMessage(data, "*");
            setTimeout(() => {
                els.messageContainer.classList.remove('show');
            }, 3000);
            return;
        }

        // Immediate check before continuous watching
        navigator.geolocation.getCurrentPosition((pos) => {
            const verified = verifyUserLocation(pos.coords, trainData);

            if (!verified) {
                els.insideTrainToggle.checked = false;
                isInsideTrain = false;
                localStorage.removeItem('InsideTrain'); // Removal as requested
                let data = {
                    "action": "saveInsideTrain",
                    "inside": false,
                    "trainNo": ""
                };
                window.postMessage(data, "*");
                return; // Do not start watch
            }

            // If verified, start watching
            userVerified = true;
            let verifiedData = {
                "action": "saveInsideTrain",
                "inside": true,
                "trainNo": trainNo
            };
            window.postMessage(verifiedData, "*");

            watchId = navigator.geolocation.watchPosition((pos) => {
                const { latitude, longitude, speed, accuracy, heading } = pos.coords;
                lastUserPosition = { lat: latitude, lng: longitude };

                // Apply changes locally immediately
                if (trainData) {
                    updateDataWithLiveCoords(lastUserPosition, trainData);
                    recalculateFutureTimes(lastUserPosition, trainData);
                    renderApp(trainData);
                }

                const payload = {
                    deviceId,
                    trainNo,
                    coords: { lat: latitude, lng: longitude },
                    speed: speed ? Math.round(speed * 3.6) : 0,
                    accuracy: accuracy,
                    heading: heading,
                    startDate: new Date().toISOString().split('T')[0],
                    timestamp: new Date().toISOString()
                };

                fetch(SEND_COORDS_API, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                })
                    .then(response => response.json())
                    .then(res => {
                        // GPS data sent
                    })
                    .catch(error => {
                        console.error("GPS Send Error:", error);
                    });


            }, (err) => {
                console.error("Geolocation error:", err);
            }, {
                enableHighAccuracy: true,
                maximumAge: 0
            });

        }, (err) => {
            let msg = "Unable to retrieve your location.";
            if (err.code === 1) { // PERMISSION_DENIED
                msg = "Please allow location access to use this feature.";
            } else if (err.code === 2) { // POSITION_UNAVAILABLE
                msg = "Location unavailable. Please check your GPS.";
            } else if (err.code === 3) { // TIMEOUT
                msg = "Location request timed out.";
            }

            els.message.innerText = msg;
            els.messageContainer.classList.add('show')
            els.insideTrainToggle.checked = false;
            isInsideTrain = false;
            let data = {
                "action": "saveInsideTrain",
                "inside": false,
                "trainNo": ""
            };
            window.postMessage(data, "*");
            setTimeout(() => {
                els.messageContainer.classList.remove('show');
            }, 3000);
        }, {
            enableHighAccuracy: true
        });
    }

    function stopTracking() {
        if (watchId !== null) {
            navigator.geolocation.clearWatch(watchId);
            watchId = null;
        }
        userVerified = false;
        lastUserPosition = null;
    }

    function verifyUserLocation(coords, data) {
        const { latitude, longitude, heading, speed } = coords;
        const routes = data.routes;
        const details = data.details;
        const lastStnName = details.laststn || "";
        const lastStnIndex = routes.findIndex(r => r.nth.toUpperCase() === lastStnName.toUpperCase());

        // Relaxed Verification for users already in transit
        // 1. Check proximity to the train's last reported live location
        if (details.livelat && details.livelng) {
            const distToTrain = getDistanceFromLatLonInKm(latitude, longitude, parseFloat(details.livelat), parseFloat(details.livelng));
            if (distToTrain <= 15) return true; // Within 15km of current train position is safe
        }

        // 2. Check Proximity to any station on the route
        for (const route of routes) {
            const dist = getDistanceFromLatLonInKm(latitude, longitude, parseFloat(route.stnlatitude), parseFloat(route.stnlongitude));
            if (dist <= 10) { // Within 10km of any station
                return true;
            }
        }

        // 3. Fallback: Check Direction if moving
        if (speed > 1.4 && lastStnIndex >= 0 && lastStnIndex < routes.length - 1) {
            const nextStn = routes[lastStnIndex + 1];
            const trainBearing = getBearing(latitude, longitude, parseFloat(nextStn.stnlatitude), parseFloat(nextStn.stnlongitude));
            if (heading !== null && !isNaN(heading)) {
                const diff = Math.abs(trainBearing - heading);
                const angleDiff = diff > 180 ? 360 - diff : diff;
                if (angleDiff <= 60) return true;
            }
        }

        return false;
    }

    function getBearing(startLat, startLng, destLat, destLng) {
        startLat = deg2rad(startLat);
        startLng = deg2rad(startLng);
        destLat = deg2rad(destLat);
        destLng = deg2rad(destLng);

        const y = Math.sin(destLng - startLng) * Math.cos(destLat);
        const x = Math.cos(startLat) * Math.sin(destLat) -
            Math.sin(startLat) * Math.cos(destLat) * Math.cos(destLng - startLng);
        const brng = Math.atan2(y, x);
        return (rad2deg(brng) + 360) % 360;
    }

    function getDistanceFromLatLonInKm(lat1, lon1, lat2, lon2) {
        var R = 6371; // Radius of the earth in km
        var dLat = deg2rad(lat2 - lat1);
        var dLon = deg2rad(lon2 - lon1);
        var a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
        var c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        var d = R * c; // Distance in km
        return d;
    }

    function deg2rad(deg) {
        return deg * (Math.PI / 180);
    }

    async function fetchLiveCoords(trainNo) {
        if (!trainNo) return null;
        try {
            const now = Date.now();
            lastLiveCallTs = now;

            // Format date as YYYY-MM-DD (Today)
            let d = new Date();
            let date = d.getFullYear() + "-" +
                String(d.getMonth() + 1).padStart(2, "0") + "-" +
                String(d.getDate()).padStart(2, "0");

            const url = `${LIVE_COORDS_API}?trainNo=${encodeURIComponent(trainNo)}&date=${encodeURIComponent(date)}`;

            const r = await fetch(url, { method: 'GET' });
            if (!r.ok) throw new Error(`Live API responded ${r.status}`);
            const parsed = await r.json();

            if (parsed && (parsed.status === "success" || parsed.success === true) && parsed.data && parsed.data.lat && parsed.data.lng) {
                return { lat: parseFloat(parsed.data.lat), lng: parseFloat(parsed.data.lng), raw: parsed };
            }
            if (parsed && parsed.lat && parsed.lng) return { lat: parseFloat(parsed.lat), lng: parseFloat(parsed.lng), raw: parsed };
        } catch (e) {
            console.warn("fetchLiveCoords error", e);
        }
        return null;
    }

    async function fetchActualStationTimes(data) {
        if (!data || !data.details || !data.details.deviceId) return null;

        const d = new Date();
        const year = d.getFullYear();
        const months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
        const monthShort = months[d.getMonth()];
        const dd = String(d.getDate()).padStart(2, '0');
        const mm = String(d.getMonth() + 1).padStart(2, '0');
        const yyyy = d.getFullYear();
        const dateStr = `${dd}-${mm}-${yyyy}`;

        const trainNo = data.details.trainnumber;
        const deviceId = data.details.deviceId;

        // Use the official external API URL
        const LOG_REPORTS_API = "api/logreports_proxy.php";
        const filePath = `logs/${deviceId}/${year}/${monthShort}/${dateStr}/${trainNo}.csv`;
        const url = `${LOG_REPORTS_API}?file=${encodeURIComponent(filePath)}`;

        try {
            const response = await fetch(url);
            if (response.ok) {
                const logs = await response.json();

                // New API format: { success, count, data: { "STNCODE": { Dep_Time, Arr_Time, ... } } }
                if (logs && logs.success && logs.data && typeof logs.data === 'object') {
                    const logMap = {};
                    Object.entries(logs.data).forEach(([code, entry]) => {
                        // Keys are already uppercase station codes (e.g. "MED", "GWV")
                        logMap[code.toUpperCase()] = entry;
                    });
                    return logMap;
                }

                // Legacy array format: [{ "Last Station Code": "MED", Dep_Time, Arr_Time }, ...]
                if (Array.isArray(logs)) {
                    const logMap = {};
                    logs.forEach(log => {
                        const code = log["Last Station Code"];
                        if (code) logMap[code.toUpperCase()] = log;
                    });
                    return logMap;
                }
            }
        } catch (e) {
            console.warn("Failed to fetch log reports", e);
        }
        return null;
    }

    async function fetchTrainData(trainNo) {
        const startTs = Date.now();
        const currentShouldScroll = shouldScrollToTrain;
        shouldScrollToTrain = false; // Reset for next poll
        const isFirstLoad = !trainData;
        if (isFirstLoad && typeof showLoader === 'function') {
            showLoader();
        }
        try {
            const url = `${API_BASE_URL}${trainNo}.txt`;
            const response = await fetch(url);
            if (!response.ok) throw new Error("Network response was not ok");

            const data = await response.json();

            let cleanData = data;
            if (data[trainNo]) {
                cleanData = data[trainNo];
            }

            // Preserve existing actuals to avoid flicker on reload
            if (trainData && trainData._actuals) {
                cleanData._actuals = trainData._actuals;
            }

            // --- STEP 1: INITIAL RENDER (FASTER LOAD) ---
            trainData = cleanData;
            recalculateFutureTimes(null, trainData);
            renderApp(trainData, currentShouldScroll);

            // --- STEP 2: ENRICH DATA IN PARALLEL ---
            const [actuals, liveCoords] = await Promise.all([
                fetchActualStationTimes(cleanData),
                (async () => {
                    const lastUpdateDate = new Date(cleanData.details.lastupdate);
                    const now = new Date();
                    const diffMs = now - lastUpdateDate;
                    if (diffMs >= 120000 && !isInsideTrain) {
                        return await fetchLiveCoords(trainNo);
                    }
                    return null;
                })()
            ]);

            cleanData._actuals = actuals;

            // --- STEP 3: FINAL RENDER WITH FULL DATA ---
            if (isInsideTrain && lastUserPosition) {
                updateDataWithLiveCoords(lastUserPosition, cleanData);
                recalculateFutureTimes(lastUserPosition, cleanData);
            } else if (liveCoords) {
                updateDataWithLiveCoords(liveCoords, cleanData);
                recalculateFutureTimes(liveCoords, cleanData);
            } else {
                const pos = { lat: parseFloat(cleanData.details.livelat), lng: parseFloat(cleanData.details.livelng) };
                if (pos.lat && pos.lng) recalculateFutureTimes(pos, cleanData);
            }

            renderApp(cleanData, currentShouldScroll, true); // Update with actuals/live coords (Force render)

        } catch (error) {
            console.error("Fetch error:", error);
            els.delayStatus.textContent = "Connection Error";
            els.delayStatus.style.color = "grey";
            if (trainData) renderApp(trainData, currentShouldScroll);
        } finally {
            if (isFirstLoad && typeof hideLoader === 'function') {
                hideLoader();
            }
            if (els.refreshBtn.classList.contains('spinning')) {
                els.refreshBtn.classList.remove('spinning');
            }
        }
    }

    function recalculateFutureTimes(userPos, data) {
        const routes = data.routes;
        const details = data.details;
        const AVG_SPEED_KMPH = 40;

        const fmt = (d) => {
            if (!d || isNaN(d.getTime())) return "--";
            const h = String(d.getHours()).padStart(2, '0');
            const m = String(d.getMinutes()).padStart(2, '0');
            return `${h}:${m}`;
        };

        const getHaltMins = (at, dt) => {
            const arr = parseTimeStr(at);
            const dep = parseTimeStr(dt);
            if (arr === null || dep === null) return 2; // Default 2 min halt if data missing
            let diff = dep - arr;
            if (diff < 0) diff += 1440; // Handle midnight crossing
            return Math.max(diff, 1); // Minimum 1 min halt
        };

        // Helper: Propagate time based on Schedule + Delay
        const propagateWithSchedule = (prev, curr, timeObj) => {
            // 1. Calculate Travel Time
            const pDep = parseTimeStr(prev.DT);
            const cArr = parseTimeStr(curr.AT);
            let travelMins = 10; // Default

            if (pDep !== null && cArr !== null) {
                travelMins = cArr - pDep;
                if (travelMins < 0) travelMins += 1440; // Midnight cross
            } else {
                // Fallback to physics if schedule matches are broken
                const lat1 = parseFloat(prev.stnlatitude || prev.lat || 0);
                const lon1 = parseFloat(prev.stnlongitude || prev.lng || 0);
                const lat2 = parseFloat(curr.stnlatitude || curr.lat || 0);
                const lon2 = parseFloat(curr.stnlongitude || curr.lng || 0);
                if (lat1 && lon1 && lat2 && lon2) {
                    const dist = getDistanceFromLatLonInKm(lat1, lon1, lat2, lon2);
                    travelMins = (dist / AVG_SPEED_KMPH) * 60;
                }
            }
            if (isNaN(travelMins) || travelMins > 180) travelMins = 10; // Safety cap

            // 2. Add Travel Time
            timeObj.setMinutes(timeObj.getMinutes() + travelMins);
            curr.EAT = fmt(timeObj);

            // 3. Add Halt Time (Preserve Delay)
            const halt = getHaltMins(curr.AT, curr.DT);
            timeObj.setMinutes(timeObj.getMinutes() + halt);

            // 4. Ensure we don't depart BEFORE schedule (Catch-up Check)
            const schedDepMins = parseTimeStr(curr.DT);
            const predDepMins = timeObj.getHours() * 60 + timeObj.getMinutes();
            if (schedDepMins !== null && predDepMins < schedDepMins) {
                timeObj.setMinutes(timeObj.getMinutes() + (schedDepMins - predDepMins));
            }

            curr.EDT = fmt(timeObj);
            curr.isEstimated = true;
        };

        // 1. Identify where we are
        let lastStnName = details.laststn || "";
        if (lastStnName === "-") lastStnName = ""; // Normalize placeholder

        // Find index from Static JSON
        let lastStnIndex = routes.findIndex(r => r.nth.toUpperCase() === lastStnName.toUpperCase());

        // IMPROVEMENT: Check Official Logs to see if we've reached a further station
        let maxOfficialIdx = -1;
        if (data._actuals) {
            routes.forEach((r, idx) => {
                if (data._actuals[r.StnCode.toUpperCase()]) {
                    maxOfficialIdx = idx;
                }
            });
        }

        // Use the furthest known station index
        if (maxOfficialIdx > lastStnIndex) {
            lastStnIndex = maxOfficialIdx;
        }

        // CONDITION: Train has already finished journey or will start in future days
        const trainStatus = (details.status || "").toUpperCase();
        const firstStnStatus = (routes[0] && routes[0].status ? routes[0].status : "").toUpperCase();
        const lastStn = routes[routes.length - 1];
        const isFinishedTime = lastStn && isTimeExceeded(lastStn.AT);
        const isWillStartTomorrow = trainStatus.includes("WILL START TOMORROW") || firstStnStatus.includes("WILL START TOMORROW");

        // Check if logs are available for all stations (including last station)
        let allStationsHaveLogs = false;
        if (data._actuals && routes.length > 0) {
            allStationsHaveLogs = routes.every(r => data._actuals[r.StnCode.toUpperCase()]);
        }

        // Fix: If status is explicitly "STARTED" or similar, do NOT force Ready To Start
        const isStarted = trainStatus.includes("STARTED") || trainStatus.includes("RUNNING") || allStationsHaveLogs;
        const isReadyToStart = !isStarted && !allStationsHaveLogs && (trainStatus.includes("READY TO START") || firstStnStatus.includes("READY TO START") || (lastStnName === "" && maxOfficialIdx === -1));

        // Refine finish logic: Only fallback to scheduled times if the train has ACTUALLY completed its route, 
        // or never started and time has expired. This prevents resetting predictions for late trains still in transit.
        const isActuallyFinished = allStationsHaveLogs || (isFinishedTime && (lastStnIndex === routes.length - 1 || (!isStarted && lastStnIndex <= 0 && maxOfficialIdx === -1)));

        if (isWillStartTomorrow || isActuallyFinished) {
            routes.forEach(r => {
                r.EAT = r.AT;
                r.EDT = r.DT;
                r.isEstimated = true;
            });
            return;
        }

        // Fallback for Ready to Start 
        if (isReadyToStart && lastStnIndex === -1 && routes.length > 0) {
            lastStnIndex = 0;
        }

        if (lastStnIndex === -1) {
            console.warn("Could not find current station index for", lastStnName || "empty");
            routes.forEach(r => {
                r.EAT = r.AT; r.EDT = r.DT; r.isEstimated = true;
            });
            return;
        }

        // --- STEP 1: FILL OFFICIAL DATA ---
        // For every station that has an official log, use it. This covers "all old stations".
        for (let i = 0; i <= lastStnIndex; i++) {
            const actualEntry = (data._actuals && data._actuals[routes[i].StnCode.toUpperCase()]) ? data._actuals[routes[i].StnCode.toUpperCase()] : null;
            if (actualEntry) {
                routes[i].EAT = actualEntry.Arr_Time || routes[i].AT;
                routes[i].EDT = actualEntry.Dep_Time || routes[i].DT;
            } else {
                routes[i].EAT = routes[i].AT;
                routes[i].EDT = routes[i].DT;
            }
            routes[i].isEstimated = true;
        }

        // --- STEP 2: SETUP STARTING POINT FOR CALCULATIONS ---
        let currentTimeObj = new Date(); // Default starts from NOW

        // If we have no GPS, but we have official data for the current/last station, 
        // use its departure time as the base to project the next station.
        if (!userPos && lastStnIndex >= 0) {
            const baseStn = routes[lastStnIndex];
            const baseDepTime = parseTimeStr(baseStn.EDT);
            if (baseDepTime !== null) {
                currentTimeObj.setHours(Math.floor(baseDepTime / 60), baseDepTime % 60, 0, 0);

                // Safety: If the official time is from the past, we should still use it 
                // but propagate from NOW if the train is currently moving and GPS is unavailable.
                // However, the user wants "calculated data for that station" based on official data.
            }
        }

        // Use GPS position if available
        let effectivePos = userPos;

        // Fallback: If no GPS, but we have official logs or it's a "Ready to Start" situation,
        // use the last known station's location to project future times.
        if (!effectivePos && lastStnIndex >= 0 && routes[lastStnIndex]) {
            effectivePos = {
                lat: parseFloat(routes[lastStnIndex].stnlatitude),
                lng: parseFloat(routes[lastStnIndex].stnlongitude)
            };
        }
        if (!effectivePos) {
            // TIME-BASED PROJECTION (No GPS)
            // Project future times based on the last verified station's departure.
            // This propagates delays instead of resetting to scheduled times.

            let anchorTime = null;

            // Try to get anchor from last verified station
            if (lastStnIndex >= 0 && routes[lastStnIndex].EDT) {
                const t = parseTimeStr(routes[lastStnIndex].EDT);
                if (t !== null) {
                    anchorTime = new Date();
                    anchorTime.setHours(Math.floor(t / 60), t % 60, 0, 0);
                }
            }

            // If no anchor (e.g. train hasn't started or no logs), default to Schedule or Now?
            // User wants "Ideal Time" if no other info.
            if (!anchorTime) {
                // Just use scheduled times for everything remaining
                for (let i = Math.max(0, lastStnIndex + 1); i < routes.length; i++) {
                    if (routes[i].EAT && routes[i].EDT && routes[i].EAT !== "--") continue;
                    routes[i].EAT = routes[i].AT;
                    routes[i].EDT = routes[i].DT;
                    routes[i].isEstimated = true;
                }
                return;
            }

            // Project forward
            let currentProjTime = new Date(anchorTime); // Clone to avoid reference issues

            for (let i = lastStnIndex + 1; i < routes.length; i++) {
                propagateWithSchedule(routes[i - 1], routes[i], currentProjTime);
            }
            return;
        }

        currentTimeObj = new Date(); // Prediction starts from NOW
        userPos = effectivePos; // Normalize for rest of function

        const allCalculated = [];
        const allDefaults = [];
        let nextStartIdx = 0;

        // Check if we are actually AT the last/current station (within 2km now)
        const currentStn = routes[lastStnIndex];
        const distToCurrent = getDistanceFromLatLonInKm(
            userPos.lat, userPos.lng,
            parseFloat(currentStn.stnlatitude), parseFloat(currentStn.stnlongitude)
        );

        if (distToCurrent < 0.9) { // INCREASED FROM 0.6 to 2.0 km
            // CASE A: Train is AT the station
            currentStn.EAT = fmt(currentTimeObj);

            const nowMins = currentTimeObj.getHours() * 60 + currentTimeObj.getMinutes();
            const schedDepMins = parseTimeStr(currentStn.DT);

            // If we are already past scheduled departure, use CURRENT TIME as departure
            if (schedDepMins !== null && nowMins > schedDepMins) {
                // Keep currentTimeObj as is (Now)
            } else {
                // Otherwise respect the scheduled halt duration
                const halt = getHaltMins(currentStn.AT, currentStn.DT);
                currentTimeObj.setMinutes(currentTimeObj.getMinutes() + halt);

                // But don't depart before the scheduled time
                const predDepMins = currentTimeObj.getHours() * 60 + currentTimeObj.getMinutes();
                if (schedDepMins !== null && predDepMins < schedDepMins) {
                    currentTimeObj.setMinutes(currentTimeObj.getMinutes() + (schedDepMins - predDepMins));
                }
            }

            currentStn.EDT = fmt(currentTimeObj);
            currentStn.isEstimated = true;

            nextStartIdx = lastStnIndex + 1;
        } else {
            // CASE B: Train is IN TRANSIT between stations
            nextStartIdx = lastStnIndex + 1;
            if (nextStartIdx >= routes.length) return;

            const next = routes[nextStartIdx];
            const lat = parseFloat(next.stnlatitude || next.lat || 0);
            const lng = parseFloat(next.stnlongitude || next.lng || 0);

            let travelMins = 2; // Default
            if (lat && lng) {
                const dist = getDistanceFromLatLonInKm(userPos.lat, userPos.lng, lat, lng);
                travelMins = (dist / AVG_SPEED_KMPH) * 60;
                if (isNaN(travelMins) || travelMins > 60) travelMins = 5;
            }

            currentTimeObj.setMinutes(currentTimeObj.getMinutes() + travelMins);
            next.EAT = fmt(currentTimeObj);

            const arrMins = currentTimeObj.getHours() * 60 + currentTimeObj.getMinutes();
            const schedDepMins = parseTimeStr(next.DT);

            // If arrived after scheduled departure, depart immediately (0 stop time)
            if (schedDepMins !== null && arrMins > schedDepMins) {
                // Keep as is
            } else {
                const halt = getHaltMins(next.AT, next.DT);
                currentTimeObj.setMinutes(currentTimeObj.getMinutes() + halt);

                // Ensure no early departure
                const predDepMins = currentTimeObj.getHours() * 60 + currentTimeObj.getMinutes();
                if (schedDepMins !== null && predDepMins < schedDepMins) {
                    currentTimeObj.setMinutes(currentTimeObj.getMinutes() + (schedDepMins - predDepMins));
                }
            }
            next.EDT = fmt(currentTimeObj);
            next.isEstimated = true;

            nextStartIdx++;
        }

        // 2. Propagate to remaining stations
        for (let i = nextStartIdx; i < routes.length; i++) {
            propagateWithSchedule(routes[i - 1], routes[i], currentTimeObj);
        }

        // 3. Final Safety Pass: Ensure NO station has empty EAT/EDT
        routes.forEach(r => {
            if (!r.EAT || r.EAT === "--") r.EAT = r.AT;
            if (!r.EDT || r.EDT === "--") r.EDT = r.DT;
            r.isEstimated = true;
        });
    }

    function parseTimeStr(t) {
        if (!t || typeof t !== 'string' || t === "00:00" || !t.includes(':')) return null;
        const [h, m] = t.split(':').map(Number);
        if (isNaN(h) || isNaN(m)) return null;
        return h * 60 + m;
    }

    function updateDataWithLiveCoords(coords, data) {
        const { lat, lng } = coords;
        const routes = data.routes;

        let bestSegmentIndex = -1;
        let bestDistance = Infinity;
        let bestProgress = 0;

        // Find the closest route segment
        for (let i = 0; i < routes.length - 1; i++) {
            const startStr = routes[i];
            const endStr = routes[i + 1];

            const p1 = { lat: parseFloat(startStr.stnlatitude || startStr.lat || 0), lng: parseFloat(startStr.stnlongitude || startStr.lng || 0) };
            const p2 = { lat: parseFloat(endStr.stnlatitude || endStr.lat || 0), lng: parseFloat(endStr.stnlongitude || endStr.lng || 0) };
            const p = { lat: lat, lng: lng };

            // Get distance from point p to segment p1-p2
            const { distance, t } = distToSegment(p, p1, p2);

            if (distance < bestDistance) {
                bestDistance = distance;
                bestSegmentIndex = i;
                bestProgress = Math.max(0, Math.min(1, t)); // Clamp 0-1
            }
        }

        // If we found a valid segment nearby (e.g. within 20km? or just take best)
        // ideally we check if 'bestDistance' is reasonable (e.g. < 500m or 1km)
        // For now, we assume the live coords are generally valid for the train.
        if (bestSegmentIndex !== -1) {
            // Update Data
            data.details.laststn = routes[bestSegmentIndex].nth;
            data.details.JorneyCompleted = (bestProgress * 100).toFixed(2);
            data.details.livelat = lat;
            data.details.livelng = lng;
            data.details.RTLT = "Live updates"; // Default status

            // Timestamp update (Universal)
            const rawData = coords.raw && coords.raw.data ? coords.raw.data : (coords.raw || null);
            if (rawData && rawData.updated_at) {
                data.details.lastupdate = rawData.updated_at;
            } else {
                data.details.lastupdate = new Date().toISOString();
            }

            // Status / Delay Calculation
            if (rawData && rawData.updated_at) {
                const updatedTimeStr = rawData.updated_at; // "YYYY-MM-DD HH:MM:SS"
                const upDate = new Date(updatedTimeStr);
                if (!isNaN(upDate)) {
                    const upTimeMins = upDate.getHours() * 60 + upDate.getMinutes();
                    const startStn = routes[bestSegmentIndex];
                    const depMins = parseTimeStr(startStn.DT);

                    if (depMins !== null) {
                        let delayMins = upTimeMins - depMins;
                        if (delayMins > 720) delayMins -= 1440;
                        if (delayMins < -720) delayMins += 1440;

                        if (Math.abs(delayMins) <= 2) {
                            data.details.RTLT = "On Time";
                        } else if (delayMins > 0) {
                            data.details.RTLT = `${Math.round(delayMins)} min Late`;
                        } else {
                            data.details.RTLT = `${Math.abs(Math.round(delayMins))} min Early`;
                        }
                    }
                }
            }
        }
    }

    // Helper: Distance from point to line segment
    // Returns distance (approx degrees/units) and t (projection factor 0-1)
    function distToSegment(p, v, w) {
        const l2 = distSq(v, w);
        if (l2 == 0) return { distance: distSq(p, v), t: 0 };
        let t = ((p.lat - v.lat) * (w.lat - v.lat) + (p.lng - v.lng) * (w.lng - v.lng)) / l2;
        t = Math.max(0, Math.min(1, t));
        const projection = {
            lat: v.lat + t * (w.lat - v.lat),
            lng: v.lng + t * (w.lng - v.lng)
        };
        return { distance: Math.sqrt(distSq(p, projection)), t: t };
    }

    function distSq(v, w) {
        return (v.lat - w.lat) * (v.lat - w.lat) + (v.lng - w.lng) * (v.lng - w.lng);
    }

    let lastRenderTs = 0;
    const RENDER_THROTTLE_MS = 1500;

    function renderApp(data, shouldScroll = false, force = false) {
        const nowMs = Date.now();
        // Skip throttle if shouldScroll or force is true
        if (!force && !shouldScroll && (nowMs - lastRenderTs < RENDER_THROTTLE_MS)) return;
        lastRenderTs = nowMs;

        const details = data.details;
        const routes = data.routes;

        // 1. Update Header Info
        els.trainNumber.textContent = details.trainnumber;
        els.trainName.textContent = details.trainname;
        els.startStation.textContent = details.startstn;
        els.endStation.textContent = details.endstn;

        // Source Station UI is intentionally kept hidden as requested by user
        // The data is still sent to the backend tracker logs.

        // Status / Delay
        const delay = details.RTLT || "On Time";
        const statusStr = delay.toUpperCase();
<<<<<<< HEAD
        
=======

>>>>>>> old-repo/main
        // Compute hasStarted
        const firstStn = routes[0];
        const firstStnCode = firstStn ? firstStn.StnCode.toUpperCase() : "";
        const firstStnHadDep = (data._actuals && data._actuals[firstStnCode] && data._actuals[firstStnCode].Dep_Time);
        const lastStnNameVal = (details.laststn && details.laststn !== "-") ? details.laststn : "";
        let tempLastStnIndex = -1;
        for (let i = 0; i < routes.length; i++) {
            if (lastStnNameVal && routes[i].nth.toUpperCase() === lastStnNameVal.toUpperCase()) {
                tempLastStnIndex = i;
            }
        }
        if (data._actuals) {
            routes.forEach((r, idx) => {
                if (data._actuals[r.StnCode.toUpperCase()]) {
                    if (idx > tempLastStnIndex) {
                        tempLastStnIndex = idx;
                    }
                }
            });
        }
        const journeyCompletedVal = parseFloat(details.JorneyCompleted || 0);

        let hasStarted = false;
        if (tempLastStnIndex > 0 || journeyCompletedVal > 0) {
            hasStarted = true;
        } else {
            if (data._actuals) {
                routes.forEach((r, idx) => {
                    if (data._actuals[r.StnCode.toUpperCase()]) {
                        if (idx > 0) {
                            hasStarted = true;
                        } else if (idx === 0 && firstStnHadDep) {
                            hasStarted = true;
                        }
                    }
                });
            }
            if (statusStr.includes("STARTED") || statusStr.includes("RUNNING")) {
                hasStarted = true;
            }
        }

        // Check if logs are available for all stations (including last station)
        let allStationsHaveLogs = false;
        if (data._actuals && routes.length > 0) {
            allStationsHaveLogs = routes.every(r => data._actuals[r.StnCode.toUpperCase()]);
        }
        if (allStationsHaveLogs) {
            hasStarted = true;
        }

        // Compute starting time diff in mins
        let startDiffMins = null;
        if (firstStn && firstStn.DT) {
            const depMins = parseTimeStr(firstStn.DT);
            if (depMins !== null) {
                const now = new Date();
                const currentMins = now.getHours() * 60 + now.getMinutes();
                startDiffMins = depMins - currentMins;
            }
        }

        els.delayStatus.classList.remove('ontime', 'late', 'early', 'future-start');

        if (statusStr.includes("WILL START TOMORROW")) {
            els.delayStatus.textContent = "Will Start Tomorrow";
            els.delayStatus.classList.add('future-start');
        } else if (allStationsHaveLogs) {
            els.delayStatus.textContent = "Arrived";
            els.delayStatus.classList.add('ontime');
        } else if (!hasStarted) {
            if (startDiffMins !== null && startDiffMins > 60) {
                els.delayStatus.textContent = "Not Started yet";
            } else {
                els.delayStatus.textContent = "Ready to Start";
            }
            els.delayStatus.classList.add('future-start');
        } else {
            const isOntime = statusStr.includes("TIME");
            const isEarly = statusStr.includes("EARLY");
            els.delayStatus.textContent = isOntime ? "On Time" : isEarly ? `Early: ${delay}` : `Late: ${delay}`;
            els.delayStatus.classList.add(isOntime ? 'ontime' : isEarly ? 'early' : 'late');
        }

        // Last Updated Time Calculation
        const lastUpdateDate = new Date(details.lastupdate);
        if (els.todayDate && !isNaN(lastUpdateDate.getTime())) {
            els.todayDate.textContent = lastUpdateDate.toLocaleDateString('en-GB', { day: 'numeric', month: 'numeric', year: 'numeric' });
        } else {
            els.todayDate.textContent = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'numeric', year: 'numeric' });
        }

        const nowDate = new Date();
        const diffMs = nowDate - lastUpdateDate;
        const diffMins = Math.floor(diffMs / 60000);
        const diffSecs = Math.floor((diffMs % 60000) / 1000);
        if (diffMins || diffMins === 0) {
            if (Number(diffMins) === 0 && Number(diffSecs) < 30) {
                els.lastUpdated.textContent = "Just Now";
            } else if (diffMins < 60) {
                els.lastUpdated.textContent = `${diffMins}m ${diffSecs}s ago`;
            } else if (diffMins < 1440) {
                const h = Math.floor(diffMins / 60);
                const m = diffMins % 60;
                els.lastUpdated.textContent = `${h}h ${m}m ago`;
            } else {
                const days = Math.floor(diffMins / 1440);
                els.lastUpdated.textContent = `${days} day${days > 1 ? 's' : ''} ago`;
            }
        }

        // 2. Render Stations Timeline
        // Use a DocumentFragment to minimize DOM reflows
<<<<<<< HEAD
        const fragment = document.createDocumentFragment();
        
=======
        // Calculate nextIdx for weather badge placement
        let nextIdxLastStnName = (details.laststn && details.laststn !== '-') ? details.laststn : '';
        let nextIdxLastStnIndex = -1;
        for (let i = 0; i < routes.length; i++) {
            if (nextIdxLastStnName && routes[i].nth.toUpperCase() === nextIdxLastStnName.toUpperCase()) {
                nextIdxLastStnIndex = i;
            }
        }
        if (data._actuals) {
            routes.forEach((r, idx) => {
                if (data._actuals[r.StnCode.toUpperCase()] && idx > nextIdxLastStnIndex) {
                    nextIdxLastStnIndex = idx;
                }
            });
        }
        const nextIdx = Math.min(nextIdxLastStnIndex + 1, routes.length - 1);

        // Use a DocumentFragment to minimize DOM reflows
        const fragment = document.createDocumentFragment();

>>>>>>> old-repo/main
        // Helper function to escape HTML and prevent XSS
        const escapeHtml = (text) => {
            const div = document.createElement('div');
            div.textContent = text;
            return div.innerHTML;
        };
<<<<<<< HEAD
        
=======

>>>>>>> old-repo/main
        let lastStnName = (details.laststn && details.laststn !== "-") ? details.laststn : "";
        let lastStnIndex = -1;

        for (let i = 0; i < routes.length; i++) {
            if (lastStnName && routes[i].nth.toUpperCase() === lastStnName.toUpperCase()) {
                lastStnIndex = i;
            }
        }

        if (data._actuals) {
            routes.forEach((r, idx) => {
                if (data._actuals[r.StnCode.toUpperCase()]) {
                    if (idx > lastStnIndex) {
                        lastStnIndex = idx;
                    }
                }
            });
        }

        routes.forEach((route, index) => {
            const stationEl = document.createElement('div');
            stationEl.className = 'station-item';
            stationEl.id = `stn-${index}`;

            // Format times: Handle 00:00 or empty
            const formatTime = (t) => {
                if (!t || t === "00:00") return "-";
                return t;
            };

            // Merge Actuals vs Predictions
            // Fix: use toUpperCase() to match how _actuals keys are stored
            const actualEntry = (data._actuals && data._actuals[route.StnCode.toUpperCase()]) ? data._actuals[route.StnCode.toUpperCase()] : null;
            let displayEAT = route.EAT;
            let displayEDT = route.EDT;
            let timeType = ""; // "official", "predicted", or "logged"

            if (actualEntry) {
                // Official log from API - highest priority
                displayEAT = actualEntry.Arr_Time;
                displayEDT = actualEntry.Dep_Time;
                timeType = "official";
            } else if (index <= lastStnIndex) {
                // Passed station: preprocessing already filled EAT/EDT with best known actual
                // Always show it so user can see the actual recorded time
                timeType = "logged";
            } else if (route.isEstimated) {
                // Future station with a prediction
                timeType = "predicted";
            }

            // Always show Act row for passed stations and any station with actual/estimated data
            const showCol2 = (timeType !== "");

            // Helper to determine color class
            const getTimeClass = (sch, act) => {
                if (act === "--") return "predicted-missing";
                const schMins = parseTimeStr(sch);
                const actMins = parseTimeStr(act);
                if (schMins === null || actMins === null) return "";

                // If actual time is greater than scheduled time (Late) -> Red
                // Else (On time or Early) -> Green
                return actMins > schMins ? "late-time" : "ontime-time";
            };

            if (index === 0) {
                route.AT = "Start";
                displayEAT = "Start";
            } else if (index === routes.length - 1) {
                route.DT = "End";
                displayEDT = "End";
            }

            const arrClass = getTimeClass(route.AT, displayEAT);
            const depClass = getTimeClass(route.DT, displayEDT);

            const isDestination = selectedDestinationIndex === index;
            const destBtnClass = isDestination ? "dest-icon-btn dest-icon-selected" : "dest-icon-btn dest-icon-default";
            const destImgSrc = isDestination ? "assets/img/selected_destination.png" : "assets/img/destination.png";
            // Only show destination button for future stations
            const showDestBtn = index > lastStnIndex;
            const destBtnHtml = showDestBtn ? `<img src="${destImgSrc}" class="${destBtnClass}" data-index="${index}" alt="Set Destination">` : '';

            const isLast = index === routes.length - 1;
<<<<<<< HEAD
            
=======

>>>>>>> old-repo/main
            // Escape station name to prevent XSS
            const safeStationName = escapeHtml(route.nth);

            stationEl.innerHTML = `
                    <div class="station-dot">${isLast ? '<span class="end-dot-label">END</span>' : ''}</div>
                    <div class="station-content">
                        <div class="stn-header">
<<<<<<< HEAD
                            <div class="stn-name">${index + 1}. ${safeStationName}</div>
=======
                            <div class="stn-name-wrap" style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap; flex: 1;">
                                <div class="stn-name">${index + 1}. ${safeStationName}</div>
                                <div id="weather-badge-${index}" class="weather-badge station-weather-badge" style="display:none; margin: 0; padding: 0; font-size: 11px; background: none; border: none; font-weight: ${index === nextIdx ? 'bold' : 'normal'}; color: ${index === nextIdx ? 'var(--primary-color)' : 'var(--text-muted)'};"></div>
                            </div>
>>>>>>> old-repo/main
                            ${destBtnHtml}
                        </div>
                        <div class="stn-meta">
                            <div class="time-col">
                                <div class="time-row header-row">
                                    <span class="time-header-label">Arr</span>
                                    <span class="time-header-label">Dep</span>
                                </div>
                                <div class="time-row sched-row">
                                    <span class="time-label-prefix">Sch:</span>
                                    <span class="time-value">${formatTime(route.AT)}</span>
                                    <span class="time-value">${formatTime(route.DT)}</span>
                                </div>
                                ${showCol2 ? `
                                <div class="time-row actual-row">
                                    <span class="time-label-prefix actual-prefix">Act:</span>
                                    <span class="time-value actual-time ${arrClass} ${timeType}">${formatTime(displayEAT)}</span>
                                    <span class="time-value actual-time ${depClass} ${timeType}">${formatTime(displayEDT)}</span>
                                </div>
                                ` : ''}
                            </div>
                        </div>
                    </div>
                `;
            fragment.appendChild(stationEl);
        });

        // Batch update the DOM
        els.stationsList.innerHTML = '';
        els.stationsList.appendChild(fragment);

        // Dynamic Track Line Height and Train Position Adjustment
        requestAnimationFrame(() => {
            const trackLine = document.querySelector('.track-line');
            const stationDots = document.querySelectorAll('.station-dot');
            if (trackLine && stationDots.length > 0) {
                const firstDot = stationDots[0];
                const lastDot = stationDots[stationDots.length - 1];

                if (lastDot && firstDot) {
                    const firstDotTop = firstDot.parentElement.offsetTop + firstDot.offsetTop + 7;
                    const lastDotTop = lastDot.parentElement.offsetTop + lastDot.offsetTop + 7;

                    trackLine.style.top = firstDotTop + 'px';
                    trackLine.style.height = (lastDotTop - firstDotTop) + 'px';
                }
            }

            // 4. Update Station Status & Train Position
            updateTrainPosition(data, shouldScroll);
        });

        const directionsContainer = document.getElementById('get-directions-container');
        if (directionsContainer && routes.length > 0) {
            let trainNo = localStorage.getItem('trainno');
            let destIdx = selectedDestinationIndex;
<<<<<<< HEAD
            const mapUrl = `map.html?trainno=${trainNo}${destIdx >= 0 ? `&destidx=${destIdx}` : ''}`;
=======
            const mapUrl = `map.php?trainno=${trainNo}${destIdx >= 0 ? `&destidx=${destIdx}` : ''}`;
>>>>>>> old-repo/main

            directionsContainer.innerHTML = `
                <button class="get-directions-btn" onclick="window.location.href='${mapUrl}'" style="background-color: var(--primary-color, #b81c81); color: white; border: none; padding: 4px 12px; border-radius: 15px; font-size: 10px; font-weight: bold; cursor: pointer; display: inline-flex; align-items: center; gap: 4px;">
                    <i class="fa-solid fa-location-arrow"></i> Get Directions
                </button>
            `;
        }
<<<<<<< HEAD
    }

=======
        updateWeatherBadge(data);
    }

    // ── Weather fetch (Open-Meteo, free, no API key) ──────────────────────────
    async function fetchWeatherForStations(lats, lngs) {
        try {
            const url = `api/weather_proxy.php?lat=${lats.join(',')}&lng=${lngs.join(',')}`;
            const res = await fetch(url);
            if (!res.ok) return null;
            const data = await res.json();
            return Array.isArray(data) ? data : [data];
        } catch (e) {
            console.warn('Weather fetch failed:', e);
            return null;
        }
    }

    // Weather cache to avoid re-fetching on every render
    const weatherCache = {};

    async function updateWeatherBadge(data) {
        const routes = data.routes;
        const details = data.details;

        // Determine which station is currently 'live' (next upcoming station)
        let lastStnName = (details.laststn && details.laststn !== '-') ? details.laststn : '';
        let lastStnIndex = -1;
        for (let i = 0; i < routes.length; i++) {
            if (lastStnName && routes[i].nth.toUpperCase() === lastStnName.toUpperCase()) {
                lastStnIndex = i;
            }
        }
        if (data._actuals) {
            routes.forEach((r, idx) => {
                if (data._actuals[r.StnCode.toUpperCase()] && idx > lastStnIndex) {
                    lastStnIndex = idx;
                }
            });
        }
        const nextIdx = Math.min(lastStnIndex + 1, routes.length - 1);

        // Build list of uncached coordinates
        const latsToFetch = [];
        const lngsToFetch = [];
        const routeKeys = [];

        routes.forEach((targetStn) => {
            const lat = parseFloat(targetStn.stnlatitude || targetStn.lat);
            const lng = parseFloat(targetStn.stnlongitude || targetStn.lng);
            if (!lat || !lng) return;

            const cacheKey = `${lat.toFixed(2)},${lng.toFixed(2)}`;
            if (!weatherCache[cacheKey]) {
                latsToFetch.push(lat.toFixed(2));
                lngsToFetch.push(lng.toFixed(2));
                routeKeys.push(cacheKey);
            }
        });

        // Batch fetch missing data
        if (latsToFetch.length > 0) {
            const weatherArray = await fetchWeatherForStations(latsToFetch, lngsToFetch);
            if (weatherArray) {
                weatherArray.forEach((wInfo, i) => {
                    if (wInfo && wInfo.current) {
                        weatherCache[routeKeys[i]] = wInfo.current;
                    }
                });
            }
        }

        // Render weather badges for all stations
        routes.forEach((targetStn, index) => {
            const lat = parseFloat(targetStn.stnlatitude || targetStn.lat);
            const lng = parseFloat(targetStn.stnlongitude || targetStn.lng);
            if (!lat || !lng) return;

            const cacheKey = `${lat.toFixed(2)},${lng.toFixed(2)}`;
            const weather = weatherCache[cacheKey];
            if (!weather) return;

            function getWeatherIcon(code) {
                if (code === 0) return { icon: 'fa-sun', label: 'Clear' };
                if (code <= 3) return { icon: 'fa-cloud-sun', label: 'Partly Cloudy' };
                if (code <= 48) return { icon: 'fa-cloud', label: 'Cloudy / Foggy' };
                if (code <= 67) return { icon: 'fa-cloud-rain', label: 'Rainy' };
                if (code <= 77) return { icon: 'fa-snowflake', label: 'Snow' };
                if (code <= 82) return { icon: 'fa-cloud-showers-heavy', label: 'Heavy Rain' };
                if (code <= 99) return { icon: 'fa-bolt', label: 'Thunderstorm' };
                return { icon: 'fa-cloud', label: 'Unknown' };
            }

            const temp = Math.round(weather.temperature_2m);
            const wind = Math.round(weather.windspeed_10m);
            const {icon} = getWeatherIcon(weather.weathercode);

            const badge = document.getElementById(`weather-badge-${index}`);
            if (!badge) return;

            // Simply insert text: 28°C, 12 km/h
            badge.innerHTML = `<i class="fa-solid ${icon} weather-icon"></i> ${temp}°C`;
            badge.style.display = 'inline-block';
        });
    }


>>>>>>> old-repo/main
    function updateTrainPosition(data, shouldScroll = false) {
        const details = data.details;
        const routes = data.routes;
        let lastStnName = (details.laststn && details.laststn !== "-") ? details.laststn : "";
        const journeyCompleted = parseFloat(details.JorneyCompleted || 0);

        let lastStnIndex = -1;

        // Reset classes
        const stationEls = document.querySelectorAll('.station-item');
        stationEls.forEach(el => {
            el.classList.remove('passed', 'current', 'future');
            el.classList.add('future'); // Default to future (Pink)
        });

        // Find last passed station
        for (let i = 0; i < routes.length; i++) {
            if (lastStnName && routes[i].nth.toUpperCase() === lastStnName.toUpperCase()) {
                lastStnIndex = i;
            }
        }

        // Check Official Logs for furthest station reached (keeps train at destination if arrived)
        if (data._actuals) {
            routes.forEach((r, idx) => {
                if (data._actuals[r.StnCode.toUpperCase()]) {
                    if (idx > lastStnIndex) {
                        lastStnIndex = idx;
                        lastStnName = r.nth; // Update name to reflect official log position
                    }
                }
            });
        }

        // Check if logs are available for all stations (including last station)
        let allStationsHaveLogs = false;
        if (data._actuals && routes.length > 0) {
            allStationsHaveLogs = routes.every(r => data._actuals[r.StnCode.toUpperCase()]);
        }
        if (allStationsHaveLogs) {
            lastStnIndex = routes.length - 1;
            lastStnName = routes[routes.length - 1].nth;
        }

        // Check if journey is logically finished (Time exceeded for last station)
        // GUARD: Only perform this override if the train is NOT in a 'Future' start state
        const trainStatus = (details.status || "").toUpperCase();
        const firstStnStatus = (routes[0] && routes[0].status ? routes[0].status : "").toUpperCase();

        // Compute hasStarted
        const firstStnCode = routes[0] ? routes[0].StnCode.toUpperCase() : "";
        const firstStnHadDep = (data._actuals && data._actuals[firstStnCode] && data._actuals[firstStnCode].Dep_Time);
        let hasStarted = false;
        if (lastStnIndex > 0 || journeyCompleted > 0) {
            hasStarted = true;
        } else {
            if (data._actuals) {
                routes.forEach((r, idx) => {
                    if (data._actuals[r.StnCode.toUpperCase()]) {
                        if (idx > 0) {
                            hasStarted = true;
                        } else if (idx === 0 && firstStnHadDep) {
                            hasStarted = true;
                        }
                    }
                });
            }
            if (trainStatus.includes("STARTED") || trainStatus.includes("RUNNING") || allStationsHaveLogs) {
                hasStarted = true;
            }
        }

        const isFutureStart = (trainStatus.includes("READY TO START") || trainStatus.includes("WILL START TOMORROW") ||
            firstStnStatus.includes("READY TO START") || firstStnStatus.includes("WILL START TOMORROW")) && !hasStarted;

        // Mark passed stations (Green)
        for (let i = 0; i <= lastStnIndex; i++) {
            stationEls[i].classList.remove('future');
            stationEls[i].classList.add('passed');
        }

        // Mark Next Station (Red/Orange)
        if (lastStnIndex < routes.length - 1 && hasStarted) {
            const nextIndex = lastStnIndex + 1;
            stationEls[nextIndex].classList.remove('future');
            stationEls[nextIndex].classList.add('current');
        }

        // Calculate Train Icon Position & Status Text
        let statusText = "Checking...";
        let currentTop = 0;

        // Compute starting time diff in mins
        let startDiffMins = null;
        const firstStn = routes[0];
        if (firstStn && firstStn.DT) {
            const depMins = parseTimeStr(firstStn.DT);
            if (depMins !== null) {
                const now = new Date();
                const currentMins = now.getHours() * 60 + now.getMinutes();
                startDiffMins = depMins - currentMins;
            }
        }

        if (lastStnIndex >= 0 && lastStnIndex < routes.length - 1 && hasStarted) {
            const currentStnEl = stationEls[lastStnIndex];
            const nextStnEl = stationEls[lastStnIndex + 1];

            const startTop = currentStnEl.offsetTop + currentStnEl.querySelector('.station-dot').offsetTop;
            const endTop = nextStnEl.offsetTop + nextStnEl.querySelector('.station-dot').offsetTop;

            const distance = endTop - startTop;
            currentTop = startTop + (distance * (journeyCompleted / 100));

            // Status Logic
            const currentStn = routes[lastStnIndex];
            const nextStn = routes[lastStnIndex + 1];

            const totalDist = getDistanceFromLatLonInKm(
                parseFloat(currentStn.stnlatitude), parseFloat(currentStn.stnlongitude),
                parseFloat(nextStn.stnlatitude), parseFloat(nextStn.stnlongitude)
            );
            const remainingDist = totalDist * (1 - (journeyCompleted / 100));
            if (journeyCompleted <= 1) {
                if (lastStnIndex === 0) {
                    statusText = "Ready to leave";
                } else {
                    statusText = `Arrived at ${lastStnName}`;
                }
            } else if (journeyCompleted <= 5) {
                statusText = `Departed from ${lastStnName}`;
            } else if (remainingDist < 1 || remainingDist == 0) {
                statusText = `Near to ${nextStn.nth}`;
            } else {
                statusText = `${Math.round(remainingDist)} km to ${nextStn.nth}`;
            }

        } else if (lastStnIndex === routes.length - 1) {
            // At destination  
            const currentStnEl = stationEls[lastStnIndex];
            currentTop = currentStnEl.offsetTop + currentStnEl.querySelector('.station-dot').offsetTop;
            statusText = `Arrived at ${lastStnName}`;
        } else {
            // Not started or unknown
            currentTop = 0;
            const trainStatusUpper = (details.status || "").toUpperCase();
            const firstStnStatusUpper = (routes[0] && routes[0].status ? routes[0].status : "").toUpperCase();

            if (trainStatusUpper.includes("WILL START TOMORROW") || firstStnStatusUpper.includes("WILL START TOMORROW")) {
                statusText = "Will Start Tomorrow";
            } else if (startDiffMins !== null && startDiffMins > 60) {
                statusText = "Not Started yet";
            } else {
                statusText = "Ready to Start";
            }
        }

        // Update Marker
        els.trainMarker.style.top = `${currentTop - 10}px`;

        // Update Popup
        const popup = document.getElementById('train-popup');
        if (popup) popup.textContent = statusText;

        // --- Destination Audio Logic ---
        if (selectedDestinationIndex >= 0) {
            // Check if arrived at or passed destination
            if (lastStnIndex >= selectedDestinationIndex && !announcedReached) {
                // Play reached destination audio
<<<<<<< HEAD
                destinationAudioReached.play().catch(e => {});
=======
                destinationAudioReached.play().catch(e => { });
>>>>>>> old-repo/main

                if ("Notification" in window && Notification.permission === "granted") {
                    const destName = trainData.routes[selectedDestinationIndex].nth;
                    showBackgroundNotification("Destination Reached", `You have reached your destination: ${destName}`);
                }

                announcedReached = true;
                setStoredDest(details.trainnumber, { index: selectedDestinationIndex, announcedNextStop: announcedNextStop, announcedReached: announcedReached, sourceStation: sourceStation });

                // Reset destination after short delay allowing audio to start
                setTimeout(() => {
                    selectedDestinationIndex = -1;
                    announcedNextStop = false;
                    announcedReached = false;
                    sourceStation = '';
                    setStoredDest(details.trainnumber, null);

                    let data = {
                        "action": "saveInsideTrain",
                        "inside": false,
                        "trainNo": ""
                    };
                    window.postMessage(data, "*");

                    if (trainData) renderApp(trainData, false); // Update UI
                }, 5000);
            }
            // Check if arrived at station NEXT TO destination (destination - 1)
            else if (lastStnIndex === selectedDestinationIndex - 1 && !announcedNextStop) {
                // Play next stop audio
<<<<<<< HEAD
                destinationAudioNextStop.play().catch(e => {});
=======
                destinationAudioNextStop.play().catch(e => { });
>>>>>>> old-repo/main

                if ("Notification" in window && Notification.permission === "granted") {
                    const destName = trainData.routes[selectedDestinationIndex].nth;
                    showBackgroundNotification("Next Stop", `Next stop is your destination: ${destName}`);
                }

                announcedNextStop = true;
                setStoredDest(details.trainnumber, { index: selectedDestinationIndex, announcedNextStop: announcedNextStop, announcedReached: announcedReached, sourceStation: sourceStation });
            }
        }
        // --- End Destination Audio Logic --- 

        // Show popup and hide after 3 seconds 
        els.trainMarker.classList.add('show-popup');
        if (popupTimeout) clearTimeout(popupTimeout);
        popupTimeout = setTimeout(() => {
            els.trainMarker.classList.remove('show-popup');
        }, 3000);

        if (shouldScroll) {
            setTimeout(() => {
                els.trainMarker.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }, 500); // Small delay to ensure rendering
        }
    }

    function isTimeExceeded(timeStr) {
        if (!timeStr || timeStr === "00:00") return false;

        const now = new Date();
        const currentMins = now.getHours() * 60 + now.getMinutes();

        const [h, m] = timeStr.split(':').map(Number);
        const targetMins = h * 60 + m;

        // If current time is significantly past target time (e.g. > 0 mins)
        // Adjust logic if you want a buffer (e.g. 30 mins after arrival)
        return currentMins > targetMins;
    }

    function setupShareFeature() {
        const shareBtn = document.getElementById('share-btn');
        const shareModal = document.getElementById('share-modal');
        const shareOverlay = document.getElementById('share-overlay');
        const closeBtn = document.getElementById('close-share');

        if (!shareBtn || !shareModal || !shareOverlay) return;

        const toggleModal = (show) => {
            shareModal.classList.toggle('show', show);
            shareOverlay.classList.toggle('show', show);
            document.body.style.overflow = show ? 'hidden' : '';
        };

        shareBtn.addEventListener('click', () => toggleModal(true));
        if (closeBtn) closeBtn.addEventListener('click', () => toggleModal(false));
        shareOverlay.addEventListener('click', () => toggleModal(false));

        const getShareContent = () => {
            const trainNo = localStorage.getItem('trainno') || "";
            const trainName = document.getElementById('train-name')?.innerText || "";
<<<<<<< HEAD
            const url = `http://hylites.trackmytrain.in/trainTrackredirect.php?trainNumber=${trainNo}`;
            const text = `Check out the live status of Train ${trainNo} ${trainName}: ${url}`;
            return { text, url, trainNo, trainName };  
        };

        const whatsappBtn = document.getElementById('share-whatsapp');
        if (whatsappBtn) { 
=======
            const protocol = window.location.protocol;
            const url = `${protocol}//hylites.trackmytrain.in/trainTrackredirect.php?trainNumber=${trainNo}`;
            const text = `Check out the live status of Train ${trainNo} ${trainName}: ${url}`;
            return { text, url, trainNo, trainName };
        };

        const whatsappBtn = document.getElementById('share-whatsapp');
        if (whatsappBtn) {
>>>>>>> old-repo/main
            whatsappBtn.addEventListener('click', (e) => {
                e.preventDefault();
                const { text } = getShareContent();
                // Using whatsapp:// protocol to open the app directly on mobile
                window.location.href = `whatsapp://send?text=${encodeURIComponent(text)}`;
            });
        }

        const copyBtn = document.getElementById('share-copy');
        if (copyBtn) {
            copyBtn.addEventListener('click', (e) => {
                e.preventDefault();
                copyToClipboard(true);
            });
<<<<<<< HEAD
        } 
=======
        }
>>>>>>> old-repo/main

        function copyToClipboard(showAlert = false) {
            const { url, trainNo, trainName } = getShareContent();
            const copyText = `${url}`;
            navigator.clipboard.writeText(copyText).then(() => {
                if (showAlert) showToast("Link copied to clipboard!");
            }).catch(err => {
                console.error('Failed to copy: ', err);
            });
        }
    }
});
<<<<<<< HEAD
 
=======
>>>>>>> old-repo/main
