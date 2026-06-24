<?php
// api/weather_proxy.php
// Proxies requests to Open-Meteo so CSP is not violated (server-to-server call)

header('Content-Type: application/json');
header('Cache-Control: public, max-age=600'); // Cache 10 mins

$lat = isset($_GET['lat']) ? $_GET['lat'] : null;
$lng = isset($_GET['lng']) ? $_GET['lng'] : null;

if (!$lat || !$lng) {
    http_response_code(400);
    echo json_encode(['error' => 'Missing lat/lng parameters']);
    exit;
}

$url = "https://api.open-meteo.com/v1/forecast"
     . "?latitude=" . urlencode($lat)
     . "&longitude=" . urlencode($lng)
     . "&current=temperature_2m,weathercode,windspeed_10m"
     . "&timezone=Asia%2FKolkata";

$ctx = stream_context_create([
    'http' => [
        'method'  => 'GET',
        'timeout' => 10,
        'header'  => "Accept: application/json\r\n"
    ]
]);

$response = @file_get_contents($url, false, $ctx);

if ($response === false) {
    http_response_code(502);
    echo json_encode(['error' => 'Failed to reach weather API']);
    exit;
}

echo $response;