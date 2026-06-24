<?php
$data = json_decode(file_get_contents('api/livetrain_data_cache.json'), true);
if (isset($data['47101'])) {
    $train = $data['47101'];
    echo "Train: " . $train['details']['trainnumber'] . "\n";
    foreach ($train['routes'] as $i => $route) {
        echo "[$i] " . $route['nth'] . " - " . $route['status'] . " (AT: " . $route['AT'] . ", DT: " . $route['DT'] . ")\n";
    }
}
