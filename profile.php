<?php
if (session_status() === PHP_SESSION_NONE) session_start();
include 'config/db.php';
include 'auth_check.php'; // sets $userId

// Handle profile update
$success_msg = '';
$error_msg = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST' && $userId) {
    $username = trim($_POST['username'] ?? '');
    $email = trim($_POST['email'] ?? '');
    $phone_number = trim($_POST['phone_number'] ?? '');

    if (empty($username) || empty($email) || empty($phone_number)) {
        $error_msg = "All fields are required.";
    } elseif (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $error_msg = "Invalid email format.";
    } elseif (!preg_match('/^[0-9]{10}$/', $phone_number)) {
        $error_msg = "Invalid phone number format.";
    } else {
        // Check for email uniqueness (excluding current user)
        $stmt = $pdo->prepare("SELECT id FROM users WHERE email = ? AND id != ?");
        $stmt->execute([$email, $userId]);
        if ($stmt->fetch()) {
            $error_msg = "Email is already taken by another account.";
        } else {
            // Update user
            $stmt = $pdo->prepare("UPDATE users SET username = ?, email = ?, phone_number = ? WHERE id = ?");
            if ($stmt->execute([$username, $email, $phone_number, $userId])) {
                $success_msg = "Profile updated successfully!";
            } else {
                $error_msg = "Failed to update profile. Please try again.";
            }
        }
    }
}

// Fetch user details if logged in
$user = null;
if ($userId) {
    $stmt = $pdo->prepare("SELECT username, email, phone_number, created_at FROM users WHERE id = ?");
    $stmt->execute([$userId]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);
}
?>
<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <script>
        (function() {
            const theme = localStorage.getItem('appTheme') || 'default';
            if (theme !== 'default') {
                document.documentElement.classList.add('theme-' + theme);
            }
        })();
    </script>
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
    <title>HYLITES - Settings</title>
    <link rel="icon" href="assets/img/ninja-hylite-logo.png" type="image/png">

    <link rel="stylesheet" href="assets/css/global.css">
    <link rel="stylesheet" href="assets/css/settings.css">
    <link rel="stylesheet" href="assets/css/profile.css">
    <link rel="stylesheet" href="assets/css/enhanced-animations.css">
    <link rel="stylesheet" href="assets/lib/fontawesome/css/all.min.css">
    <link rel="stylesheet" href="assets/fonts/poppins/poppins-400.css">
    <link rel="stylesheet" href="assets/fonts/poppins/poppins-600.css">
    <link rel="stylesheet" href="assets/fonts/poppins/poppins-700.css">
</head>

<body>
    <div class="mobile-wrapper">
        <?php include 'header2.php' ?>

        <main class="app-content">
            <div id="loader-main">
                <div class="loader"></div>
            </div>

            <!-- Profile Details -->
            <section class="profile_details">

                <?php if ($user): ?>
                    <!-- ✅ LOGGED IN STATE -->
                    <div class="card-container">
                        <!-- <span class="pro logged-in-badge">
                        <i class="fa-solid fa-circle-check"></i> Active
                    </span> -->

                        <!-- Avatar: first letter of name -->
                        <div class="avatar-circle">
                            <?= strtoupper(substr($user['username'], 0, 1)) ?>
                        </div>

                        <!-- Status Messages -->
                        <?php if ($success_msg): ?>
                            <div style="color: #155724; background-color: #d4edda; padding: 10px; border-radius: 5px; margin: 10px 0; font-size: 13px;">
                                <?= htmlspecialchars($success_msg) ?>
                            </div>
                        <?php endif; ?>
                        <?php if ($error_msg): ?>
                            <div style="color: #721c24; background-color: #f8d7da; padding: 10px; border-radius: 5px; margin: 10px 0; font-size: 13px;">
                                <?= htmlspecialchars($error_msg) ?>
                            </div>
                        <?php endif; ?>

                        <!-- View Mode -->
                        <div id="profile-view">
                            <h3><?= htmlspecialchars($user['username']) ?></h3>
                            <div class="profile-summary">
                                <div class="icon-profile">
                                    <h6><i class="fa-solid fa-envelope"></i></h6>
                                    <h6><i class="fa-solid fa-phone"></i></h6>
                                </div>
                                <div class="icon-detail">
                                    <h6><?= htmlspecialchars($user['email']) ?></h6>
                                    <h6> <?= htmlspecialchars($user['phone_number']) ?></h6>
                                </div>

                            </div>

                            <div class="profile-actions">
                                <button type="button" class="btn-profile" onclick="toggleEditMode()" style="cursor: pointer;">
                                    <i class="fa-solid fa-pen-to-square"></i> Edit Profile
                                </button>
                                <a href="logout.php" class="btn-logout">
                                    <i class="fa-solid fa-right-from-bracket"></i> Logout
                                </a>
                            </div>
                        </div>

                        <!-- Edit Mode -->
                        <div id="profile-edit" style="display: <?= ($error_msg) ? 'block' : 'none' ?>; width: 100%; text-align: left; padding: 10px 20px; box-sizing: border-box;">
                            <form method="POST" action="profile.php">
                                <div style="margin-bottom: 12px;">
                                    <label style="font-size: 12px; color: #555; font-weight: 600;">Username</label>
                                    <input type="text" name="username" value="<?= htmlspecialchars($username ?? $user['username']) ?>" required style="width: 100%; padding: 10px; border-radius: 8px; border: 1px solid #ccc; font-family: 'Poppins', sans-serif;">
                                </div>
                                <div style="margin-bottom: 12px;">
                                    <label style="font-size: 12px; color: #555; font-weight: 600;">Email</label>
                                    <input type="email" name="email" value="<?= htmlspecialchars($email ?? $user['email']) ?>" required style="width: 100%; padding: 10px; border-radius: 8px; border: 1px solid #ccc; font-family: 'Poppins', sans-serif;">
                                </div>
                                <div style="margin-bottom: 20px;">
                                    <label style="font-size: 12px; color: #555; font-weight: 600;">Phone</label>
                                    <input type="number" name="phone_number" value="<?= htmlspecialchars($phone_number ?? $user['phone_number']) ?>" required style="width: 100%; padding: 10px; border-radius: 8px; border: 1px solid #ccc; font-family: 'Poppins', sans-serif;">
                                </div>
                                <div class="profile-actions">
                                    <button type="submit" class="btn-profile" style="background: #3a56d4; color: #fff; cursor: pointer;">
                                        <i class="fa-solid fa-save"></i> Save Changes
                                    </button>
                                    <button type="button" class="btn-logout" onclick="toggleEditMode()" style="cursor: pointer;">
                                        <i class="fa-solid fa-times"></i> Cancel
                                    </button>
                                </div>
                            </form>
                        </div>

                        <script>
                            function toggleEditMode() {
                                const view = document.getElementById('profile-view');
                                const edit = document.getElementById('profile-edit');
                                if (view.style.display === 'none') {
                                    view.style.display = 'block';
                                    edit.style.display = 'none';
                                } else {
                                    view.style.display = 'none';
                                    edit.style.display = 'block';
                                }
                            }
                        </script>
                    </div>

                <?php else: ?>
                    <!-- ❌ GUEST / NOT LOGGED IN STATE -->
                    <div class="card-container guest-card">
                        <span class="pro guest-badge">
                            <i class="fa-solid fa-user-slash"></i> GUEST
                        </span>

                        <!-- Default avatar -->
                        <div class="avatar-circle guest-avatar">
                            <i class="fa-solid fa-user"></i>
                        </div>

                        <h3>Hello, Traveller!</h3>
                        <h6>You are not logged in</h6>
                        <p>Login to save your favourite trains <br> and daily routes</p>

                        <div class="profile-actions">
                            <a href="login.php" class="btn-login">
                                <i class="fa-solid fa-right-to-bracket"></i> Login Now
                            </a>
                            <a href="register.php" class="btn-register">
                                <i class="fa-solid fa-user-plus"></i> Register
                            </a>
                        </div>
                    </div>
                <?php endif; ?>

            </section>

        </main>

        <?php include 'navfooter.php'; ?>
    </div>
    <script src="assets/js/common.js?v=121"></script>
    <script src="assets/js/enhanced-interactions.js"></script>
</body>

</html>