function handleSearch(query) {
    if (typeof getStationDetails === "function") {
        getStationDetails().then((stations) => {
            const matchingStations = Object.entries(stations).filter(([key, value]) =>
                key.toLowerCase().includes(query.toLowerCase()) || value.toLowerCase().includes(query.toLowerCase())
            );

            const searchResultsElement = document.getElementById("researchResult");
            searchResultsElement.innerHTML = "";

            if (matchingStations.length > 0 && query.length > 0) {
                matchingStations.forEach(([key, stationName]) => {
                    const resultItem = document.createElement("li");
                    resultItem.classList.add("resultItem");
                    resultItem.textContent = `${stationName} - ${key}`;
                    resultItem.addEventListener("click", () =>
                        selectStation(stationName + " - " + key)
                    );
                    searchResultsElement.appendChild(resultItem);
                });

                searchResultsElement.style.display = "block";
            } else {
                searchResultsElement.style.display = "none";
            }
        });
    }
}

function selectStation(stationCode) {
    const searchInput = document.getElementById("fromst");
    if (searchInput) {
        searchInput.value = stationCode;
        document.getElementById("researchResult").style.display = "none";
    }
}

function handleSearch123(query) {
    if (typeof getStationDetails === "function") {
        getStationDetails().then((stations) => {
            const matchingStations = Object.entries(stations).filter(([key, value]) =>
                key.toLowerCase().includes(query.toLowerCase()) || value.toLowerCase().includes(query.toLowerCase())
            );

            const searchResultsElement = document.getElementById("researchResult123");
            searchResultsElement.innerHTML = "";

            if (matchingStations.length > 0 && query.length > 0) {
                matchingStations.forEach(([key, stationName]) => {
                    const resultItem = document.createElement("li");
                    resultItem.classList.add("resultItem");
                    resultItem.textContent = `${stationName} - ${key}`;
                    resultItem.addEventListener("click", () =>
                        selectStation123(stationName + " - " + key)
                    );
                    searchResultsElement.appendChild(resultItem);
                });

                searchResultsElement.style.display = "block";
            } else {
                searchResultsElement.style.display = "none";
            }
        });
    }
}

function selectStation123(stationCode) {
    const searchInput = document.getElementById("tost");
    if (searchInput) {
        searchInput.value = stationCode;
        document.getElementById("researchResult123").style.display = "none";
    }
}

function swapStation() {
    var fromOne = document.getElementById("fromst").value;
    var toOne = document.getElementById("tost").value;
    document.getElementById("fromst").value = toOne;
    document.getElementById("tost").value = fromOne;
}

function showmap() {
<<<<<<< HEAD
    window.location.href = "map.html";
=======
    window.location.href = "map.php";
>>>>>>> old-repo/main
}

function showtrainfromandto() {
    localStorage.setItem("trainliveorall", "forshowtrain");
    var from123 = document.getElementById("fromst").value;
    var to123 = document.getElementById("tost").value;

    if (from123 == '' || to123 == '') {
        showToast('Please select both Source and Destination stations!', 'error');
    } else {
        var from_standard = document.getElementById("from-standard").value;
        var to_standard = document.getElementById("to-standard").value;
        var from = from123.includes(" - ") ? from123.trim().split(" - ")[1] : from123;
        var to = to123.includes(" - ") ? to123.trim().split(" - ")[1] : to123;
        
        if(!from || !to){
             showToast('Invalid station format! Please select from the autocomplete list.', 'error');
             return;
        }

        localStorage.setItem("from", from);
        localStorage.setItem("to", to);
        localStorage.setItem("from-standard", from_standard);
        localStorage.setItem("to-standard", to_standard);
<<<<<<< HEAD
        window.location.href = "from-to.html"; 
=======
        window.location.href = "from-to.php"; 
>>>>>>> old-repo/main
    }
}

function fromandto_forlivetrain() {
    localStorage.setItem("trainliveorall", "forlivetrain");
    var from123 = document.getElementById("fromst").value;
    var to123 = document.getElementById("tost").value;

    if (from123 == '' || to123 == '') {
        showToast('Please select both Source and Destination stations!', 'error');
    } else {
        var from_standard = document.getElementById("from-standard").value;
        var to_standard = document.getElementById("to-standard").value;
        
        var from = from123.includes(" - ") ? from123.trim().split(" - ")[1] : from123;
        var to = to123.includes(" - ") ? to123.trim().split(" - ")[1] : to123;

        if(!from || !to){
             showToast('Invalid station format! Please select from the autocomplete list.', 'error');
             return;
        }

        localStorage.setItem("from", from);
        localStorage.setItem("to", to);
        localStorage.setItem("from-standard", from_standard);
        localStorage.setItem("to-standard", to_standard);
<<<<<<< HEAD
        window.location.href = "from-to.html";
=======
        window.location.href = "from-to.php";
>>>>>>> old-repo/main
    }
}

function fromandto() {
    localStorage.setItem("trainliveorall", "foralltrain");
    var from123 = document.getElementById("fromst").value;
    var to123 = document.getElementById("tost").value;

    if (from123 == '' || to123 == '') {
        showToast('Please select both Source and Destination stations!', 'error');
    } else {
        var from_standard = document.getElementById("from-standard").value;
        var to_standard = document.getElementById("to-standard").value;
        
        var from = from123.includes(" - ") ? from123.trim().split(" - ")[1] : from123;
        var to = to123.includes(" - ") ? to123.trim().split(" - ")[1] : to123;
        
        if(!from || !to){
             showToast('Invalid station format! Please select from the autocomplete list.', 'error');
             return;
        }

        localStorage.setItem("from", from);
        localStorage.setItem("to", to);
        localStorage.setItem("from-standard", from_standard);
        localStorage.setItem("to-standard", to_standard);
<<<<<<< HEAD
        window.location.href = "from-to.html";
=======
        window.location.href = "from-to.php";
>>>>>>> old-repo/main
    }
}

// Close dropdowns if clicked outside
document.addEventListener("click", function(e) {
    if(!e.target.closest(".input-group")) {
        let rs1 = document.getElementById("researchResult");
        let rs2 = document.getElementById("researchResult123");
        if(rs1) rs1.style.display = "none";
        if(rs2) rs2.style.display = "none";
    }
});

/**
 * Switch between Route Planner and Search by Train tabs
 */
function switchSearchTab(tabName) {
    const tabRoute = document.getElementById("tab-route");
    const tabTrain = document.getElementById("tab-train");
    const routeFields = document.getElementById("route-search-fields");
    const trainFields = document.getElementById("train-search-fields");

    if (tabName === "route") {
        if (tabRoute) tabRoute.classList.add("active");
        if (tabTrain) tabTrain.classList.remove("active");
        if (routeFields) routeFields.classList.remove("hidden");
        if (trainFields) trainFields.classList.add("hidden");
    } else if (tabName === "train") {
        if (tabRoute) tabRoute.classList.remove("active");
        if (tabTrain) tabTrain.classList.add("active");
        if (routeFields) routeFields.classList.add("hidden");
        if (trainFields) trainFields.classList.remove("hidden");
    }
}

/**
 * Searches for a train by its number and redirects to the track page if it exists
 */
async function searchByTrainNumber() {
    const trainNoInput = document.getElementById("train-number-input");
    if (!trainNoInput) return;
    const trainNo = trainNoInput.value.trim();
    if (!trainNo) {
        showToast('Please enter a train number!', 'error');
        return;
    }

    // Strict validation format
    if (!/^[a-zA-Z0-9_-]+$/.test(trainNo)) {
        showToast('Invalid train number format!', 'error');
        return;
    }

    showLoader();
    try {
        const filename = `${trainNo}.txt`;
        const response = await fetch(`api/traindetails_proxy.php?filename=${encodeURIComponent(filename)}`);
        
        let data = null;
        try {
            data = await response.json();
        } catch (jsonErr) {
            // Handle parsing failure below
        }

        if (!response.ok) {
            hideLoader();
            const errMsg = (data && data.error) ? data.error : 'Train details not available';
            showToast(errMsg, 'error');
            return;
        }

        if (data && data.error) {
            hideLoader();
            showToast(data.error, 'error');
            return;
        }

        // Successfully fetched train details! Store train number and redirect
        localStorage.setItem('trainno', trainNo);
        showToast('Train details loaded! Redirecting...', 'success');
        
        setTimeout(() => {
<<<<<<< HEAD
            window.location.href = 'trainTrack.html';
=======
            window.location.href = 'trainTrack.php';
>>>>>>> old-repo/main
        }, 1000);

    } catch (e) {
        hideLoader();
        showToast('Failed to check train details. Please try again.', 'error');
    }
}
