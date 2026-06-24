<?php
if (session_status() === PHP_SESSION_NONE) session_start();
// register.php
require_once __DIR__ . '/config/db.php';

// Redirect if already logged in
if (isset($_SESSION['user_id'])) {
    header("Location: index.php");
    exit;
}

$error = '';
$success = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $username = trim($_POST['username'] ?? '');
    $email = trim($_POST['email'] ?? '');
    $phone_number = trim($_POST['phone_number'] ?? '');
    $password = $_POST['password'] ?? '';

    if (empty($username) || empty($email) || empty($phone_number) || empty($password)) {
        $error = "All fields are required.";
    } elseif (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $error = "Invalid email format.";
    } elseif (!preg_match('/^[6-9]\d{9}$/', $phone_number)) {
        $error = "Invalid phone number format.";
    } elseif (strlen($password) < 6) {
        $error = "Password must be at least 6 characters.";
    } else {
        // Check if username or email already exists
        $stmt = $pdo->prepare("SELECT id FROM users WHERE username = ? OR email = ?");
        $stmt->execute([$username, $email]);
        if ($stmt->fetch()) {
            $error = "Username or Email already exists.";
        } else {
            // Insert user
            $hash = password_hash($password, PASSWORD_BCRYPT);
            $stmt = $pdo->prepare("INSERT INTO users (username, email, phone_number, password_hash) VALUES (?, ?, ?, ?)");
            if ($stmt->execute([$username, $email, $phone_number, $hash])) {
                $userId = $pdo->lastInsertId();
                
                // === AUTO LOGIN IMPLEMENTATION ===
                session_regenerate_id(true);
                $_SESSION['user_id'] = $userId;
                $_SESSION['username'] = $username;
                
                $token = bin2hex(random_bytes(32));
                $expiryTime = time() + (365 * 24 * 60 * 60);
                $expiryDate = date('Y-m-d H:i:s', $expiryTime);
                
                $stmtToken = $pdo->prepare("INSERT INTO user_auth_tokens (user_id, token, expires_at) VALUES (?, ?, ?)");
                $stmtToken->execute([$userId, $token, $expiryDate]);
                
                setcookie('hylites_auth', $token, [
                    'expires' => $expiryTime,
                    'path' => '/',
                    'httponly' => true,
                    'samesite' => 'Lax'
                ]);
                
                header("Location: index.php");
                exit;
            } else {
                $error = "Registration failed. Please try again.";
            }
        }
    }
}
?>
<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
    <title>Hylites - Register</title>
    <link rel="stylesheet" href="assets/css/global.css">
    <link rel="stylesheet" href="assets/css/auth.css">
    <link rel="stylesheet" href="assets/fonts/poppins/poppins-400.css">
    <link rel="stylesheet" href="assets/fonts/poppins/poppins-600.css">
    <link rel="stylesheet" href="assets/fonts/poppins/poppins-700.css">
    <link rel="stylesheet" href="assets/lib/fontawesome/css/all.min.css">
    <script>
        if (localStorage.getItem('theme') === 'carbon') {
            document.documentElement.classList.add('theme-carbon');
        }
    </script>
</head>

<body class="theme-carbon">
    <div class="mobile-wrapper" style="display: flex; flex-direction: column; min-height: 100vh;">
        <?php include 'header2.php'; ?>

        <main class="auth-wrapper">
            <div class="auth-bg-blob blob-1"></div>
            <div class="auth-bg-blob blob-2"></div>

            <div class="auth-container">
                <div class="auth-logo">
                    <img src="assets/img/hylites-logo.png" alt="">
                </div>

                <h1 class="auth-title">Create Account</h1>
                <p class="auth-subtitle">Join Hylites to save your favorite routes.</p>

                <?php if ($error): ?>
                    <div class="auth-error"><?php echo htmlspecialchars($error); ?></div>
                <?php endif; ?>

                <?php if ($success): ?>
                    <div class="auth-success"><?php echo htmlspecialchars($success); ?></div>
                    <div class="auth-links"><a href="login.php" class="auth-btn" style="display:inline-block; text-align:center; text-decoration:none; box-sizing:border-box;">Go to Login</a></div>
                <?php else: ?>
                    <form class="auth-form" method="POST" action="register.php">
                        <div class="auth-input-group">
                            <input type="text" name="username" class="auth-input" placeholder="Username" required value="<?php echo htmlspecialchars($_POST['username'] ?? ''); ?>">
                            <i class="fa-solid fa-user"></i>
                        </div>

                        <div class="auth-input-group">
                            <input type="email" name="email" class="auth-input" placeholder="Email Address" required value="<?php echo htmlspecialchars($_POST['email'] ?? ''); ?>">
                            <i class="fa-solid fa-envelope"></i>
                        </div>

                        <div class="auth-input-group">
                            <input type="number" name="phone_number" class="auth-input" placeholder="Phone Number" required value="<?php echo htmlspecialchars($_POST['phone_number'] ?? ''); ?>">
                            <i class="fa-solid fa-phone"></i>
                        </div>

                        <div class="auth-input-group">
                            <input type="password" name="password" id="password" class="auth-input" placeholder="Password" required>
                            <i class="fa-solid fa-lock"></i>
                            <i class="fa-solid fa-eye password-toggle" id="togglePassword" style="cursor:pointer; position:absolute; right:14px; top:38%; transform:translateX(91%);"></i>

                        </div>

                        <button type="submit" class="auth-btn">Register</button>
                    </form>

                    <div class="auth-links">
                        Already have an account? <a href="login.php">Log In</a>
                    </div>
                <?php endif; ?>
            </div>
        </main>

        <?php include 'navfooter.php'; ?>
    </div>
</body>

<script>
    // Password toggle
    const togglePassword = document.getElementById('togglePassword');
    const passwordInput = document.getElementById('password');
    if (togglePassword && passwordInput) {
        togglePassword.addEventListener('click', () => {
            const isPassword = passwordInput.type === 'password';
            passwordInput.type = isPassword ? 'text' : 'password';
            togglePassword.classList.toggle('fa-eye', !isPassword);
            togglePassword.classList.toggle('fa-eye-slash', isPassword);
        });
    }

    // Form Validation
    const form = document.querySelector('.auth-form');
    if (form) {
        form.addEventListener('submit', (e) => {
            const username = form.querySelector('input[name="username"]').value.trim();
            const email = form.querySelector('input[name="email"]').value.trim();
            const phone_number = form.querySelector('input[name="phone_number"]').value;
            const password = form.querySelector('input[name="password"]').value;

            // Clear old errors
            document.querySelectorAll('.field-error').forEach(el => el.remove());

            let hasError = false;

            const showError = (input, msg) => {
                const err = document.createElement('div');
                err.className = 'field-error';
                err.textContent = msg;
                err.style.cssText = 'color:#e53935; font-size:11px; margin-top:4px; margin-bottom:4px; padding-left:4px;';
                input.closest('.auth-input-group').insertAdjacentElement('afterend', err);
                hasError = true;
            };

            // Username: only letters and numbers
            if (!/^[a-zA-Z0-9]+$/.test(username)) {
                showError(form.querySelector('input[name="username"]'),
                    'Username can only contain letters and numbers, no special characters.');
            }

            // Email: must contain @
            if (!email.includes('@') || !email.includes('.')) {
                showError(form.querySelector('input[name="email"]'),
                    'Please enter a valid email address.');
            }

            //phone: 10 numbers
            if (!/^[0-9]{10}$/.test(phone_number)) {
                showError(form.querySelector('input[name="phone_number"]'),
                    'Please enter a valid phone number.');
            }

            // Password: min 8 chars, one uppercase, one number, one special char
            if (password.length < 8) {
                showError(form.querySelector('input[name="password"]'),
                    'Password must be at least 8 characters.');
            } else if (!/[A-Z]/.test(password)) {
                showError(form.querySelector('input[name="password"]'),
                    'Password must contain at least one uppercase letter.');
            } else if (!/[0-9]/.test(password)) {
                showError(form.querySelector('input[name="password"]'),
                    'Password must contain at least one number.');
            } else if (!/[^a-zA-Z0-9]/.test(password)) {
                showError(form.querySelector('input[name="password"]'),
                    'Password must contain at least one special character (!@#$%^&* etc).');
            }

            if (hasError) e.preventDefault();
        });
    }
</script>

</html>