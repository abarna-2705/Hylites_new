let allStationsData = [];
let recognition = null;

document.addEventListener("DOMContentLoaded", loadStations);

function filterStations() {
    let input = document.getElementById("search").value.toLowerCase();
    let listItems = document.querySelectorAll(".station-list li.station");

    listItems.forEach(item => {
        // Direct text content lookup handles simple inclusion mapping
        let text = item.textContent.toLowerCase();
        if (text.includes(input)) {
            item.style.display = "";
        } else {
            item.style.display = "none";
        }
    });
}

async function voiceSearchStations() {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
        showToast('Speech Recognition not supported in this browser. Please use Chrome or Edge.', 'error');
        return;
    }

    const micBtn = document.getElementById('mic-btn');
    const searchInp = document.getElementById('search');
    const originalColor = micBtn.style.color;
    const originalPlaceholder = searchInp.placeholder;

    if (recognition) {
        recognition.abort();
    }

    try {
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
            // Keep native permission flow structure alive naturally
        }
    } catch (err) {
        console.error("Microphone permission denied:", err);
        showToast('Microphone access is required for voice search. Please enable it in your device settings.', 'error');
        return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    recognition = new SpeechRecognition();
    recognition.lang = navigator.language || 'en-IN';
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    // Visual feedback
    micBtn.style.color = '#ffccd5'; // light ping indicating active listening
    micBtn.classList.add('fa-beat');
    searchInp.placeholder = "Listening... Speak now";
    searchInp.value = "";

    recognition.start();

    recognition.onresult = function (event) {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
                finalTranscript += event.results[i][0].transcript;
            } else {
                interimTranscript += event.results[i][0].transcript;
            }
        }

        if (interimTranscript) {
            const transcript = interimTranscript.toLowerCase().trim();
            searchInp.value = interimTranscript;

            if (!transcript.includes(" to ") && !transcript.includes(" 2 ")) {
                filterStations();
            }
        }

        if (finalTranscript) {
            const transcript = finalTranscript.toLowerCase().trim();
            searchInp.value = finalTranscript;

            micBtn.style.color = originalColor || 'white';
            micBtn.classList.remove('fa-beat');
            searchInp.placeholder = originalPlaceholder;

            let separator = null;

            if (transcript.includes(" to ")) separator = " to ";
            else if (transcript.includes(" 2 ")) separator = " 2 ";
            else if (transcript.includes("-")) separator = "-";

            if (separator) {
                let parts = transcript.split(separator);
                let fromName = normalizeStationName(parts[0]);
                let toName = normalizeStationName(parts[1]);

                let findStation = (input) => {
                    if (!input) return null;
                    input = input.toLowerCase().trim();

                    return allStationsData.find(s => {
                        let name = s.station_name.toLowerCase();
                        let code = s.station_code.toLowerCase();

                        return (
                            name === input ||
                            code === input ||
                            name.includes(input) ||
                            input.includes(name) ||
                            name.startsWith(input) ||
                            input.startsWith(name)
                        );
                    });
                };

                let fromStn = findStation(fromName);
                let toStn = findStation(toName);

                if (fromStn && toStn) {
                    localStorage.setItem("from", fromStn.station_name);
                    localStorage.setItem("to", toStn.station_name);
                    localStorage.setItem("from-standard", fromStn.station_code);
                    localStorage.setItem("to-standard", toStn.station_code);
                    localStorage.setItem("trainliveorall", "foralltrain");
                    
                    showToast(`Routing from ${fromStn.station_name} to ${toStn.station_name}...`, 'success');
                    setTimeout(() => {
<<<<<<< HEAD
                        window.location.href = "from-to.html";
=======
                        window.location.href = "from-to.php";
>>>>>>> old-repo/main
                    }, 1000);
                } else {
                    showToast("Could not find matching route stations.", "warning");
                }
            } else {
                filterStations();

                // Premium UX: If there's unique matching station, automatically open it
                setTimeout(() => {
                    const visibleStations = document.querySelectorAll(".station-list li.station:not([style*='display: none'])");
                    if (visibleStations.length === 1) {
                        const uniqueStation = visibleStations[0];
                        const routesContainer = uniqueStation.querySelector('.routes');
                        if (routesContainer && routesContainer.style.display === 'none') {
                            uniqueStation.click();
                        }
                    }
                }, 150);
            }
        }
    };

    recognition.onerror = function (event) {
        micBtn.style.color = originalColor || 'white';
        micBtn.classList.remove('fa-beat');
        searchInp.placeholder = originalPlaceholder;
        console.error("Speech recognition error:", event.error);

        let errorMsg = "Voice recognition error: " + event.error;
        if (event.error === 'not-allowed') {
            errorMsg = "Microphone access denied. Please check your browser/system permissions.";
        } else if (event.error === 'network') {
            const isLinux = navigator.userAgent.toLowerCase().includes('linux');
            const isChrome = navigator.userAgent.toLowerCase().includes('chrome');
            const isEdge = navigator.userAgent.toLowerCase().includes('edg');
            
            if (isLinux && !isEdge) {
                errorMsg = "Speech service unreachable. Chromium on Linux lacks built-in Google Speech API keys. Please use official Google Chrome or Microsoft Edge.";
            } else {
                errorMsg = "Speech service unreachable (Network Error). Please verify your internet connection or use official Google Chrome/Edge.";
            }
        } else if (event.error === 'no-speech') {
            errorMsg = "We didn't hear anything. Please speak clearly and closer to the microphone.";
            showToast(errorMsg, 'warning');
        }

        if (event.error !== 'no-speech' && event.error !== 'aborted') {
            showToast(errorMsg, 'error');
        }
    };

    recognition.onend = function () {
        micBtn.style.color = originalColor || 'white';
        micBtn.classList.remove('fa-beat');
        searchInp.placeholder = originalPlaceholder;
    };
}

function normalizeStationName(name) {
    if (!name) return "";
    return name
        .toLowerCase()
        .replace("lingapalli", "lingampalli")
        .replace("lingampally", "lingampalli")
        .replace("secunderbad", "secunderabad")
        .replace("sec bad", "secunderabad")
        .replace("secunderabad junction", "secunderabad")
        .replace("secunderabad jn", "secunderabad")
        .replace("hyderabad decan", "hyderabad")
        .replace("hyderabad jn", "hyderabad")
        .replace("kacheguda jn", "kacheguda")
        .replace("falaknuma jn", "falaknuma")
        .trim();
}

async function loadStations() {
    try {
        const stationResponse = await fetch('assets/jsondata/all_stations.json');
        if (!stationResponse.ok) throw new Error(`HTTP error! Status: ${stationResponse.status}`);
        const stationData = await stationResponse.json();
        allStationsData = stationData.stations;

        if (!stationData.stations || !Array.isArray(stationData.stations)) {
            throw new Error("Invalid JSON format: 'stations' array not found");
        }

        const stationList = document.getElementById("stationListDetail");
        if (!stationList) throw new Error("stationListDetail element not found in DOM!");

        stationData.stations.sort((a, b) => (a.station_name || "").localeCompare(b.station_name || ""));

        for (const station of stationData.stations) {
            const { station_name, station_code } = station;
            if (!station_name || !station_code) continue;

            const li = document.createElement("li");
            li.classList.add("station");
            li.textContent = `${station_name} (${station_code})`;

            const routesContainer = document.createElement("div");
            routesContainer.classList.add("routes");
            routesContainer.style.display = "none";

            li.addEventListener("click", async () => {
                // Collapse sibling routes UI cleanly
                document.querySelectorAll('.routes').forEach(routeList => {
                    if (routeList !== routesContainer) routeList.style.display = "none";
                });

                if (routesContainer.childElementCount === 0) {
                    await loadRoutes(station_code, routesContainer);
                }
                toggleRoutes(routesContainer);
            });

            li.appendChild(routesContainer);
            stationList.appendChild(li);
        }
    } catch (error) {
        console.error("Error loading stations:", error.message);
    }
}

async function loadRoutes(stationCode, container) {
    container.innerHTML = "";

    const files = [
        "FM_HYB.json", "FM_LPI.json", "FM_MED.json", "FM_RCPT.json",
        "FM_SC.json", "FM_TLPR.json", "FM_UR.json", "GT_RCPT.json",
        "GT_SNF.json", "HYB_LPI.json", "HYB_MED.json", "LPI_FM.json",
        "LPI_HYB.json", "LPI_MED.json", "LPI_SC.json", "LPI_UR.json",
        "MED_FM.json", "MED_HYB.json", "MED_LPI.json", "MED_SC.json",
        "MED_TLPR.json", "NDLS_SJVP.json", "RCPT_FM.json", "RCPT_GT.json",
        "RCPT_HYB.json", "SC_HYB.json", "SC_LPI.json", "SC_MED.json",
        "SC_UR.json", "SJVP_NDLS.json", "TLPR_FM.json", "TLPR_MED.json",
        "TLPR_UR.json", "UR_LPI.json", "UR_SC.json", "UR_TLPR.json"
    ];

    let found = false;
    let uniqueRoutes = new Set();

    for (const file of files) {
        try {
            const response = await fetch(`assets/jsondata/allRoutes/${file}`);
            if (!response.ok) continue;

            const routeData = await response.json();

            if (
                routeData.start_station_code === stationCode ||
                (Array.isArray(routeData.route_stations) &&
                    routeData.route_stations.some(station => station.station_code === stationCode))
            ) {
                const startCode = routeData.start_station_code.trim().toUpperCase();
                const endCode = routeData.end_station_code.trim().toUpperCase();

                if (startCode === endCode) continue;

                if (!uniqueRoutes.has(routeData.end_station_code)) {
                    uniqueRoutes.add(routeData.end_station_code);
                    found = true;
                    displayRoute(routeData, container, stationCode);
                }
            }
        } catch (error) {
            console.error(`Error loading file ${file}:`, error);
        }
    }

    if (!found) {
        container.innerHTML = `<div class="route" style="color: #666; cursor: default;">No trains currently assigned</div>`;
    }
}

function displayRoute(routeData, container, stationCode) {
    const { start_station_code, end_station_code } = routeData;

    const startCode = start_station_code.trim().toUpperCase();
    const endCode = end_station_code.trim().toUpperCase();

    if (startCode === endCode) return;
    if (endCode === stationCode) return;

    const routeId = `${startCode}-${endCode}`;
    if (container.querySelector(`[data-route-id="${routeId}"]`)) return;

    const routeElement = document.createElement("div");
    routeElement.classList.add("route");
    routeElement.innerHTML = `Trains to: <b>${endCode}</b>`;
    routeElement.setAttribute("data-route-id", routeId);

    routeElement.addEventListener("click", (e) => {
        e.stopPropagation(); // prevent collapsing routes right away
        at_station(start_station_code, end_station_code);
    });

    container.appendChild(routeElement);
}

function toggleRoutes(element) {
    element.style.display = (element.style.display === "none") ? "block" : "none";
}

function at_station(startStnCode, endStnCode) {
    document.getElementById("no_data_found123").innerHTML = "";
    document.getElementById("at_st_tbody").innerHTML = "";
    document.getElementById("at_st_tab_hide").style.display = "none";

    // Hide search bar and station list to focus solely on the results table!
    const searchContainer = document.querySelector(".search-container");
    if (searchContainer) searchContainer.style.display = "none";
    const stationList = document.getElementById("stationList");
    if (stationList) stationList.style.display = "none";

    // Rely on common.js for loader mappings
    if (typeof showLoader === 'function') showLoader();

    let apiUrl = "api/livetrain_data.php";
    
    // Validate if AtStation API is exported from livetrain.js
    if (typeof AtStation !== 'function') {
        if (typeof hideLoader === 'function') hideLoader();
        console.error("livetrain.js does not expose AtStation method globally.");
        return;
    }
    
    AtStation(apiUrl, startStnCode)
        .then((matchingTrainNumber) => {
            let tableContent = "";
            let count = 0;

            matchingTrainNumber.forEach((d, index) => {
                const routeIndex = d.routes.findIndex(routeItem =>
                    routeItem.StnCode === startStnCode
                );

                if (routeIndex !== -1 && d.details && (d.details.islive === "true" || d.details.islive === true) &&
                    d.details.endstn === endStnCode) {

                    let ATValue7 = d.routes[routeIndex].EDT || "-";
                    let ATValue8 = d.routes[routeIndex].DT || "-";
                    let platform = d.routes[routeIndex].PFNO || "-";

                    tableContent += `
<<<<<<< HEAD
                        <tr style="cursor:pointer;" onclick="localStorage.setItem('trainno', '${d.details.trainnumber}'); window.location.href='trainTrack.html';">
=======
                        <tr style="cursor:pointer;" onclick="localStorage.setItem('trainno', '${d.details.trainnumber}'); window.location.href='trainTrack.php';">
>>>>>>> old-repo/main
                            <td>${count + 1}</td>
                            <td style="font-weight: 600; color: var(--primary-color);">
                                ${d.details.trainnumber}
                            </td>
                            <td><span style="font-size: 11px; white-space: nowrap;">${startStnCode} &rarr; ${endStnCode}</span></td>
                            <td>${ATValue8}</td>
                            <td>${ATValue7}</td>
                            <td>${platform}</td>
                            <td>${d.details.laststn}</td>
                        </tr>`;
                    count++;
                }
            });

            if (typeof hideLoader === 'function') hideLoader();

            if (count === 0) {
                document.getElementById("no_data_found123").innerHTML = "";
                if (typeof showToast === 'function') {
                    showToast("No trains active on this route", "warning");
                }
                showStationListSelection(); // gracefully return to list selection
            } else {
                document.getElementById("at_st_tbody").innerHTML = tableContent;
<<<<<<< HEAD
                document.getElementById("at_st_tab_hide").style.display = "flex";
=======
                document.getElementById("at_st_tab_hide").style.display = "block";
>>>>>>> old-repo/main
            }
        }).catch(err => {
            console.error("API Call failed:", err);
            if (typeof hideLoader === 'function') hideLoader();
            
            const isOffline = !navigator.onLine;
            let cardHTML = "";
            const retryCall = `at_station('${startStnCode || ''}', '${endStnCode || ''}')`;
            
            if (isOffline) {
                cardHTML = createErrorCardHTML({
                    title: "Connection Lost",
                    message: "You are currently offline. Please check your cellular network or Wi-Fi settings and try again.",
                    isOffline: true,
                    retryCallback: retryCall,
                    diagnostic: {
                        "Connection Status": "Offline",
                        "Source": "Navigator Network Telemetry",
                        "Station": `${startStnCode} ➔ ${endStnCode}`
                    }
                });
            } else {
                cardHTML = createErrorCardHTML({
                    title: "Failed to Fetch Station Data",
                    message: "The live station schedules service is currently unreachable. Please check your internet connection or try again later.",
                    isOffline: false,
                    retryCallback: retryCall,
                    diagnostic: {
                        "Error": err.message || "Failed to query station trains",
                        "Endpoint": apiUrl || "api/livetrain_data.php",
                        "Station": `${startStnCode} ➔ ${endStnCode}`
                    }
                });
            }
            document.getElementById("no_data_found123").innerHTML = `
                <div class="mb-3 text-start" style="padding-top: 5px; padding-bottom: 5px;">
                    <button class="home-btn" onclick="showStationListSelection()" style="cursor: pointer; display: inline-flex; align-items: center; gap: 8px;">
                        <i class="fa-solid fa-arrow-left"></i> Back to Stations
                    </button>
                </div>
                ${cardHTML}
            `;
        });
}

function showStationListSelection() {
    // Show search bar and station list
    const searchContainer = document.querySelector(".search-container");
    if (searchContainer) searchContainer.style.display = "flex";
    const stationList = document.getElementById("stationList");
<<<<<<< HEAD
    if (stationList) stationList.style.display = "flex";
=======
    if (stationList) stationList.style.display = "block";
>>>>>>> old-repo/main
    
    // Hide results table and warning container
    document.getElementById("at_st_tab_hide").style.display = "none";
    document.getElementById("no_data_found123").innerHTML = "";
}
