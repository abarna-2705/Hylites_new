<?php
header('Content-Type: application/json; charset=utf-8');

$cacheFile = __DIR__ . '/livetrain_data_cache.json';
if (!file_exists($cacheFile)) {
    echo json_encode(['error' => 'No train data cache found']);
    exit;
}

$data = json_decode(file_get_contents($cacheFile), true);
$stations = [];

if (is_array($data)) {
    foreach ($data as $trainNumber => $train) {
        if (isset($train['routes']) && is_array($train['routes'])) {
            foreach ($train['routes'] as $route) {
                $code = isset($route['StnCode']) ? trim(strtoupper($route['StnCode'])) : '';
                $name = isset($route['nth']) ? trim($route['nth']) : '';
                $lat = isset($route['stnlatitude']) ? (float)$route['stnlatitude'] : 0;
                $lng = isset($route['stnlongitude']) ? (float)$route['stnlongitude'] : 0;
                
                if ($code && $lat > 0 && $lng > 0) {
                    if (!isset($stations[$code])) {
                        $stations[$code] = [
                            'code' => $code,
                            'name' => ucwords(strtolower($name)),
                            'lat' => $lat,
                            'lng' => $lng
                        ];
                    }
                }
            }
        }
    }
}

// Sort alphabetically by name
usort($stations, function($a, $b) {
    return strcmp($a['name'], $b['name']);
});

echo json_encode($stations, JSON_UNESCAPED_UNICODE);
?>
