// from-to.js

document.addEventListener('DOMContentLoaded', () => {
    var forlive = localStorage.getItem("trainliveorall");
    var f = localStorage.getItem("from");
    var t = localStorage.getItem("to");
    var ft = localStorage.getItem("from-standard");
    var tt = localStorage.getItem("to-standard");
    
    document.getElementById("ui-from-stn").textContent = f || "---";
    document.getElementById("ui-to-stn").textContent = t || "---";

    fetchAndRenderTrains(f, t, ft, tt, forlive);
});

function GetTrainDetails(train_no) {
    localStorage.setItem("trainno", train_no);
    window.location.href = "trainTrack.html";
}

function renderDays(d, dayList) {
    if(!d.routes || !d.routes[0] || !d.routes[0].days) return "-";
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
        var arrivalTimeA = rowA.cells[2].textContent; 
        var arrivalTimeB = rowB.cells[2].textContent; 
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
    
    noData.innerHTML = "";
    tableHide.style.display = "flex";
    
    tbody.innerHTML = `
      <tr>
        <td class="loading-cell" colspan="5" style="padding: 40px 20px;">
          <div class="loader" style="width: 32px; height: 32px; border-width: 3px; margin: 0 auto 12px;"></div>
          <div style="font-size: 13px; color: var(--primary-color); font-weight: 600; letter-spacing: 0.3px;">Searching Local Trains...</div>
        </td>
      </tr>
    `;

    if(typeof fromto === "undefined" || !from || !to) {
        tableHide.style.display = "none";
        
        const cardHTML = createErrorCardHTML({
            title: "No Station Selected",
            message: "Please choose your origin and destination stations on the Search page to view live train availability.",
            isInfo: true,
            iconClass: "fa-solid fa-route",
            buttonText: "Select Stations",
            buttonIcon: "fa-solid fa-magnifying-glass",
            retryCallback: "window.location.href = 'search-from-to.html'"
        });
        
        noData.innerHTML = cardHTML;
        return;
    }

    const dayArr = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

    fromto(apiUrl, from, to).then((matchingTrainNumber) => {
        if (matchingTrainNumber && matchingTrainNumber.length > 0) {
            tableHide.style.display = "flex";
            let html = "";
            let sNo = 1;
            
            matchingTrainNumber.forEach(function (d, v) {
                if(!d.details || !d.routes) return;

                const index2 = d.routes.findIndex(routeItem => from === routeItem.StnCode);
                const ATValue2 = index2 !== -1 ? d.routes[index2].DT : "-";

                const index3 = d.routes.findIndex(routeItem => to === routeItem.StnCode);
                const ATValue3 = index3 !== -1 ? d.routes[index3].AT : "-";

                let pass = true;

                // Time filter if set
                if (from_std && to_std && from_std.trim() !== "" && to_std.trim() !== "") {
                    // Retaining original logic
                    let routeIndexForFilter = (type === "forshowtrain") ? 1 : 0; 
                    if(d.routes[routeIndexForFilter]) {
                       if (!(d.routes[routeIndexForFilter].AT >= from_std && d.routes[routeIndexForFilter].DT <= to_std)) {
                           pass = false; 
                       }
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
                
                if (pass) {
                    html += `
                        <tr style="cursor:pointer;" onclick="GetTrainDetails('${d.details.trainnumber}')">
                            <td>${sNo++}</td>
                            <td style="color:var(--primary-color); font-weight:600;">${d.details.trainnumber}</td>
                            <td>${ATValue2}</td>
                            <td>${ATValue3}</td>
                            <td>${renderDays(d, dayArr)}</td>
                        </tr>
                    `;
                }
            });
            
            tbody.innerHTML = html;
            sortRows();
            
            // Rewrite S.No. properly after sort
            var rows = Array.from(tbody.querySelectorAll("tr"));
            rows.forEach((row, idx) => {
                row.cells[0].textContent = idx + 1;
            });

            if(sNo === 1) {
                tableHide.style.display = "none";
                const cardHTML = createErrorCardHTML({
                    title: "No Trains Found",
                    message: `No active MMTS local trains are currently scheduled or running between ${from || 'selected stations'} and ${to || 'destination'}.`,
                    isInfo: true,
                    iconClass: "fa-solid fa-train-subway",
                    buttonText: "Search Another Route",
                    buttonIcon: "fa-solid fa-magnifying-glass",
                    retryCallback: "window.location.href = 'search-from-to.html'"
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
                retryCallback: "window.location.href = 'search-from-to.html'"
            });
            noData.innerHTML = cardHTML;
        }
    }).catch((err) => {
        tableHide.style.display = "flex";
        
        const isOffline = !navigator.onLine;
        let cardHTML = "";
        const retryCall = `fetchAndRenderTrains('${from || ''}', '${to || ''}', '${from_std || ''}', '${to_std || ''}', '${type || ''}')`;
        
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
        
        tbody.innerHTML = `<tr><td colspan="5" style="padding:0; border:none;">${cardHTML}</td></tr>`;
        noData.innerHTML = "";
        console.error(err);
    });
}
