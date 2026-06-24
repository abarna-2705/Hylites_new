<?php
// daily_route.php
require_once __DIR__ . '/auth_check.php';

// If $userId is null, user is not logged in.
if ($userId === null) {
    // Redirect to login page and pass the intended destination
    header("Location: login.php?redirect=" . urlencode('daily_route.php'));
    exit;
}

// User is logged in securely. Fetch their daily route.
// Example query using prepared statements for security against SQL injection.
/*
$stmt = $pdo->prepare("SELECT * FROM daily_routes WHERE user_id = ?");
$stmt->execute([$userId]);
$route = $stmt->fetch();
*/

?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Daily Route</title>
</head>
<body>
    <h1>My Daily Route</h1>
    <p>Welcome, User ID: <?php echo htmlspecialchars($userId); ?>!</p>
    <p>This is a protected page. Only authenticated users can see this content.</p>
    <a href="logout.php">Logout</a>
</body>
</html>
