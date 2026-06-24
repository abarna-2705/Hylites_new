<?php
if (session_status() === PHP_SESSION_NONE) session_start();
require_once 'config/db.php';
require_once 'auth_check.php';

$favourites = [];

if ($userId !== null) {
  // Handle remove from favourites action
  if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['remove_id'])) {
    $removeId = (int)$_POST['remove_id'];
    $stmt = $pdo->prepare("DELETE FROM favourite_trains WHERE id = ? AND user_id = ?");
    $stmt->execute([$removeId, $userId]);
    header("Location: favourite_list.php");
    exit;
  }

  // Fetch user's favourite trains
  $stmt = $pdo->prepare("SELECT id, train_no, from_to, created_at FROM favourite_trains WHERE user_id = ? ORDER BY created_at DESC");
  $stmt->execute([$userId]);
  $favourites = $stmt->fetchAll(PDO::FETCH_ASSOC);
}
?>
<!DOCTYPE html>
<html lang="en">

<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>HYLITES - My Favourite Trains</title>

  <link rel="stylesheet" href="assets/css/global.css">
  <link rel="stylesheet" href="assets/css/live-train.css">
  <link rel="stylesheet" href="assets/css/enhanced-animations.css">
  <link rel="icon" href="assets/img/ninja-hylite-logo.png">
  <link rel="stylesheet" href="assets/fonts/poppins/poppins-400.css">
  <link rel="stylesheet" href="assets/fonts/poppins/poppins-600.css">
  <link rel="stylesheet" href="assets/fonts/poppins/poppins-700.css">
  <link rel="stylesheet" href="assets/lib/fontawesome/css/all.min.css">

  <style>
    .page-title-banner {
      background: linear-gradient(135deg, #e24696, #b31e81);
      color: #fff;
      text-align: center;
      padding: 15px;
      font-family: 'Poppins', sans-serif;
      font-weight: 600;
      letter-spacing: 1px;
    }

    .empty-state {
      text-align: center;
      padding: 50px 20px;
      color: #777;
      font-family: 'Poppins', sans-serif;
    }

    .empty-state i {
      font-size: 40px;
      color: #ddd;
      margin-bottom: 15px;
      display: block;
    }

    .guest-login-prompt {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 50px 30px;
      text-align: center;
      font-family: 'Poppins', sans-serif;
    }

    .guest-login-prompt .guest-icon {
      font-size: 50px;
      color: #e4469740;
      margin-bottom: 15px;
    }

    .guest-login-prompt h4 {
      color: #333;
      font-size: 1.1rem;
      margin-bottom: 8px;
    }

    .guest-login-prompt p {
      color: #888;
      font-size: 0.88rem;
      margin-bottom: 20px;
    }

    .guest-login-prompt .btn-login-prompt {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      background: linear-gradient(135deg, #e24696, #b31e81);
      color: #fff;
      padding: 12px 28px;
      border-radius: 12px;
      font-weight: 600;
      text-decoration: none;
      font-size: 0.95rem;
      transition: opacity 0.2s;
    }

    .guest-login-prompt .btn-login-prompt:hover {
      opacity: 0.9;
    }

    .btn-remove {
      background-color: #ffe5e5;
      color: #d43a3a;
      border: 1px solid #ffb3b3;
      border-radius: 6px;
      padding: 5px 10px;
      cursor: pointer;
      transition: all 0.2s ease;
      font-family: 'Poppins', sans-serif;
      font-weight: 500;
    }

    .btn-remove:hover {
      background-color: #d43a3a;
      color: #fff;
    }

    .btn-alarm {
      background-color: #e5f4ff;
      color: #3a9ad4;
      border: 1px solid #b3dfff;
      border-radius: 6px;
      padding: 5px 10px;
      cursor: pointer;
      transition: all 0.2s ease;
      margin-right: 5px;
    }

    .btn-alarm:hover {
      background-color: #3a9ad4;
      color: #fff;
    }

    /* Alarm Modal Styles */
    .alarm-modal {
      display: none;
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.5);
      z-index: 1000;
      align-items: center;
      justify-content: center;
    }

    .alarm-modal.active {
      display: flex;
    }

    .alarm-modal-content {
      background: #fff;
      padding: 20px;
      border-radius: 12px;
      width: 90%;
      max-width: 400px;
    }

    .alarm-modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 15px;
    }

    .alarm-modal-header h4 {
      margin: 0;
      color: #b31e81;
    }

    .alarm-modal-body .form-group {
      margin-bottom: 15px;
      text-align: left;
    }

    .alarm-modal-body label {
      display: block;
      margin-bottom: 5px;
      font-weight: 600;
      font-size: 0.9rem;
    }

    .alarm-modal-body select,
    .alarm-modal-body input {
      width: 100%;
      padding: 10px;
      border: 1px solid #ddd;
      border-radius: 6px;
    }

    .btn-notify {
      width: 100%;
      background: linear-gradient(135deg, #e24696, #b31e81);
      color: #fff;
      padding: 12px;
      border: none;
      border-radius: 8px;
      font-weight: bold;
      cursor: pointer;
    }
  </style>
</head>

<body>

  <div class="mobile-wrapper">
    <!-- App Header -->
    <?php include 'header2.php' ?>

    <div class="page-title-banner">
      <i class="fa-solid fa-heart"></i> My Favourite Trains
    </div>

    <!-- App Content -->
    <main class="app-content">

      <div class="live-train-tab" style="display: block;">
        <div class="table-wrapper text-center">
          <?php if ($userId === null): ?>
            <!-- Guest: Not logged in -->
            <div class="guest-login-prompt">
              <i class="fa-solid fa-heart-crack guest-icon"></i>
              <h4>Please login to see your favourite list</h4>
              <p>Save your favourite trains and access them anytime after logging in.</p>
              <a href="login.php?redirect=favourite_list.php" class="btn-login-prompt">
                <i class="fa-solid fa-right-to-bracket"></i> Login Now
              </a>
            </div>
          <?php elseif (empty($favourites)): ?>
            <div class="empty-state">
              <i class="fa-regular fa-heart"></i>
              <h4>No favourites yet</h4>
              <p style="font-size:14px; margin-top:10px;">Tap the heart icon on live trains to add them here.</p>
            </div>
          <?php else: ?>
            <table id="livetable">
              <thead>
                <tr>
                  <th>S.No.</th>
                  <th>Train No.</th>
                  <th>From→To</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                <?php foreach ($favourites as $index => $fav): ?>
                  <tr>
                    <td><?= $index + 1 ?></td>
                    <td style="color:var(--primary-color); font-weight:600;">
                      <!-- Make train number clickable to go to track page -->
                      <a href="javascript:void(0)" onclick="localStorage.setItem('trainno', '<?= htmlspecialchars($fav['train_no']) ?>'); window.location.href='trainTrack.php';" style="color:inherit; text-decoration:none;">
                        <?= htmlspecialchars($fav['train_no']) ?>
                      </a>
                    </td>
                    <td><?= htmlspecialchars($fav['from_to']) ?></td>
                    <td style="display: flex; justify-content: center;">
                      <button type="button" class="btn-alarm" title="Set Alarm" onclick="openAlarmModal('<?= htmlspecialchars($fav['train_no']) ?>')">
                        <i class="fa-solid fa-bell"></i>
                      </button>
                      <form method="POST" style="margin:0;">
                        <input type="hidden" name="remove_id" value="<?= $fav['id'] ?>">
                        <button type="submit" class="btn-remove" title="Remove from favourites" onclick="return confirm('Remove train <?= htmlspecialchars($fav['train_no']) ?> from favourites?');">
                          <i class="fa-solid fa-trash-can"></i>
                        </button>
                      </form>
                    </td>
                  </tr>
                <?php endforeach; ?>
              </tbody>
            </table>
          <?php endif; ?>
        </div>
      </div>

    </main>

    <!-- Bottom Navigation Bar -->
    <?php include 'navfooter.php' ?>

    <!-- Alarm Modal -->
    <div class="alarm-modal" id="alarmModal">
      <div class="alarm-modal-content">
        <div class="alarm-modal-header">
          <h4><i class="fa-solid fa-bell"></i> Set Alarm</h4>
          <button type="button" onclick="closeAlarmModal()" style="background:none; border:none; font-size:1.5rem; cursor:pointer;">&times;</button>
        </div>
        <div class="alarm-modal-body">
          <input type="hidden" id="alarmTrainNo">
          <div class="form-group">
            <label>Starting Point (Station)</label>
            <select id="alarmStation">
              <option value="">Loading stations...</option>
            </select>
          </div>
          <div class="form-group">
            <label>From Time</label>
            <input type="time" id="alarmFromTime" required>
          </div>
          <div class="form-group">
            <label>To Time</label>
            <input type="time" id="alarmToTime" required>
          </div>
          <button type="button" class="btn-notify" id="btnNotifyMe">
            <span id="btnNotifyText">Notify me</span>
            <i class="fa-solid fa-spinner fa-spin" id="btnNotifyLoading" style="display:none;"></i>
          </button>
        </div>
      </div>
    </div>

  </div>

  <script src="assets/js/common.js"></script>
  <script src="assets/js/enhanced-interactions.js"></script>
  <script src="assets/lib/bootstrap.bundle.min.js"></script>

  <script>
    // Global functions — accessible by onclick in HTML
    function openAlarmModal(trainNo) {
      document.getElementById('alarmTrainNo').value = trainNo;
      document.getElementById('alarmModal').classList.add('active');

      // Load stations when modal opens
      fetch('config/getStationCodes.php')
        .then(res => res.json())
        .then(data => {
          const select = document.getElementById('alarmStation');
          select.innerHTML = '<option value="">Select a station</option>';
          Object.entries(data).forEach(([code, name]) => {
            select.innerHTML += `<option value="${code}">${name} (${code})</option>`;
          });
        })
        .catch(e => console.error("Error loading stations", e));
    }

    function closeAlarmModal() {
      document.getElementById('alarmModal').classList.remove('active');
    }

    // Attach click handler globally so it always runs
    document.addEventListener('DOMContentLoaded', function() {
      document.getElementById('btnNotifyMe').addEventListener('click', async function() {
        const trainNo = document.getElementById('alarmTrainNo').value;
        const startStation = document.getElementById('alarmStation').value;
        const fromTime = document.getElementById('alarmFromTime').value;
        const toTime = document.getElementById('alarmToTime').value;

        if (!startStation || !fromTime || !toTime) {
          alert("Please fill all fields.");
          return;
        }

        const btnText = document.getElementById('btnNotifyText');
        const btnLoading = document.getElementById('btnNotifyLoading');
        this.disabled = true;
        btnText.style.display = 'none';
        btnLoading.style.display = 'inline-block';

        // Try to request Firebase permission (defined in module script)
        if (typeof window.requestFirebasePermissionGlobal === 'function') {
          await window.requestFirebasePermissionGlobal();
        } else {
          console.warn("Firebase module not loaded or not supported in this environment.");
        }

        // Save the alarm regardless of push notification success
        // This ensures the backend at least records the user's alarm setting
        try {
          const res = await fetch('api/save_train_alarm.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              train_no: trainNo,
              start_station: startStation,
              from_time: fromTime,
              to_time: toTime
            })
          });
          const data = await res.json();
          if (data.status === 'success') {
            alert("Alarm saved! You will be notified 15 mins before arrival.");
            closeAlarmModal();
          } else {
            alert(data.message || "Error saving alarm");
          }
        } catch (e) {
          alert("Error saving alarm.");
        }

        this.disabled = false;
        btnText.style.display = 'inline-block';
        btnLoading.style.display = 'none';
      });
    });
  </script>

  <!-- Separate module script for Firebase import -->
  <script type="module">
    import {
      requestFirebaseNotificationPermission
    } from './assets/js/firebase_init.js';

    // Expose the function globally so the main script can use it
    window.requestFirebasePermissionGlobal = async function() {
      try {
        const token = await requestFirebaseNotificationPermission();
        if (!token) {
          console.log("Firebase token not obtained. User may have denied permissions or environment does not support it.");
        }
      } catch (e) {
        console.error("Firebase error:", e);
      }
    };
  </script>
</body>

</html>