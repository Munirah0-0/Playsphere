
<?php
session_start();
require_once 'config/database.php';

$message = "";

if ($_SERVER["REQUEST_METHOD"] == "POST") {

    $username = trim($_POST['username'] ?? '');
    $email = trim($_POST['email'] ?? '');
    $password = $_POST['password'] ?? '';
    $confirm_password = $_POST['confirm_password'] ?? '';

    if ($username === '' || $email === '' || $password === '') {
        $message = "Please fill in all fields.";

    } elseif (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $message = "Please enter a valid email.";

    } elseif (strlen($password) < 8) {
        $message = "Password must be at least 8 characters.";

    } elseif ($password !== $confirm_password) {
        $message = "Passwords do not match.";

    } else {

        $check = $pdo->prepare(
            "SELECT id FROM users WHERE email = ?"
        );

        $check->execute([$email]);

        if ($check->fetch()) {

            $message = "Email already registered.";

        } else {

            $hashedPassword = password_hash(
                $password,
                PASSWORD_DEFAULT
            );

            $stmt = $pdo->prepare(
                "INSERT INTO users
                (username, email, password)
                VALUES (?, ?, ?)"
            );

            $stmt->execute([
                $username,
                $email,
                $hashedPassword
            ]);

            header("Location: login.php");
            exit;
        }
    }
}
?>

<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <title>Register - PlaySphere</title>

    <link rel="stylesheet" href="css/style.css">
</head>

<body class="auth-page">

    <main class="auth-container">

        <div class="auth-card">

            <a href="index.html" class="auth-logo">
                PLAY<span>SPHERE</span>
            </a>

            <div class="auth-heading">

                <span class="auth-tag">JOIN THE COMMUNITY</span>

                <h1>Create Your <span class="grad">Account</span></h1>

                <p>Start your journey to a happier, healthier mind.</p>

            </div>

            <?php if ($message !== ""): ?>
                <div class="auth-message">
                    <?= htmlspecialchars($message, ENT_QUOTES, 'UTF-8') ?>
                </div>
            <?php endif; ?>

            <form method="POST" action="register.php">

                <div class="auth-field">

                    <label for="username">Username</label>

                    <input
                        type="text"
                        id="username"
                        name="username"
                        placeholder="Enter your username"
                        maxlength="100"
                        autocomplete="username"
                        required
                    >

                </div>

                <div class="auth-field">

                    <label for="email">Email Address</label>

                    <input
                        type="email"
                        id="email"
                        name="email"
                        placeholder="Enter your email"
                        maxlength="150"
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
                            placeholder="Minimum 8 characters"
                            minlength="8"
                            autocomplete="new-password"
                            required
                        >

                        <button
                            type="button"
                            class="password-toggle"
                            aria-label="Show password"
                            aria-pressed="false"
                            onclick="togglePassword(this)"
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

                <div class="auth-field">

                    <label for="confirm_password">Confirm Password</label>

                    <div class="password-wrapper">

                        <input
                            type="password"
                            id="confirm_password"
                            name="confirm_password"
                            placeholder="Re-enter your password"
                            minlength="8"
                            autocomplete="new-password"
                            required
                        >

                        <button
                            type="button"
                            class="password-toggle"
                            aria-label="Show password"
                            aria-pressed="false"
                            onclick="togglePassword(this)"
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
                    CREATE ACCOUNT
                </button>

            </form>

            <p class="auth-switch">
                Already have an account?
                <a href="login.php">Login here</a>
            </p>

            <a href="index.html" class="auth-back">
                ← Back to Homepage
            </a>

        </div>

    </main>

    <script>

        
function togglePassword(button) {

    // Find the password input inside this button's wrapper
    const wrapper = button.closest('.password-wrapper');
    const input = wrapper.querySelector('input');

    // Check the current password visibility
    const isVisible = input.type === "text";

    // Toggle password visibility
    input.type = isVisible ? "password" : "text";

    // Update the eye icon according to the input state
    button.classList.toggle("is-visible", !isVisible);

    button.setAttribute(
        "aria-label",
        isVisible ? "Show password" : "Hide password"
    );

    button.setAttribute(
        "aria-pressed",
        isVisible ? "false" : "true"
    );
}

    </script>

</body>
</html>
