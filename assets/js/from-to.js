// from-to.js

document.addEventListener('DOMContentLoaded', () => {
    var forlive = localStorage.getItem("trainliveorall");
    var f = localStorage.getItem("from");
    var t = localStorage.getItem("to");
    var ft = localStorage.getItem("from-standard");
    var tt = localStorage.getItem("to-standard");
<<<<<<< HEAD
    
=======

>>>>>>> old-repo/main
    document.getElementById("ui-from-stn").textContent = f || "---";
    document.getElementById("ui-to-stn").textContent = t || "---";

    fetchAndRenderTrains(f, t, ft, tt, forlive);
});

function GetTrainDetails(train_no) {
    localStorage.setItem("trainno", train_no);
<<<<<<< HEAD
    window.location.href = "trainTrack.html";
}

function renderDays(d, dayList) {
    if(!d.routes || !d.routes[0] || !d.routes[0].days) return "-";
=======
    window.location.href = "trainTrack.php";
}

function renderDays(d, dayList) {
    if (!d.routes || !d.routes[0] || !d.routes[0].days) return "-";
>>>>>>> old-repo/main
    return dayList.map(day => {
        let label = day.charAt(0);
        if (d.routes[0].days.includes(day)) {
            return `<span style="color: var(--primary-color); font-weight:700; margin: 0 1px;">${label}</span>`;
        } else {
            return `<span style="color: #aaa; margin: 0 1px;">${label}</span>`;
        }
    }).join("");
}

function sortRows() {
    var tableBody = document.getElementById("tbody_show_data");
    var rows = Array.from(tableBody.querySelectorAll("tr"));
    rows.sort(function (rowA, rowB) {
<<<<<<< HEAD
        var arrivalTimeA = rowA.cells[2].textContent; 
        var arrivalTimeB = rowB.cells[2].textContent; 
=======
        var arrivalTimeA = rowA.cells[2].textContent;
        var arrivalTimeB = rowB.cells[2].textContent;
>>>>>>> old-repo/main
        return arrivalTimeA.localeCompare(arrivalTimeB);
    });
    tableBody.innerHTML = "";
    rows.forEach(function (row) {
        tableBody.appendChild(row);
    });
}

function isFutureTime(trainTime) {
    if (trainTime === "-") return false;
    var currentTime = new Date();
    var currentHours = currentTime.getHours();
    var currentMinutes = currentTime.getMinutes();
    var parts = trainTime.split(":");
    var trainHours = parseInt(parts[0], 10);
    var trainMinutes = parseInt(parts[1], 10);

    return (trainHours > currentHours) || (trainHours === currentHours && trainMinutes > currentMinutes);
}

function fetchAndRenderTrains(from, to, from_std, to_std, type) {
    const noData = document.getElementById("no_data_found_live_train");
    const tbody = document.getElementById("tbody_show_data");
    const tableHide = document.getElementById("table_data_hide");
<<<<<<< HEAD
    
    noData.innerHTML = "";
    tableHide.style.display = "flex";
    
    tbody.innerHTML = `
      <tr>
        <td class="loading-cell" colspan="5" style="padding: 40px 20px;">
=======

    noData.innerHTML = "";
    tableHide.style.display = "block";

    tbody.innerHTML = `
      <tr>
        <td class="loading-cell" colspan="6" style="padding: 40px 20px;">
>>>>>>> old-repo/main
          <div class="loader" style="width: 32px; height: 32px; border-width: 3px; margin: 0 auto 12px;"></div>
          <div style="font-size: 13px; color: var(--primary-color); font-weight: 600; letter-spacing: 0.3px;">Searching Local Trains...</div>
        </td>
      </tr>
    `;

<<<<<<< HEAD
    if(typeof fromto === "undefined" || !from || !to) {
        tableHide.style.display = "none";
        
=======
    if (typeof fromto === "undefined" || !from || !to) {
        tableHide.style.display = "none";

>>>>>>> old-repo/main
        const cardHTML = createErrorCardHTML({
            title: "No Station Selected",
            message: "Please choose your origin and destination stations on the Search page to view live train availability.",
            isInfo: true,
            iconClass: "fa-solid fa-route",
            buttonText: "Select Stations",
            buttonIcon: "fa-solid fa-magnifying-glass",
<<<<<<< HEAD
            retryCallback: "window.location.href = 'search-from-to.html'"
        });
        
=======
            retryCallback: "window.location.href = 'search-from-to.php'"
        });

>>>>>>> old-repo/main
        noData.innerHTML = cardHTML;
        return;
    }

    const dayArr = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

    fromto(apiUrl, from, to).then((matchingTrainNumber) => {
        if (matchingTrainNumber && matchingTrainNumber.length > 0) {
<<<<<<< HEAD
            tableHide.style.display = "flex";
            let html = "";
            let sNo = 1;
            
            matchingTrainNumber.forEach(function (d, v) {
                if(!d.details || !d.routes) return;
=======
            tableHide.style.display = "block";
            let html = "";
            let sNo = 1;

            matchingTrainNumber.forEach(function (d, v) {
                if (d.routes && d.routes[0]) {
                    console.log("Route[0] fields:", JSON.stringify(d.routes[0]));
                    console.log("Details fields:", JSON.stringify(d.details));
                }
                if (!d.details || !d.routes) return;
>>>>>>> old-repo/main

                const index2 = d.routes.findIndex(routeItem => from === routeItem.StnCode);
                const ATValue2 = index2 !== -1 ? d.routes[index2].DT : "-";

                const index3 = d.routes.findIndex(routeItem => to === routeItem.StnCode);
                const ATValue3 = index3 !== -1 ? d.routes[index3].AT : "-";

                let pass = true;

                // Time filter if set
                if (from_std && to_std && from_std.trim() !== "" && to_std.trim() !== "") {
                    // Retaining original logic
<<<<<<< HEAD
                    let routeIndexForFilter = (type === "forshowtrain") ? 1 : 0; 
                    if(d.routes[routeIndexForFilter]) {
                       if (!(d.routes[routeIndexForFilter].AT >= from_std && d.routes[routeIndexForFilter].DT <= to_std)) {
                           pass = false; 
                       }
=======
                    let routeIndexForFilter = (type === "forshowtrain") ? 1 : 0;
                    if (d.routes[routeIndexForFilter]) {
                        if (!(d.routes[routeIndexForFilter].AT >= from_std && d.routes[routeIndexForFilter].DT <= to_std)) {
                            pass = false;
                        }
>>>>>>> old-repo/main
                    }
                }

                // Type filter
                if (pass) {
                    if (type === "forlivetrain") {
                        if (d.details.islive !== "true" && d.details.islive !== true) {
                            pass = false;
                        }
                    } else if (type === "forshowtrain") {
                        if (!isFutureTime(ATValue2)) {
                            pass = false;
                        }
                    }
                }
<<<<<<< HEAD
                
                if (pass) {
=======

                if (pass) {
                    // Calculate delay/status HTML if train is live
                    let RTLTHtml = "";
                    if (d.details.islive === "true" || d.details.islive === true) {
                        const storedData = localStorage.getItem("trainStatus");
                        const trainStatusList = storedData ? JSON.parse(storedData).map(s => s.toLowerCase().trim()) : [];
                        const trainNumber = d.details.trainnumber.toString().trim();
                        let isCancelled = trainStatusList.some(status => status === `${trainNumber} - cancelled`);
                        let isTerminated = trainStatusList.some(status => status === `${trainNumber} - terminated`);

                        if (isCancelled) {
                            RTLTHtml = `<span class="text-danger" style="color:#dc2626; font-weight:bold;">CANCELLED</span>`;
                        } else if (isTerminated) {
                            RTLTHtml = `<span class="text-danger" style="color:#dc2626; font-weight:bold;">TERMINATED</span>`;
                        } else {
                            // Parse overall delay
                            const rtlt = (d.details.RTLT || "-").toString();
                            const delayMins = parseDelayMinutes(rtlt, d);

                            // Find station indices
                            const fromIndex = d.routes.findIndex(r => r.StnCode === from);
                            const toIndex = d.routes.findIndex(r => r.StnCode === to);
                            const lastStnName = (d.details.laststn || "").toUpperCase();
                            const lastStnIndex = d.routes.findIndex(r => r.nth && r.nth.toUpperCase() === lastStnName);

                            // Scheduled boarding time
                            const schedBoardTime = fromIndex !== -1 ? d.routes[fromIndex].DT : "-";
                            const expectedBoardTime = schedBoardTime !== "-" ? addMinutesToTime(schedBoardTime, delayMins) : "-";

                            if (lastStnIndex !== -1) {
                                if (lastStnIndex >= toIndex && toIndex !== -1) {
                                    RTLTHtml = `<span style="color:#888;">Journey Completed</span>`;
                                } else if (lastStnIndex > fromIndex && fromIndex !== -1) {
                                    const schedBoardDep = d.routes[fromIndex].DT;

                                    // Use ACT field (what your API actually returns)
                                    const actualBoardDep = d.routes[fromIndex].ACT
                                        || d.routes[fromIndex].ADT
                                        || d.routes[fromIndex].ADEP
                                        || d.routes[fromIndex].ActDep
                                        || null;

                                    if (actualBoardDep && schedBoardDep
                                        && schedBoardDep !== "-" && schedBoardDep !== "Start"
                                        && actualBoardDep !== "-" && actualBoardDep !== "Start") {

                                        const depDiff = timeDiffMinutes(schedBoardDep, actualBoardDep);

                                        if (depDiff === null || depDiff === 0) {
                                            RTLTHtml = `<span style="color:#16a34a; font-weight:600;">Departed On Time</span>`;
                                        } else if (depDiff > 0) {
                                            RTLTHtml = `<span style="color:#dc2626; font-weight:600;">Departed Late by ${depDiff}m</span>`;
                                        } else {
                                            RTLTHtml = `<span style="color:#16a34a; font-weight:600;">Departed Early by ${Math.abs(depDiff)}m</span>`;
                                        }

                                    } else {
                                        // No actual time available at boarding station — use overall delay
                                        if (delayMins > 0) {
                                            RTLTHtml = `<span style="color:#dc2626; font-weight:600;">Departed Late by ${delayMins}m</span>`;
                                        } else if (delayMins < 0) {
                                            RTLTHtml = `<span style="color:#16a34a; font-weight:600;">Departed Early by ${Math.abs(delayMins)}m</span>`;
                                        } else {
                                            RTLTHtml = `<span style="color:#16a34a; font-weight:600;">Departed On Time</span>`;
                                        }
                                    }

                                } else if (lastStnIndex === fromIndex && fromIndex !== -1) {
                                    RTLTHtml = `<span class="text-success" style="color:#16a34a; font-weight:bold;">Currently at Station</span>`;
                                } else {
                                    // Train is heading towards boarding station
                                    if (delayMins > 0) {
                                        RTLTHtml = `<span class="text-danger" style="color:#dc2626; font-weight:600;">Delayed by ${delayMins}m<br><small style="color:#888; font-weight:normal;">Expected: ${expectedBoardTime}</small></span>`;
                                    } else if (delayMins < 0) {
                                        RTLTHtml = `<span class="text-success" style="color:#16a34a; font-weight:600;">Early by ${Math.abs(delayMins)}m<br><small style="color:#888; font-weight:normal;">Expected: ${expectedBoardTime}</small></span>`;
                                    } else {
                                        RTLTHtml = `<span class="text-success" style="color:#16a34a; font-weight:600;">On Time<br><small style="color:#888; font-weight:normal;">Expected: ${expectedBoardTime}</small></span>`;
                                    }
                                }
                            } else {
                                // Yet to start
                                if (delayMins > 0) {
                                    RTLTHtml = `<span class="text-danger" style="color:#dc2626; font-weight:600;">YTS / Delayed by ${delayMins}m<br><small style="color:#888; font-weight:normal;">Expected: ${expectedBoardTime}</small></span>`;
                                } else {
                                    RTLTHtml = `<span class="text-success" style="color:#16a34a; font-weight:600;">YTS / Yet to Start<br><small style="color:#888; font-weight:normal;">Exp Dep: ${expectedBoardTime}</small></span>`;
                                }
                            }
                        }
                    } else {
                        RTLTHtml = `<span style="color:#aaa;">Scheduled</span>`;
                    }

                    const isFav = window.userFavourites && window.userFavourites.includes(d.details.trainnumber);
>>>>>>> old-repo/main
                    html += `
                        <tr style="cursor:pointer;" onclick="GetTrainDetails('${d.details.trainnumber}')">
                            <td>${sNo++}</td>
                            <td style="color:var(--primary-color); font-weight:600;">${d.details.trainnumber}</td>
                            <td>${ATValue2}</td>
                            <td>${ATValue3}</td>
                            <td>${renderDays(d, dayArr)}</td>
<<<<<<< HEAD
=======
                            <td style="text-align: center;">
                                ${RTLTHtml}
                                <br>
                                <button onclick="toggleFavourite(event, this, '${d.details.trainnumber}', '${d.details.startstn} - ${d.details.endstn}')" style="background:none; border:none; color:#e44997; font-size:13px; cursor:pointer; margin-top:2px; outline:none;" title="${isFav ? 'Remove from Favourites' : 'Add to Favourites'}">
                                    <i class="${isFav ? 'fa-solid' : 'fa-regular'} fa-heart"></i>
                                </button>
                            </td>
>>>>>>> old-repo/main
                        </tr>
                    `;
                }
            });
<<<<<<< HEAD
            
            tbody.innerHTML = html;
            sortRows();
            
=======

            tbody.innerHTML = html;
            sortRows();

>>>>>>> old-repo/main
            // Rewrite S.No. properly after sort
            var rows = Array.from(tbody.querySelectorAll("tr"));
            rows.forEach((row, idx) => {
                row.cells[0].textContent = idx + 1;
            });

<<<<<<< HEAD
            if(sNo === 1) {
=======
            if (sNo === 1) {
>>>>>>> old-repo/main
                tableHide.style.display = "none";
                const cardHTML = createErrorCardHTML({
                    title: "No Trains Found",
                    message: `No active MMTS local trains are currently scheduled or running between ${from || 'selected stations'} and ${to || 'destination'}.`,
                    isInfo: true,
                    iconClass: "fa-solid fa-train-subway",
                    buttonText: "Search Another Route",
                    buttonIcon: "fa-solid fa-magnifying-glass",
<<<<<<< HEAD
                    retryCallback: "window.location.href = 'search-from-to.html'"
=======
                    retryCallback: "window.location.href = 'search-'"
>>>>>>> old-repo/main
                });
                noData.innerHTML = cardHTML;
            }
        } else {
            tableHide.style.display = "none";
            const cardHTML = createErrorCardHTML({
                title: "No Trains Found",
                message: `No active MMTS local trains are currently scheduled or running between ${from || 'selected stations'} and ${to || 'destination'}.`,
                isInfo: true,
                iconClass: "fa-solid fa-train-subway",
                buttonText: "Search Another Route",
                buttonIcon: "fa-solid fa-magnifying-glass",
<<<<<<< HEAD
                retryCallback: "window.location.href = 'search-from-to.html'"
=======
                retryCallback: "window.location.href = 'search-from-to.php'"
>>>>>>> old-repo/main
            });
            noData.innerHTML = cardHTML;
        }
    }).catch((err) => {
<<<<<<< HEAD
        tableHide.style.display = "flex";
        
        const isOffline = !navigator.onLine;
        let cardHTML = "";
        const retryCall = `fetchAndRenderTrains('${from || ''}', '${to || ''}', '${from_std || ''}', '${to_std || ''}', '${type || ''}')`;
        
=======
        tableHide.style.display = "block";

        const isOffline = !navigator.onLine;
        let cardHTML = "";
        const retryCall = `fetchAndRenderTrains('${from || ''}', '${to || ''}', '${from_std || ''}', '${to_std || ''}', '${type || ''}')`;

>>>>>>> old-repo/main
        if (isOffline) {
            cardHTML = createErrorCardHTML({
                title: "Connection Lost",
                message: "You are currently offline. Please check your cellular network or Wi-Fi settings and try again.",
                isOffline: true,
                retryCallback: retryCall
            });
        } else {
            cardHTML = createErrorCardHTML({
                title: "Failed to Fetch Train Data",
                message: "The train schedules service is currently unreachable. Please check your internet connection or try again later.",
                isOffline: false,
                retryCallback: retryCall
            });
        }
<<<<<<< HEAD
        
        tbody.innerHTML = `<tr><td colspan="5" style="padding:0; border:none;">${cardHTML}</td></tr>`;
=======

        tbody.innerHTML = `<tr><td colspan="6" style="padding:0; border:none;">${cardHTML}</td></tr>`;
>>>>>>> old-repo/main
        noData.innerHTML = "";
        console.error(err);
    });
}
<<<<<<< HEAD
=======

/**
 * Parses the overall delay string into minutes.
 */
function parseDelayMinutes(rtlt, d) {
    // ── 1. Try RTLT string first ──────────────────────────────────────────────
    if (rtlt && rtlt !== "-") {
        const lower = rtlt.toLowerCase();
        const match = lower.match(/(\d+)\s*min/);
        if (match) {
            const mins = parseInt(match[1], 10);
            return lower.includes("early") ? -mins : mins;
        }
        if (lower.includes("on time") || lower.includes("rt") || lower.includes("0 min")) {
            return 0;
        }
    }

    // ── 2. Scan routes for first station that has both SCH and ACT times ──────
    for (let i = 0; i < (d.routes || []).length; i++) {
        const route = d.routes[i];

        // Your API uses "ACT" for actual departure (seen in screenshot: ACT: 14:05)
        // and "AT" for scheduled arrival, "DT" for scheduled departure
        const schDep = route.DT;
        const actDep = route.ACT      // ← primary: what your API actually sends
            || route.ADT
            || route.ADEP
            || route.ActDep
            || null;

        if (schDep && actDep
            && schDep !== "-" && schDep !== "Start"
            && actDep !== "-" && actDep !== "Start") {
            const diff = timeDiffMinutes(schDep, actDep);
            if (diff !== null) return diff;
        }

        // Also check arrival fields
        const schArr = route.AT;
        const actArr = route.ACAT     // actual arrival — adjust if your API differs
            || route.AAT
            || route.ActArr
            || null;

        if (schArr && actArr
            && schArr !== "-" && schArr !== "Start"
            && actArr !== "-" && actArr !== "Start") {
            const diff = timeDiffMinutes(schArr, actArr);
            if (diff !== null) return diff;
        }
    }

    // ── 3. NO fallback to "now" — that causes the wrong 34m calculation ───────
    // If we have no actual time data at all, return 0 (unknown = assume on time)
    return 0;
}
/**
 * Returns (actual - scheduled) in minutes, or null if unparseable.
 */
function timeDiffMinutes(schTime, actTime) {
    const schParts = schTime.split(":");
    const actParts = actTime.split(":");
    if (schParts.length < 2 || actParts.length < 2) return null;

    const schMins = parseInt(schParts[0], 10) * 60 + parseInt(schParts[1], 10);
    const actMins = parseInt(actParts[0], 10) * 60 + parseInt(actParts[1], 10);

    if (isNaN(schMins) || isNaN(actMins)) return null;
    return actMins - schMins;
}

/**
 * Adds minutes to a HH:MM time string and returns the new HH:MM string.
 */
function addMinutesToTime(timeStr, mins) {
    if (!timeStr || timeStr === "-") return "-";
    const parts = timeStr.split(":");
    if (parts.length < 2) return timeStr;
    let hours = parseInt(parts[0], 10);
    let minutes = parseInt(parts[1], 10);
    if (isNaN(hours) || isNaN(minutes)) return timeStr;

    let totalMinutes = hours * 60 + minutes + mins;
    if (totalMinutes < 0) {
        totalMinutes = (totalMinutes % 1440) + 1440;
    }
    totalMinutes = totalMinutes % 1440;

    const h = String(Math.floor(totalMinutes / 60)).padStart(2, '0');
    const m = String(totalMinutes % 60).padStart(2, '0');
    return `${h}:${m}`;
}

async function toggleFavourite(event, btnElement, trainNo, fromTo) {
    event.stopPropagation(); // Prevent row click

    try {
        const response = await fetch('api/toggle_favourite.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ train_no: trainNo, from_to: fromTo })
        });

        if (response.status === 401) {
            alert("Please log in to add trains to your favourites.");
            window.location.href = "login.php?redirect=" + encodeURIComponent(window.location.href);
            return;
        }

        if (!response.ok) {
            throw new Error("Server returned " + response.status);
        }

        const data = await response.json();
        const icon = btnElement.querySelector('i');

        if (data.status === 'added') {
            icon.classList.remove('fa-regular');
            icon.classList.add('fa-solid');
            btnElement.title = 'Remove from Favourites';
            if (window.userFavourites && !window.userFavourites.includes(trainNo)) {
                window.userFavourites.push(trainNo);
            }
        } else if (data.status === 'removed') {
            icon.classList.remove('fa-solid');
            icon.classList.add('fa-regular');
            btnElement.title = 'Add to Favourites';
            if (window.userFavourites) {
                window.userFavourites = window.userFavourites.filter(t => t !== trainNo);
            }
        } else {
            console.error(data.error);
        }
    } catch (err) {
        console.error("Error toggling favourite:", err);
        alert("Could not update favourite. Please try again.");
    }
}

>>>>>>> old-repo/main
