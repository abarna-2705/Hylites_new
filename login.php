<?php
if (session_status() === PHP_SESSION_NONE) session_start();
// login.php
require_once __DIR__ . '/config/db.php';

// Redirect if already logged in
if (isset($_SESSION['user_id'])) {
    header("Location: index.php");
    exit;
}

$error = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $usernameOrEmail = trim($_POST['username'] ?? '');
    $password = $_POST['password'] ?? '';

    if (empty($usernameOrEmail) || empty($password)) {
        $error = "Please enter your username/email and password.";
    } else {
        $stmt = $pdo->prepare("SELECT id, username, password_hash FROM users WHERE username = ? OR email = ?");
        $stmt->execute([$usernameOrEmail, $usernameOrEmail]);
        $user = $stmt->fetch();

        if ($user && password_verify($password, $user['password_hash'])) {
            // Login successful
            session_regenerate_id(true); // Prevent session fixation
            $_SESSION['user_id'] = $user['id'];
            $_SESSION['username'] = $user['username'];

            // === PERSISTENT LOGIN IMPLEMENTATION ===
            // 1. Generate a cryptographically secure token (64 hex characters)
            $token = bin2hex(random_bytes(32));
            
            // 2. Set expiry for 365 days from now
            $expiryTime = time() + (365 * 24 * 60 * 60);
            $expiryDate = date('Y-m-d H:i:s', $expiryTime);
            
            // 3. Store the token in the database securely using prepared statement
            $stmtToken = $pdo->prepare("INSERT INTO user_auth_tokens (user_id, token, expires_at) VALUES (?, ?, ?)");
            $stmtToken->execute([$user['id'], $token, $expiryDate]);
            
            // 4. Set persistent httpOnly cookie
            setcookie('hylites_auth', $token, [
                'expires' => $expiryTime,
                'path' => '/',
                'httponly' => true,      // JavaScript cannot access this cookie (XSS protection)
                'samesite' => 'Lax'      // CSRF protection for cross-site requests
                // 'secure' => true      // Enable this in production if HTTPS is enforced
            ]);

            header("Location: index.php");
            exit;
        } else {
            $error = "Invalid credentials. Please try again.";
        }
    }
}
?>
<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
    <title>Hylites - Login</title>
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

                <h1 class="auth-title">Welcome Back</h1>
                <p class="auth-subtitle">Log in to sync your saved routes.</p>

                <?php if ($error): ?>
                    <div class="auth-error"><?php echo htmlspecialchars($error); ?></div>
                <?php endif; ?>

                <form class="auth-form" method="POST" action="login.php">
                    <div class="auth-input-group">
                        <input type="text" name="username" class="auth-input" placeholder="Username or Email" required value="<?php echo htmlspecialchars($_POST['username'] ?? ''); ?>">
                        <i class="fa-solid fa-user"></i>
                    </div>

                    <div class="auth-input-group">
                        <input type="password" name="password" id="password" class="auth-input" placeholder="Password" required>
                        <i class="fa-solid fa-lock"></i>
                        <i class="fa-solid fa-eye password-toggle" id="togglePassword" style="cursor:pointer; position:absolute; right:14px; top:38%; transform:translateX(91%);"></i>
                    </div>

                    <button type="submit" class="auth-btn">Log In</button>
                </form>

                <div class="auth-links">
                    Don't have an account? <a href="register.php">Register</a>
                </div>
            </div>
        </main>

        <?php include 'navfooter.php'; ?>
    </div>
</body>

<script>
    const togglePassword = document.getElementById('togglePassword');
    const passwordInput = document.getElementById('password');

    togglePassword.addEventListener('click', () => {
        const isPassword = passwordInput.type === 'password';
        passwordInput.type = isPassword ? 'text' : 'password';
        togglePassword.classList.toggle('fa-eye', !isPassword);
        togglePassword.classList.toggle('fa-eye-slash', isPassword);
    });
</script>

</html>