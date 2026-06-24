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
    loadCancelledTrains();
});

async function loadCancelledTrains() {
    console.log("Starting to load cancelled trains...");
    try {
        console.log("Fetching list from proxy_cancelled.php...");
        let response = await fetch("api/cancelled_trains.php?type=list");
        if (!response.ok) throw new Error("Failed to load cancelled train JSON");

        let jsonData = await response.json();
        console.log("Cancelled Trains List Result:", jsonData);

        // Check if the response contains an error from the proxy
        if (jsonData.error) {
            console.error("Proxy Error:", jsonData.error);
            $("#cancel_train_tbody").html(`<tr><td colspan="6" class="text-center text-danger py-4"><i class="fa-solid fa-triangle-exclamation me-1"></i> ${jsonData.error}</td></tr>`);
            return;
        }

        // Ensure we have an array to iterate over
        let records = Array.isArray(jsonData) ? jsonData : [];
        if (records.length === 0) {
            $("#canceltable_container").hide();
            $("#no_cancelled_trains_msg").show();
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
                console.log(`Fetching details for train: ${trainNumber}`);
                let p = fetchTrainDetails(trainNumber).then(trainData => {
                    console.log(`Received details for ${trainNumber}:`, trainData);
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
        console.log("Final Processed Results:", results);

        $tbody.empty();

        if (results.length === 0) {
            $("#canceltable_container").hide();
            $("#no_cancelled_trains_msg").show();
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
        $("#cancel_train_tbody").html(`<tr><td colspan="6" class="text-center text-danger py-4">Error loading data. Please try again.</td></tr>`);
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
