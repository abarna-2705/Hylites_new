<?php if (session_status() === PHP_SESSION_NONE) session_start(); ?>
<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="utf-8" />
    <script>
        (function () {
            const theme = localStorage.getItem('appTheme') || 'default';
            if (theme !== 'default') {
                document.documentElement.classList.add('theme-' + theme);
            }
        })();
    </script>
    <meta name="viewport"
        content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, shrink-to-fit=no" />
    <link rel="icon" href="assets/img/ninja-hylite-logo.png">
    <title>Hylites - Cancelled Trains</title>
    <!-- Use centralized styles -->
    <link rel="stylesheet" href="assets/css/global.css">
    <link rel="stylesheet" href="assets/css/enhanced-animations.css">
    <link rel="stylesheet" href="assets/lib/fontawesome/css/all.min.css">

    <link rel="stylesheet" href="assets/css/live-train.css">

    <link rel="stylesheet" href="assets/lib/fontawesome/css/all.min.css">
    <link rel="stylesheet" href="assets/css/cancel-train.css">
</head>

<body>

    <!-- Mobile Wrapper -->
    <div class="mobile-wrapper cancel-mobile-wrapper">
        <?php include 'header2.php' ?>

        

        <!-- Date Bar -->
        <div class="cancel-date-bar">
            <strong id="todayDate" class="cancel-date-text"></strong>
            <strong id="currentTime" class="cancel-time-text"></strong>
        </div>

        <!-- App Content -->
        <main class="app-content mb-4 cancel-app-content" id="canceltable_container">
            <div class="table-wrapper text-center mt-3">
                <table id="canceltable">
                    <thead>
                        <tr>
                            <th>S.NO.</th>
                            <th>Date</th>
                            <th>Train No.</th>
                            <th>From→To</th>
                            <th>Sch Dep</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody id="cancel_train_tbody">
                        <tr>
                            <td colspan="6" class="cancel-loading-cell">
                                <div class="spinner cancel-spinner"></div>
                                Fetching cancelled lines...
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </main>

        <!-- No Data Message -->
        <div id="no_cancelled_trains_msg" class="empty-state">
            <div class="text-center py-5">
                <i class="fa-solid fa-circle-check cancel-success-icon"></i>
                <h3 class="cancel-success-title">All Trains On Time</h3>
                <p class="cancel-success-text">No services are cancelled at this moment. Everything is running on
                    schedule!</p>
            </div>
        </div>

        <!-- Jingles Video Container -->
        <div id="jingle-container" class="jingle-container cancel-jingle-container">
            <div class="jingle-label">JINGLE</div>
            <video id="jingle-player" class="jingle-player" muted playsinline preload="auto"></video>
            <button id="jingle-unmute-btn" class="jingle-unmute-btn">
                <i class="fa-solid fa-volume-xmark"></i>
            </button>
        </div>

        <!-- Bottom Navigation Bar -->
        <?php include 'navfooter.php'?>

    </div>

    <script src="assets/js/common.js"></script>
    <script src="assets/lib/jquery-3.5.1.min.js"></script>
    <script src="assets/js/enhanced-interactions.js"></script>
    <script src="assets/js/index.js"></script>
    <script src="assets/js/cancel-train.js"></script>
</body>

</html>
