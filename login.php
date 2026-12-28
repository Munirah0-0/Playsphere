<?php
session_start();
require_once 'config/database.php';

$message = "";

if (isset($_GET['logged_out'])) {
    $message = "You have successfully logged out!";
}

if ($_SERVER["REQUEST_METHOD"] == "POST") {

    $email = trim($_POST['email'] ?? '');
    $password = $_POST['password'] ?? '';

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $message = "Please enter a valid email.";

    } else {

        $stmt = $pdo->prepare(
            "SELECT * FROM users WHERE email = ?"
        );

        $stmt->execute([$email]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);

        if ($user && password_verify(
            $password,
            $user['password']
        )) {

            session_regenerate_id(true);

            $_SESSION['user_id'] = $user['id'];
            $_SESSION['username'] = $user['username'];

            header("Location: index.html");
            exit;

        } else {
            $message = "Invalid email or password.";
        }
    }
}
?>

<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <title>Login - PlaySphere</title>

    <link rel="stylesheet" href="css/style.css">
</head>

<body class="auth-page">

    <main class="auth-container">

        <div class="auth-card">

            <a href="index.html" class="auth-logo">
                PLAY<span>SPHERE</span>
            </a>

            <div class="auth-heading">
                <span class="auth-tag">WELCOME BACK</span>

                <h1>Ready to <span class="grad">Play?</span></h1>

                <p>Log in to continue your wellness journey.</p>
            </div>

            <?php if ($message !== ""): ?>
                <div class="auth-message">
                    <?= htmlspecialchars($message, ENT_QUOTES, 'UTF-8') ?>
                </div>
            <?php endif; ?>

            <form method="POST" action="login.php">

                <div class="auth-field">
                    <label for="email">Email Address</label>

                    <input
                        type="email"
                        id="email"
                        name="email"
                        placeholder="Enter your email"
                        autocomplete="email"
                        required
                    >
                </div>

                <div class="auth-field">
                    <label for="password">Password</label>

                    <div class="password-wrapper">

                        <input
                            type="password"
                            id="password"
                            name="password"
                            placeholder="Enter your password"
                            autocomplete="current-password"
                            required
                        >

                        <button
                            type="button"
                            class="password-toggle"
                            aria-label="Show password"
                            aria-pressed="false"
                            onclick="togglePassword('password', this)"
                        >
                            <svg class="eye-open" viewBox="0 0 24 24"
                                fill="none" stroke="currentColor"
                                stroke-width="2">
                                <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/>
                                <circle cx="12" cy="12" r="3"/>
                            </svg>

                            <svg class="eye-closed" viewBox="0 0 24 24"
                                fill="none" stroke="currentColor"
                                stroke-width="2">
                                <path d="M3 3l18 18"/>
                                <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8"/>
                                <path d="M9.9 5.2A11 11 0 0 1 12 5c6.5 0 10 7 10 7a15 15 0 0 1-4 4.7"/>
                                <path d="M6.2 6.2C3.5 8 2 12 2 12s3.5 7 10 7c1.3 0 2.5-.3 3.6-.7"/>
                            </svg>
                        </button>

                    </div>
                </div>

                <button type="submit" class="btn auth-submit">
                    LOGIN TO PLAYSPHERE
                </button>

            </form>

            <p class="auth-switch">
                Don't have an account?
                <a href="register.php">Create an account</a>
            </p>

        </div>

    </main>

    <script>
        function togglePassword(inputId, button) {

            const input = document.getElementById(inputId);

            const isHidden = input.type === "password";

            input.type = isHidden ? "text" : "password";

            button.classList.toggle("is-visible", isHidden);

            button.setAttribute(
                "aria-label",
                isHidden ? "Hide password" : "Show password"
            );

            button.setAttribute(
                "aria-pressed",
                isHidden ? "true" : "false"
            );
        }
    </script>

</body>
</html>
