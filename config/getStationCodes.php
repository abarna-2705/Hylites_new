<?php
header('Content-Type: application/json; charset=utf-8');

$jsonPath = __DIR__ . '/../assets/jsondata/all_stations.json';

if (file_exists($jsonPath)) {
    $raw = file_get_contents($jsonPath);
    $data = json_decode($raw, true);
    
    if (isset($data['stations']) && is_array($data['stations'])) {
        $result = [];
        foreach ($data['stations'] as $stn) {
            if (isset($stn['station_code']) && isset($stn['station_name'])) {
                $code = strtoupper(trim($stn['station_code']));
                // Capitalize station name cleanly for high visual quality
                $name = ucwords(strtolower(trim($stn['station_name'])));
                $result[$code] = $name;
            }
        }
        echo json_encode($result, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
        exit;
    }
}

// Fallback standard empty JSON mapping
echo json_encode((object)[]);
exit;
?>
