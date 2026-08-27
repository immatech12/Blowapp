<?php
/**
 * Blow — Login
 * Wired to backend/api/auth.php via JS fetch.
 */
if (session_status() === PHP_SESSION_NONE) session_start();
if (isset($_SESSION['user_id'])) {
    $map = ['customer'=>'/Blowapp/components/customer/index.php','staff'=>'/Blowapp/components/staff/index.php','delivery'=>'/Blowapp/components/delivery/index.php','manager'=>'/Blowapp/components/manager/index.php'];
    header('Location: ' . ($map[$_SESSION['user_role']] ?? '/Blowapp/'));
    exit;
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Log in — Blow</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css">
  <link rel="stylesheet" href="../../assets/css/variables.css">
  <link rel="stylesheet" href="../../assets/css/base.css">
  <link rel="stylesheet" href="../../assets/css/auth.css">
  <link rel="icon" href="../../assets/images/logo-mark.png" type="image/png">
</head>
<body class="auth-body">
  <div class="auth-screen">
    <a href="../../index.php" class="auth-brand">
      <img src="../../assets/images/logo-mark.png" alt="Blow" height="68">
    </a>

    <form class="auth-card" id="loginForm" novalidate>
      <h1>Welcome back</h1>
      <p class="auth-sub">Log in to track orders and reorder your favorites.</p>

      <div class="auth-message" id="authMessage"></div>

      <label>
        Email
        <input type="email" name="email" id="loginEmail" placeholder="you@example.com" required>
      </label>

      <label>
        Password
        <input type="password" name="password" id="loginPassword" placeholder="••••••••" required>
      </label>

      <button type="submit" class="btn btn-primary btn-lg auth-submit" id="loginBtn">
        <span class="btn-text">Log In</span>
        <span class="btn-loader" style="display:none"><i class="fa-solid fa-spinner fa-spin"></i></span>
      </button>

      <p class="auth-switch">Don't have an account? <a href="register.php">Register</a></p>
    </form>
  </div>

  <script>
    const form = document.getElementById('loginForm');
    const msg  = document.getElementById('authMessage');
    const btn  = document.getElementById('loginBtn');

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      msg.textContent = '';
      msg.className = 'auth-message';

      const email    = document.getElementById('loginEmail').value.trim();
      const password = document.getElementById('loginPassword').value;

      if (!email || !password) {
        msg.textContent = 'Please fill in all fields.';
        msg.classList.add('auth-message-error');
        return;
      }

      btn.querySelector('.btn-text').style.display = 'none';
      btn.querySelector('.btn-loader').style.display = 'inline';
      btn.disabled = true;

      try {
        const res  = await fetch('../../backend/api/auth.php?action=login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        const data = await res.json();

        if (data.success) {
          msg.textContent = 'Login successful! Redirecting…';
          msg.classList.add('auth-message-success');
          setTimeout(() => { window.location.href = data.redirect; }, 600);
        } else {
          msg.textContent = data.message || 'Login failed.';
          msg.classList.add('auth-message-error');
          btn.querySelector('.btn-text').style.display = 'inline';
          btn.querySelector('.btn-loader').style.display = 'none';
          btn.disabled = false;
        }
      } catch {
        msg.textContent = 'Network error. Please try again.';
        msg.classList.add('auth-message-error');
        btn.querySelector('.btn-text').style.display = 'inline';
        btn.querySelector('.btn-loader').style.display = 'none';
        btn.disabled = false;
      }
    });
  </script>
</body>
</html>
