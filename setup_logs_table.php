<?php
require 'config/db.php';

$sql = "CREATE TABLE IF NOT EXISTS `train_alarm_logs` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `alarm_id` int(11) NOT NULL,
  `date` date NOT NULL,
  `notification_type` varchar(50) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_alarm_date_type` (`alarm_id`, `date`, `notification_type`),
  CONSTRAINT `fk_alarm_id` FOREIGN KEY (`alarm_id`) REFERENCES `train_alarms` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;";

try {
    $pdo->exec($sql);
    echo "Table train_alarm_logs created successfully.";
} catch (PDOException $e) {
    echo "Error creating table: " . $e->getMessage();
}
