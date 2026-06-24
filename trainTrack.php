<?php
$trainNo = $_GET['trainNumber'] ?? '';
?>

<!DOCTYPE html>
<html>
<head>
    <title>Redirecting...</title>
</head>
<body>

<script>
    localStorage.setItem(
        "trainno",
        "<?php echo htmlspecialchars($trainNo); ?>"
    );
 
    window.location.href = "trainTrack.html";
</script>

</body>
</html>