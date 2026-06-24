window.cancelTrainErrorDisplayed = false;

$(document).ready(function () {
    const today = new Date();
    const dateEl = document.getElementById("todayDate");
    if (dateEl) {
        dateEl.innerText = today.toLocaleDateString('en-IN', {
            weekday: 'long',
            day: '2-digit',
            month: 'long',
            year: 'numeric'
        });
    }
    
    // Initialize and update current time
    updateCurrentTime();
    setInterval(updateCurrentTime, 1000); // Update every second
    
    loadCancelledTrains();
});

function updateCurrentTime() {
    const now = new Date();
    const timeEl = document.getElementById("currentTime");
    if (timeEl) {
        timeEl.innerText = now.toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
<<<<<<< HEAD
            hour12: false
=======
            hour12: true
>>>>>>> old-repo/main
        });
    }
}

async function loadCancelledTrains() {
    try {
        window.cancelTrainErrorDisplayed = false;
        let response = await fetch("api/cancelled_trains.php?type=list");
        if (!response.ok) throw new Error("Failed to load cancelled train JSON");

        let jsonData = await response.json();

        // Check if the response contains an error from the proxy
        if (jsonData.error) {
            console.error("Proxy Error:", jsonData.error);
            
            if (window.cancelTrainErrorDisplayed) return;
            window.cancelTrainErrorDisplayed = true;
            
            const cardHTML = createErrorCardHTML({
                title: "Service Unavailable",
                message: jsonData.error || "The proxy server is unable to fetch the cancelled trains schedules.",
                isOffline: false,
                retryCallback: "loadCancelledTrains()"
            });
            $("#cancel_train_tbody").html(`<tr><td colspan="6" style="padding:0; border:none;">${cardHTML}</td></tr>`);
            return;
        }

        // Ensure we have an array to iterate over
        let records = Array.isArray(jsonData) ? jsonData : [];
        if (records.length === 0) {
            const successCardHTML = `
                <div class="empty-state py-4 text-center" style="display: block; border: none; background: transparent; box-shadow: none;">
                    <i class="fa-solid fa-circle-check cancel-success-icon" style="font-size: 3rem; color: #22c55e; margin-bottom: 15px;"></i>
                    <h3 class="cancel-success-title" style="font-size: 1.2rem; margin-bottom: 8px; font-weight: 600; color: var(--text-main, #334155);">All Trains On Time</h3>
                    <p class="cancel-success-text" style="font-size: 0.9rem; color: var(--text-muted, #64748b); margin: 0 auto; max-width: 320px;">No services are cancelled at this moment. Everything is running on schedule!</p>
                </div>
            `;
            $("#cancel_train_tbody").html(`<tr><td colspan="6" style="padding: 20px 0; border: none; background: transparent;">${successCardHTML}</td></tr>`);
            $("#canceltable_container").show();
            $("#no_cancelled_trains_msg").hide();
            return;
        }

        let $tbody = $("#cancel_train_tbody");
        let promises = [];

        for (let record of records) {
            let dateStr = record.date || "";
            let day = record.day || "-";
            let dateDay = `${dateStr}`;

            if (dateStr && typeof dateStr === 'string') {
                if (dateStr.includes('-')) {
                    let parts = dateStr.split('-');
                    if (parts[0].length === 4) {
                        dateDay = `${parts[2]}/${parts[1]}/${parts[0]}`;
                    }
                }
            }

            let trains = Array.isArray(record.trains) ? record.trains : [];

            for (let trainNumber of trains) {
                let p = fetchTrainDetails(trainNumber).then(trainData => {
                    let startStn = "-";
                    let endStn = "-";
                    let depTime = "--:--";

                    if (trainData && trainData.details) {
                        startStn = trainData.details.startstn || "-";
                        endStn = trainData.details.endstn || "-";
                    }
                    if (trainData && trainData.routes && trainData.routes.length > 0) {
                        depTime = trainData.routes[0].DT || "--:--";
                    }

                    return {
                        dateDay: dateDay,
                        day: day,
                        trainNumber: trainNumber,
                        fromTo: `${startStn} - ${endStn}`,
                        depTime: depTime
                    };
                }).catch(err => {
                    console.error(`Error processing train ${trainNumber}:`, err);
                    return {
                        dateDay: dateDay,
                        trainNumber: trainNumber,
                        fromTo: "Error Fetching Info",
                        depTime: "--:--"
                    };
                });
                promises.push(p);
            }
        }

        let results = await Promise.all(promises);

        // Reset error flag on success
        window.cancelTrainErrorDisplayed = false;
        
        $tbody.empty();

        if (results.length === 0) {
            const successCardHTML = `
                <div class="empty-state py-4 text-center" style="display: block; border: none; background: transparent; box-shadow: none;">
                    <i class="fa-solid fa-circle-check cancel-success-icon" style="font-size: 3rem; color: #22c55e; margin-bottom: 15px;"></i>
                    <h3 class="cancel-success-title" style="font-size: 1.2rem; margin-bottom: 8px; font-weight: 600; color: var(--text-main, #334155);">All Trains On Time</h3>
                    <p class="cancel-success-text" style="font-size: 0.9rem; color: var(--text-muted, #64748b); margin: 0 auto; max-width: 320px;">No services are cancelled at this moment. Everything is running on schedule!</p>
                </div>
            `;
            $("#cancel_train_tbody").html(`<tr><td colspan="6" style="padding: 20px 0; border: none; background: transparent;">${successCardHTML}</td></tr>`);
            $("#canceltable_container").show();
            $("#no_cancelled_trains_msg").hide();
        } else {
            let sno = 1;
            results.forEach(res => {
                let tr = `
                <tr>
                    <td>${sno++}</td>
                    <td>${res.dateDay}<br><span style="font-size:0.75rem; color:#64748b;">${res.day}</span></td>
                    <td style="color:var(--primary-color); font-weight:600;">${res.trainNumber}</td>
                    <td>${res.fromTo}</td>
                    <td>${res.depTime}</td>
                    <td><span style="color:#dc2626; font-weight:700; background:#fee2e2; padding:2px 8px; border-radius:12px; font-size:0.82em;">&#10005; Cancelled</span></td>
                </tr>`;
                $tbody.append(tr);
            });
            $("#canceltable_container").show();
            $("#no_cancelled_trains_msg").hide();
        }

    } catch (error) {
        console.error("Error fetching cancelled trains:", error);
        
        if (window.cancelTrainErrorDisplayed) return;
        window.cancelTrainErrorDisplayed = true;
        
        const isOffline = !navigator.onLine;
        let cardHTML = "";
        const retryCall = "loadCancelledTrains()";
        
        if (isOffline) {
            cardHTML = createErrorCardHTML({
                title: "Connection Lost",
                message: "You are currently offline. Please check your cellular network or Wi-Fi settings and try again.",
                isOffline: true,
                retryCallback: retryCall
            });
        } else {
            cardHTML = createErrorCardHTML({
                title: "Failed to Fetch Cancelled Trains",
                message: "The cancelled trains database is currently unreachable. Please check your internet connection or try again later.",
                isOffline: false,
                retryCallback: retryCall
            });
        }
        
        $("#cancel_train_tbody").html(`<tr><td colspan="6" style="padding:0; border:none;">${cardHTML}</td></tr>`);
    }
}

async function fetchTrainDetails(trainNumber) {
    try {
        let response = await fetch("api/cancelled_trains.php?type=details&train_no=" + trainNumber);
        if (response.ok) {
            let text = await response.text();
            try {
                return JSON.parse(text);
            } catch (e) {
                console.warn(`Details for ${trainNumber} is not valid JSON:`, text);
                return null;
            }
        }
    } catch (error) {
        console.error("Fetch Exception for train " + trainNumber, error);
    }
    return null;
}

// Jingle logic gracefully delegated to index.js framework globally
