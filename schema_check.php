<?php
require 'config/db.php';
$stmt = $pdo->query('SHOW CREATE TABLE train_alarms');
print_r($stmt->fetch());
