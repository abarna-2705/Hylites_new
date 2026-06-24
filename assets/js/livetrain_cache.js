<<<<<<< HEAD
const apiUrl = '/api/livetrain_data.php';
=======
const apiUrl = './api/livetrain_data.php';
>>>>>>> old-repo/main

// function findTrainByFromTo(trainData, fromStationCode, toStationCode) {
//     var trains = [];
//     for (const trainNumber in trainData) {
//         if (trainData.hasOwnProperty(trainNumber)) {
//             const train = trainData[trainNumber];
//             const routes = train.routes;
//             let foundFrom = false;
//             let foundTo = false;

//             // Check if fromStationCode and toStationCode are found in the correct order
//             for (const route of routes) {
//                 if (route.StnCode === fromStationCode) {
//                     foundFrom = true;
//                 }
//                 if (route.StnCode === toStationCode) {
//                     foundTo = true;
//                     if (!foundFrom) {
//                         // If toStationCode is found before fromStationCode, break the loop
//                         break;
//                     }
//                 }
//             }

//             // If toStationCode is found before fromStationCode, skip this train
//             if (foundTo && !foundFrom) {
//                 continue;
//             }

//             // If both stations are found in the correct order, add the train to the result
//             if (foundFrom && foundTo) {
//                 trains.push(train);
//             }
//         }
//     }

//     // If no trains found, return "no data found"
//     if (trains.length === 0) {
//         return "no data found";
//     }

//     return trains;
// }


// function findTrainByFromTo(trainData, fromStationCode, toStationCode) {

//     var trains = [];
//     for (const trainNumber in trainData) {
//         
//         if (trainData.hasOwnProperty(trainNumber)) {
//             const train = trainData[trainNumber];
//             const routes = train.routes;

//             let foundFrom = false;
//             let foundTo = false;


//             for (const route of routes) {
//                 if (route.StnCode == fromStationCode) {
//                     foundFrom = true;
//                 }
//                 if (route.StnCode == toStationCode) {
//                     foundTo = true;
//                     if (!foundFrom) {

//                         break;
//                     }
//                 }
//             }


//             if (foundTo && !foundFrom) {
//                 continue;
//             }



//             if (foundFrom && foundTo) {
//                 trains.push(train);
//             }
//             else{
//                 return trains;
//             }

//         }

//     }


//     if (trains.length === 0) {
//         return "no data found";
//     }

//     return trains;
// }

// 5 nov 2024


// function findTrainByFromTo(trainData, fromStationCode, toStationCode) {

//     var trains = [];
//     for (const trainNumber in trainData) {

//         if (trainData.hasOwnProperty(trainNumber)) {
//             const train = trainData[trainNumber];
//             const routes = train.routes;

//             let foundFrom = false;
//             let foundTo = false;


//             for (const route of routes) {
//                 if (route.StnCode == fromStationCode) {
//                     foundFrom = true;
//                 }
//                 if (route.StnCode == toStationCode) {
//                     foundTo = true;
//                     if (!foundFrom) {

//                         break;
//                     }
//                 }
//             }


//             if (foundTo && !foundFrom) {
//                 continue;
//             }



//             if (foundFrom && foundTo) {
//                 trains.push(train);
//             }


//         }

//     }


//     if (trains.length === 0) {
//     }

//     return trains;
// }





//end 5 nov 2024


function findTrainByFromTo(trainData, fromStationCode, toStationCode) {


    var trainData = Object.fromEntries(
        Object.entries(trainData).filter(([key, value]) => value !== null)
    );


    var trains = [];
    for (const trainNumber in trainData) {

        if (trainData.hasOwnProperty(trainNumber)) {
            const train = trainData[trainNumber];
            const routes = train.routes;

            let foundFrom = false;
            let foundTo = false;


            for (const route of routes) {
                if (route.StnCode == fromStationCode) {
                    foundFrom = true;
                }
                if (route.StnCode == toStationCode) {
                    foundTo = true;
                    if (!foundFrom) {

                        break;
                    }
                }
            }


            if (foundTo && !foundFrom) {
                continue;
            }



            if (foundFrom && foundTo) {
                trains.push(train);
            }


        }

    }


    if (trains.length === 0) {

    }

    return trains;
}








function findTrainAtStation(trainData, fromStationCode) {
    var trainData = Object.fromEntries(
        Object.entries(trainData).filter(([key, value]) => value !== null)
    );


    var trains = [];
    for (const trainNumber in trainData) {
        if (trainData.hasOwnProperty(trainNumber)) {
            const train = trainData[trainNumber];
            const routes = train.routes;
            const hasFromStation = routes.some(route => route.StnCode === fromStationCode);

            if (hasFromStation) {
                //return train.details;
                trains.push(train);
            }
        }
    }
    return trains;
}

function findLiveTrain(trainData) {





    var trains = [];
    for (const trainNumber in trainData) {
        if (trainData.hasOwnProperty(trainNumber)) {
            const train = trainData[trainNumber];
            //const details = train.details;
            //if (details && details.islive && details.islive=="true") {

            trains.push(train);
            //}
        }
    }
    return trains;
}
function fromto(apiUrl, from, to) {
    return fetch(apiUrl)
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! Status: ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            const fromStationCode = from;
            const toStationCode = to;
            const matchingTrainNumber = findTrainByFromTo(data, fromStationCode, toStationCode);
            return matchingTrainNumber;
        })
        .catch(error => {
            console.error('Fetch error:', error);
            throw error;
        });
}

function AtStation(apiUrl, stn) {
    return fetch(apiUrl)
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! Status: ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            const stationCode = stn;
            const matchingTrainNumber = findTrainAtStation(data, stationCode);
            return matchingTrainNumber;
        })
        .catch(error => {
            console.error('Fetch error:', error);
            throw error;
        });
}

function getLiveTrains(apiUrl) {
    return fetch(apiUrl)
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! Status: ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            const matchingTrainNumber = findLiveTrain(data);
            return matchingTrainNumber;
        })
        .catch(error => {
            console.error('Fetch error:', error);
            throw error;
        });
}


function getTrainDetails(filename) {
    const apiUrl = `/config/gettraindetails.php?filename=${filename}.txt`;
    return fetch(apiUrl)
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! Status: ${response.status}`);
            }
            return response.text();
        })
        .then(data => {
            return JSON.parse(data);
        })
        .catch(error => {
            console.error('Fetch error:', error);
            throw error;
        });
}

function getStationDetails() {
<<<<<<< HEAD
    const apiUrl = "/config/getStationCodes.php";
=======
    const apiUrl = "./config/getStationCodes.php";
>>>>>>> old-repo/main
    return fetch(apiUrl)
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! Status: ${response.status}`);
            }
            return response.text();
        })
        .then(data => {
            return JSON.parse(data);
        })
        .catch(error => {
            console.error('Fetch error:', error);
            throw error;
        });
}