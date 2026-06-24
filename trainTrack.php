<<<<<<< HEAD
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
=======
<?php if (session_status() === PHP_SESSION_NONE) session_start(); ?>
<?php $custom_women_safety = true; ?>
<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
    <link rel="icon" href="assets/img/ninja-hylite-logo.png">
    <title>Hylites - Train Tracker</title>

    <link rel="stylesheet" href="assets/css/global.css">
    <link rel="stylesheet" href="assets/css/trainTrack.css?v=3">
    <link rel="stylesheet" href="assets/css/enhanced-animations.css">

    <link rel="stylesheet" href="assets/fonts/poppins/poppins-400.css">
    <link rel="stylesheet" href="assets/fonts/poppins/poppins-600.css">
    <link rel="stylesheet" href="assets/fonts/poppins/poppins-700.css">
    <link rel="stylesheet" href="assets/lib/fontawesome/css/all.min.css">
</head>

<body>

    <!-- Centralized Mobile Wrapper -->
    <div class="mobile-wrapper">

        <!-- Grouped Sticky Header elements for pinning -->
        <div class="tracker-sticky-header">
            <?php include 'header2.php' ?>

            <!-- Tracker Sub-Header specifically for styling Train Name and info -->
            <div class="tracker-sub-header">
                <div>
                    <div class="tracker-train-info-container">
                        <div class="tracker-train-number-text">
                            <span id="train-number"></span>
                            <span id="train-name"></span>
                        </div>
                        <div class="tracker-station-info-text">
                            <span id="start-station"></span>
                            <i class="fa-arrow-right-long tracker-arrow-icon fa-solid"></i>
                            <span id="end-station"></span>
                        </div>
                        <button id="share-btn" class="tracker-share-btn-override">
                            <i class="fa-solid fa-share-nodes"></i>
                        </button>
                    </div>

                    <div id="today-date" class="tracker-today-date"></div>
                </div>


                <div class="tracker-status-row">
                    <div id="delay-status" class="tracker-delay-status">
                        Checking status...</div>
                    <div class="tracker-updated-wrapper">Updated: <span id="last-updated-time"
                            class="tracker-updated-time">Just Now</span>
                    </div>
                </div>
                <span id="ui-source-station" class="hidden-element"></span>
            </div>

            <!-- Share Modal -->
            <div id="share-modal" class="share-modal">
                <div class="share-modal-content">
                    <h3 class="share-modal-title">Share Train Status</h3>
                    <div class="share-options-grid">
                        <a href="#" id="share-whatsapp" class="share-option text-decoration-none"><i
                                class="fa-brands fs-3 whatsapp-icon fa-whatsapp"></i><span>WhatsApp</span></a>
                        <a href="#" id="share-copy" class="share-option text-decoration-none"><i
                                class="fs-3 fa-link link-icon fa-solid"></i><span>Copy Link</span></a>
                    </div>
                    <button id="close-share" class="btn-sm close-share-btn btn share-cancel-btn w-100">Cancel</button>
                </div>
            </div>
            <div id="share-overlay" class="share-overlay"></div>

            <div id="messageContainer" class="message-container">
                <span id="message"></span>
            </div>

            <div class="arrival-departure">
                <div>Arrival</div>
                <div id="get-directions-container"></div>
                <div>Departure</div>
            </div>
        </div>

        <!-- Main Route Content -->
        <main class="route-container">
            <div id="loader-main">
                <div class="loader"></div>
            </div>
            <div class="timeline-wrapper">
                <!-- Track Line -->
                <div class="track-line">
                </div>

                <!-- Moving Train Marker -->
                <div id="train-marker" class="show-popup train-marker">
                    <i class="train-icon fa-train-subway fa-solid"></i>
                    <div id="train-popup" class="train-popup">
                        Checking...</div>
                </div>

                <div id="stations-list" class="stations-list">
                </div>
            </div>
        </main>

        <!-- Floating Refresh Button -->
        <div class="fab-refresh-wrapper">
            <button id="refresh-btn" class="refresh-btn">
                <i class="fa-rotate fa-solid text-muted refresh-icon"></i>
            </button>
        </div>

        <!-- GPS Action Floating Button Overlay -->
        <div class="fab-gps-wrapper">
            <!-- Shift right explicitly inside the wrapper bounds -->
            <div class="gps-action-wrapper">
                <!-- GPS Inner Slide Panel -->
                <div id="gps-panel" class="gps-panel">
                    <span class="panel-label">Inside
                        Train?</span>
                    <label class="switch">
                        <input type="checkbox" id="inside-train-toggle" class="hidden-input">
                        <span class="slider round"></span>
                        <span class="slider-dot"></span>
                    </label>
                    <button id="close-panel" class="close-panel-btn">
                        <i class="fa-solid fa-xmark"></i>
                    </button>
                </div>

                <!-- Unified Action Pill -->
                <div class="unified-action-pill">
                    <button id="gps-btn" class="gps-fab unified-pill-top" aria-label="Toggle Inside Train GPS">
                        <i class="gps-icon fa-solid fa-location-dot"></i>
                    </button>
                    
                    <div class="unified-pill-divider"></div>
                    
                    <?php include 'women-safety-btn.php'; ?>
                </div>
            </div>
        </div>



        <!-- Destination Popup Overlay -->
        <div id="dest-popup-overlay" class="dest-popup-overlay">
            <div class="dest-popup-content">
                <p id="dest-popup-msg" class="dest-popup-msg">
                    Choose this as your destination?</p>
                <div class="dest-popup-actions">
                    <button id="dest-popup-cancel" class="cancel-btn btn dest-popup-btn">Cancel</button>
                    <button id="dest-popup-confirm" class="confirm-btn btn dest-popup-btn">Confirm</button>
                    <button id="dest-popup-clear" class="btn clear-btn dest-popup-btn">Clear</button>
                </div>
            </div>
        </div>


        <!-- Bottom Navigation Bar -->
        <?php include 'navfooter.php' ?>
    </div>

    <script src="assets/js/common.js"></script>
    <script src="assets/js/enhanced-interactions.js"></script>
    <script src="assets/js/trainTrack.js"></script>
</body>

</html>
>>>>>>> old-repo/main
