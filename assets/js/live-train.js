window._cancelledRowsData = [];
window.liveTrainErrorDisplayed = false;

// Function to update current time
function updateCurrentTime() {
  const now = new Date();
  const timeString = now.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
<<<<<<< HEAD
    hour12: false
=======
    hour12: true
>>>>>>> old-repo/main
  });
  const timeEl = document.getElementById('currentTime');
  if (timeEl) {
    timeEl.textContent = timeString;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  livetrain("show");

  setInterval(() => {
    livetrain("hide");
<<<<<<< HEAD
  }, 30000);
=======
  }, 5000);
>>>>>>> old-repo/main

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

  // Initialize and update time
  updateCurrentTime();
  setInterval(updateCurrentTime, 1000);

  loadCancelledInLiveSection();
  setInterval(() => {
    loadCancelledInLiveSection();
  }, 60000);

  // MutationObserver for tbody to reinject cancelled rows
  let _observing = false;
  const tbody = document.getElementById('live_train_tbody');

  const _observer = new MutationObserver((mutations) => {
    const liveTrainChanged = mutations.some(m => {
      return Array.from(m.removedNodes).some(n => n.nodeType === 1 && !n.classList.contains('cancelled-row-injected')) ||
        Array.from(m.addedNodes).some(n => n.nodeType === 1 && !n.classList.contains('cancelled-row-injected'));
    });

    if (liveTrainChanged) {
      _observer.disconnect();
      _observing = false;
      reinjectCancelledRows();
      if (tbody) {
        _observer.observe(tbody, { childList: true });
        _observing = true;
      }
    }
  });

  setTimeout(() => {
    if (tbody && !_observing) {
      _observer.observe(tbody, { childList: true });
      _observing = true;
    }
  }, 1000);

  // Floating WhatsApp Button action
  const floatingWhatsappBtn = document.getElementById('floating-whatsapp-btn');
  if (floatingWhatsappBtn) {
    floatingWhatsappBtn.addEventListener('click', (e) => {
      e.preventDefault();
<<<<<<< HEAD
      const phone = "919363411522";
=======
      const phone = "919176075757";
>>>>>>> old-repo/main
      const message = "Hi, I have a query/complaint regarding Hylites MMTS.";
      const waUrl = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;

      let isCordovaActive = false;
      try {
        if (typeof isCordova !== 'undefined' && isCordova === true) {
          isCordovaActive = true;
        }
      } catch (err) {
        isCordovaActive = false;
      }

      if (isCordovaActive) {
        window.postMessage({
          action: "openInBrowser",
          url: waUrl
        }, "*");
      } else {
        window.open(waUrl, '_blank');
      }
    });
  }
<<<<<<< HEAD
=======

>>>>>>> old-repo/main
});

function timeToMinutes(timeStr) {
  if (!timeStr || timeStr === '-') return null;
  const parts = timeStr.split(':');
  if (parts.length < 2) return null;
  return parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10);
}

async function loadCancelledInLiveSection() {
  try {
    const listResponse = await fetch("api/cancelled_trains.php?type=list");
    if (!listResponse.ok) return;
    const jsonData = await listResponse.json();
    if (!Array.isArray(jsonData)) return;

    let today = new Date();
    let todayStr = today.getFullYear() + '-' + String(today.getMonth() + 1).padStart(2, '0') + '-' + String(today.getDate()).padStart(2, '0');
    let nowMinutes = today.getHours() * 60 + today.getMinutes();

    let todayTrains = [];
    for (const record of jsonData) {
      if (record.date === todayStr && Array.isArray(record.trains)) {
        todayTrains = todayTrains.concat(record.trains);
      }
    }

    if (todayTrains.length === 0) {
      window._cancelledRowsData = [];
      return;
    }

    const detailPromises = todayTrains.map(trainNo => {
      return fetch(`api/cancelled_trains.php?type=details&train_no=${trainNo}`)
        .then(r => r.ok ? r.json() : null)
        .then(trainData => {
          if (!trainData) return null;
          let fromTo = '-', lastStn = '-', depTime = '-', lastArrTime = '-';

          if (trainData.details) {
            fromTo = (trainData.details.startstn || '-') + ' - ' + (trainData.details.endstn || '-');
          }
          if (trainData.routes && trainData.routes.length > 0) {
            depTime = trainData.routes[0].DT || '-';
            let lastRoute = trainData.routes[trainData.routes.length - 1];
            lastStn = lastRoute.StnCode || '-';
            lastArrTime = lastRoute.AT || '-';
          }

          let depMin = timeToMinutes(depTime);
          let arrMin = timeToMinutes(lastArrTime);
          if (depMin === null || arrMin === null) return null;

          if (nowMinutes >= (depMin - 60) && nowMinutes <= (arrMin + 60)) {
            return { trainNo, fromTo, lastStn, depTime, routes: trainData.routes || [] };
          }
          return null;
        })
        .catch(() => null);
    });

    const results = await Promise.all(detailPromises);
    window._cancelledRowsData = results.filter(r => r !== null);
    reinjectCancelledRows();
  } catch (error) {
    console.error("Error loading cancelled trains:", error);
  }
}

function reinjectCancelledRows() {
  if (!window._cancelledRowsData || window._cancelledRowsData.length === 0) return;

  const tbody = document.getElementById('live_train_tbody');
  if (!tbody) return;

  const liveTrainTabHide = document.getElementById("live_train_tab_hide");
  const noData = document.getElementById("no_data_found_live_train");

<<<<<<< HEAD
  if (liveTrainTabHide) liveTrainTabHide.style.display = "flex";
=======
  if (liveTrainTabHide) liveTrainTabHide.style.display = "block";
>>>>>>> old-repo/main
  if (noData) noData.innerHTML = "";

  const existingInjected = document.querySelectorAll('#live_train_tbody .cancelled-row-injected');
  existingInjected.forEach(node => node.remove());

  const spinner = tbody.querySelector('.spinner');
  if (spinner) {
    const tr = spinner.closest('tr');
    if (tr) tr.remove();
  }

  let sno = tbody.querySelectorAll('tr:not(.cancelled-row-injected)').length + 1;

  window._cancelledRowsData.forEach((row, idx) => {
    const tr = document.createElement('tr');
    tr.className = 'cancelled-row-injected cancelled-row-style';
    tr.style.cursor = 'pointer';
    tr.onclick = () => openCancelledRouteModal(idx);

    tr.innerHTML = `
      <td>${sno++}</td>
      <td style="color:var(--primary-color); font-weight:700;">${row.trainNo}</td>
      <td>${row.fromTo}</td>
      <td>${row.lastStn.toLowerCase().replace(/\b\w/g, c => c.toUpperCase())}</td>
      <td>${row.depTime}</td>
      <td><span class="cancelled-badge-style">&#10005;&nbsp;Cancelled</span></td>
    `;
    tbody.appendChild(tr);
  });
}

function openCancelledRouteModal(idx) {
  const row = window._cancelledRowsData[idx];
  if (!row) return;
  const routes = row.routes;
  document.getElementById('cancelRouteModalTitle').textContent = `Train ${row.trainNo} (${row.fromTo})`;

  let html = `<div style="font-family:'Poppins',sans-serif;">
    <div style="background:#dc2626;color:#fff;text-align:center;padding:6px 12px;border-radius:8px;font-weight:700;margin-bottom:14px;font-size:0.95em;">&#10005; This Train is CANCELLED Today</div>
    <table style="width:100%;border-collapse:collapse;font-size:0.88em;">
    <thead><tr style="background:#b81c81;color:#fff;">
      <th style="padding:7px 6px;text-align:left;">#</th>
      <th style="padding:7px 6px;text-align:left;">Station</th>
      <th style="padding:7px 6px;text-align:center;">Arr</th>
      <th style="padding:7px 6px;text-align:center;">Dep</th>
    </tr></thead><tbody>`;

  if (routes && routes.length > 0) {
    routes.forEach((stn, i) => {
      const isFirst = (i === 0), isLast = (i === routes.length - 1);
      const bg = isFirst ? '#fdf5f9' : (i % 2 === 0 ? '#fff' : '#fafafa');
      html += `<tr style="background:${bg};border-bottom:1px solid #f0e0ea;">
        <td style="padding:6px 6px;color:#999;">${i + 1}</td>
        <td style="padding:6px 6px;font-weight:${isFirst || isLast ? '700' : '500'};color:#333;">${stn.nth || '-'}</td>
        <td style="padding:6px 6px;text-align:center;color:#555;">${isFirst ? '<span style="color:#16a34a;font-size:0.82em;">Start</span>' : (stn.AT || '-')}</td>
        <td style="padding:6px 6px;text-align:center;color:#555;">${isLast ? '<span style="color:#dc2626;font-size:0.82em;">End</span>' : (stn.DT || '-')}</td>
      </tr>`;
    });
  } else {
    html += `<tr><td colspan="4" style="text-align:center;padding:20px;color:#999;">No route data available</td></tr>`;
  }
  html += `</tbody></table></div>`;
  document.getElementById('cancelRouteModalBody').innerHTML = html;
  document.getElementById('cancelRouteModalOverlay').style.display = 'flex';
}

function closeCancelledRouteModal() {
  document.getElementById('cancelRouteModalOverlay').style.display = 'none';
}

async function livetrain(tag) {
  const allTable = document.getElementById('alltable');
  const liveTable = document.getElementById('livetable');
  const liveTrainTabHide = document.getElementById("live_train_tab_hide");
  const noData = document.getElementById("no_data_found_live_train");
  const tbody = document.getElementById("live_train_tbody");

  if (allTable) allTable.style.display = "none";
  if (liveTable) liveTable.style.display = "table"; // It's a table element

  if (tag === "show") {
    window.liveTrainErrorDisplayed = false;
<<<<<<< HEAD
    liveTrainTabHide.style.display = "flex";
=======
    liveTrainTabHide.style.display = "block";
>>>>>>> old-repo/main
    tbody.innerHTML = `<tr>
      <td colspan="7" style="text-align:center; padding: 30px;">
        <div class="spinner" style="width: 20px; height: 20px; border-width: 2px; border-top-color: var(--primary-color); margin: 0 auto 10px;"></div>
        Fetching updates...
      </td>
    </tr>`;
  }
  noData.innerHTML = "";

  try {
    const apiCandidates = [
<<<<<<< HEAD
      `${window.location.origin}/api/livetrain_data.php`,
      "/api/livetrain_data.php",
      "api/livetrain_data.php",
      "./api/livetrain_data.php"
=======
      "api/livetrain_data.php"
>>>>>>> old-repo/main
    ];

    let data = null;
    let lastFetchError = null;

    for (const endpoint of apiCandidates) {
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const attemptResponse = await fetch(endpoint, {
            method: "GET",
            cache: "no-store"
          });

          if (!attemptResponse.ok) {
            throw new Error(`Network response was not ok (${attemptResponse.status})`);
          }

          const raw = await attemptResponse.text();
          const normalizedRaw = raw.trim();

          // Some hosts return an HTML 404 page with HTTP 200; treat that as an endpoint failure.
          if (!normalizedRaw || normalizedRaw.startsWith("<")) {
            throw new Error("Live train API returned HTML instead of JSON");
          }

          const parsed = JSON.parse(normalizedRaw);
          if (!parsed || typeof parsed !== "object") {
            throw new Error("Invalid API payload");
          }

          data = parsed;
          break;
        } catch (fetchError) {
          lastFetchError = fetchError;
        }
      }

      if (data) break;
    }

    if (!data) {
      throw lastFetchError || new Error("Failed to reach live train API");
    }

    // Reset error flag on successful fetch
    window.liveTrainErrorDisplayed = false;

    data = Object.fromEntries(Object.entries(data).filter(([key, value]) => value !== null));
    const matchingTrainNumber = [];
    for (const trainNumber in data) {
      if (data.hasOwnProperty(trainNumber)) {
        matchingTrainNumber.push(data[trainNumber]);
      }
    }

    if (matchingTrainNumber.length !== 0) {
<<<<<<< HEAD
      liveTrainTabHide.style.display = "flex";
=======
      liveTrainTabHide.style.display = "block";
>>>>>>> old-repo/main
      tbody.innerHTML = "";
      let result = 0;
      let anyCancelledTrainExists = false;
      let anyTerminatedTrainExists = false;

      const storedData = localStorage.getItem("trainStatus");
      const trainStatusList = storedData ? JSON.parse(storedData).map(s => s.toLowerCase().trim()) : [];

      matchingTrainNumber.forEach(d => {
        if (!d || !d.details || !Array.isArray(d.routes) || d.routes.length === 0) return;

        const trainNumber = d.details.trainnumber.toString().trim();
        let isCancelled = trainStatusList.some(status => status === `${trainNumber} - cancelled`);
        let isTerminated = trainStatusList.some(status => status === `${trainNumber} - terminated`);

        if (isCancelled) anyCancelledTrainExists = true;
        if (isTerminated) anyTerminatedTrainExists = true;

        let arrivalIndex = d.routes.findIndex(routeItem => routeItem && routeItem.nth === d.details.laststn);
        let ATValue = arrivalIndex !== -1 ? d.routes[arrivalIndex].EDT : "-";
        let schDTValue = arrivalIndex !== -1 ? d.routes[arrivalIndex].DT : "-";

        const rtlt = (d.details.RTLT || "-").toString();
        const rtltLower = rtlt.toLowerCase();
        let isFirstStationEarly = (arrivalIndex <= 0 && rtltLower.includes("early"));

        let RTLTHtml = "";
        if (isCancelled) {
          RTLTHtml = `<span class="text-danger" style="color:#dc2626; font-weight:bold;">CANCELLED</span>`;
        } else if (isTerminated) {
          RTLTHtml = `<span class="text-danger" style="color:#dc2626; font-weight:bold;">TERMINATED</span>`;
        } else if (isFirstStationEarly) {
          RTLTHtml = `<span class="text-success" style="color:#16a34a;">YTS / ${d.details.RTLT}</span>`;
        } else if (rtlt === "-") {
          const departureTime = d.routes[0]?.DT;
          if (departureTime) {
            const [depHours, depMinutes] = departureTime.split(":").map(Number);
            const scheduledDeparture = new Date();
            scheduledDeparture.setHours(depHours, depMinutes, 0, 0);

            if (new Date() >= scheduledDeparture) {
              const delayMinutes = Math.floor((new Date() - scheduledDeparture) / 60000);
              if (delayMinutes > 0) {
                const hours = Math.floor(delayMinutes / 60);
                const minutes = delayMinutes % 60;
                let delayText = hours > 0 ? `${hours}h ${minutes > 0 ? minutes + "m" : ""}` : `${minutes}m`;
                RTLTHtml = `<span class="text-danger" style="color:#dc2626;">YTS / ${delayText}</span>`;
              } else {
                RTLTHtml = `<span class="text-success" style="color:#16a34a;">YTS</span>`;
              }
            } else {
              RTLTHtml = `<span class="text-success" style="color:#16a34a;">YTS</span>`;
            }
          } else {
            RTLTHtml = `<span class="text-success" style="color:#16a34a;">YTS</span>`;
          }
        } else if (rtlt === "0 mins") {
          RTLTHtml = `<span class='text-success' style="color:#16a34a;">RT</span>`;
        } else if (rtltLower.includes("early") || rtlt.includes("Time")) {
          RTLTHtml = `<span class='text-success' style="color:#16a34a;">${rtlt}</span>`;
        } else {
          RTLTHtml = `<span class="text-danger" style="color:#dc2626;">${rtlt}</span>`;
        }

        if (isCancelled || isTerminated || (d.details.islive === "true" || d.details.islive === true)) {
          result++;
          const tr = document.createElement('tr');
          tr.style.cursor = 'pointer';

          tr.onclick = () => {
            localStorage.setItem("trainno", trainNumber);
<<<<<<< HEAD
            window.location.href = "trainTrack.html";
          };

=======
            window.location.href = "trainTrack.php";
          };

          const isFav = window.userFavourites && window.userFavourites.includes(trainNumber);
>>>>>>> old-repo/main
          tr.innerHTML = `
            <td>${result}</td>
            <td style="color:var(--primary-color); font-weight:600;">${trainNumber}</td>
            <td>${d.details.startstn} - ${d.details.endstn}</td>
            <td>${d.details.laststn}</td>
            <td>${ATValue}</td>
<<<<<<< HEAD
            <td>${RTLTHtml}</td>
=======
            <td style="text-align: center;">
              ${RTLTHtml}
              <br>
              <button onclick="toggleFavourite(event, this, '${trainNumber}', '${d.details.startstn} - ${d.details.endstn}')" style="background:none; border:none; color:#e44997; font-size:13px; cursor:pointer; margin-top:5px; padding:5px; outline:none;" title="${isFav ? 'Remove from Favourites' : 'Add to Favourites'}">
                <i class="${isFav ? 'fa-solid' : 'fa-regular'} fa-heart"></i>
              </button>
            </td>
>>>>>>> old-repo/main
          `;
          tbody.appendChild(tr);
        }
      });

      if (!anyCancelledTrainExists && !anyTerminatedTrainExists && result === 0) {
        if (window._cancelledRowsData && window._cancelledRowsData.length > 0) {
<<<<<<< HEAD
          liveTrainTabHide.style.display = "flex";
          noData.innerHTML = "";
          reinjectCancelledRows();
        } else {
          liveTrainTabHide.style.display = "flex";
=======
          liveTrainTabHide.style.display = "block";
          noData.innerHTML = "";
          reinjectCancelledRows();
        } else {
          liveTrainTabHide.style.display = "block";
>>>>>>> old-repo/main
          tbody.innerHTML = `
            <tr class="no-data-row">
              <td colspan="7"><span class="animated-no-data">Currently No Live Trains Available</span></td>
            </tr>
          `;
          noData.innerHTML = "";
        }
      }
    } else {
      tbody.innerHTML = "";
      if (window._cancelledRowsData && window._cancelledRowsData.length > 0) {
<<<<<<< HEAD
        liveTrainTabHide.style.display = "flex";
        noData.innerHTML = "";
        reinjectCancelledRows();
      } else {
        liveTrainTabHide.style.display = "flex";
=======
        liveTrainTabHide.style.display = "block";
        noData.innerHTML = "";
        reinjectCancelledRows();
      } else {
        liveTrainTabHide.style.display = "block";
>>>>>>> old-repo/main
        tbody.innerHTML = `
          <tr class="no-data-row">
            <td colspan="7"><span class="animated-no-data">Currently No Live Trains Available</span></td>
          </tr>
        `;
        noData.innerHTML = "";
      }
    }
  } catch (error) {
    console.error("Error fetching live trains:", error);
<<<<<<< HEAD
    liveTrainTabHide.style.display = "flex";
=======
    liveTrainTabHide.style.display = "block";
>>>>>>> old-repo/main

    if (window.liveTrainErrorDisplayed) {
      // Avoid blinking: do not rewrite HTML if error is already showing
      return;
    }

<<<<<<< HEAD
    window.liveTrainErrorDisplayed = true; 
=======
    window.liveTrainErrorDisplayed = true;
>>>>>>> old-repo/main
    const isOffline = !navigator.onLine;
    let cardHTML = "";

    if (isOffline) {
      cardHTML = createErrorCardHTML({
        title: "Connection Lost",
        message: "You are currently offline. Please check your cellular network or Wi-Fi settings and try again.",
        isOffline: true,
        retryCallback: "livetrain('show')"
      });
    } else {
      cardHTML = createErrorCardHTML({
        title: "Unable to Retrieve Live Status",
        message: "The live tracking server is currently unreachable. Please check your internet connection or try again later.",
        isOffline: false,
        retryCallback: "livetrain('show')"
      });
    }

    tbody.innerHTML = `<tr><td colspan="7" style="padding:0; border:none;">${cardHTML}</td></tr>`;
    noData.innerHTML = "";
  } finally {
    hideLoader();
  }
}
<<<<<<< HEAD
=======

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
