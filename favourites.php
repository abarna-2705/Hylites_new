<?php
// favourites.php
require_once __DIR__ . '/auth_check.php';

// If $userId is null, user is not logged in.
if ($userId === null) {
    // Redirect to login page and pass the intended destination
    header("Location: login.php?redirect=" . urlencode('favourites.php'));
    exit;
}

// User is logged in securely. Fetch their favourite trains.
// Example query using prepared statements for security against SQL injection.
/*
$stmt = $pdo->prepare("SELECT * FROM favourite_trains WHERE user_id = ?");
$stmt->execute([$userId]);
$favourites = $stmt->fetchAll();
*/

?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>My Favourites</title>
</head>
<body>
    <h1>My Favourite Trains</h1>
    <p>Welcome, User ID: <?php echo htmlspecialchars($userId); ?>!</p>
    <p>This is a protected page. Only authenticated users can see this content.</p>
    <a href="logout.php">Logout</a>
</body>
</html>
