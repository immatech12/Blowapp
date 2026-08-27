<?php
/**
 * Blow — Register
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
  <title>Create your account — Blow</title>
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

    <form class="auth-card auth-card-wide" id="registerForm" novalidate>
      <h1>Create your account</h1>
      <p class="auth-sub">Tell us who you are so we can take you to the right place.</p>

      <div class="auth-message" id="authMessage"></div>

      <div class="role-select" role="radiogroup" aria-label="Account type">
        <label class="role-option">
          <input type="radio" name="role" value="customer" checked>
          <span><i class="fa-solid fa-utensils"></i>Customer</span>
        </label>
        <label class="role-option">
          <input type="radio" name="role" value="staff">
          <span><i class="fa-solid fa-kitchen-set"></i>Staff</span>
        </label>
        <label class="role-option">
          <input type="radio" name="role" value="delivery">
          <span><i class="fa-solid fa-motorcycle"></i>Rider</span>
        </label>
        <label class="role-option">
          <input type="radio" name="role" value="manager">
          <span><i class="fa-solid fa-chart-line"></i>Manager</span>
        </label>
      </div>

      <label>
        Full name
        <input type="text" name="full_name" id="regName" placeholder="Jane Doe" required>
      </label>

      <label>
        Email
        <input type="email" name="email" id="regEmail" placeholder="you@example.com" required>
      </label>

      <label>
        Password
        <input type="password" name="password" id="regPassword" placeholder="••••••••" required>
      </label>

      <button type="submit" class="btn btn-primary btn-lg auth-submit" id="regBtn">
        <span class="btn-text">Create Account</span>
        <span class="btn-loader" style="display:none"><i class="fa-solid fa-spinner fa-spin"></i></span>
      </button>

      <p class="auth-switch">Already have an account? <a href="login.php">Log in</a></p>
    </form>
  </div>

  <script>
    const form = document.getElementById('registerForm');
    const msg  = document.getElementById('authMessage');
    const btn  = document.getElementById('regBtn');

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      msg.textContent = '';
      msg.className = 'auth-message';

      const full_name = document.getElementById('regName').value.trim();
      const email     = document.getElementById('regEmail').value.trim();
      const password  = document.getElementById('regPassword').value;
      const role      = form.querySelector('input[name="role"]:checked').value;

      if (!full_name || !email || !password) {
        msg.textContent = 'Please fill in all fields.';
        msg.classList.add('auth-message-error');
        return;
      }

      if (password.length < 6) {
        msg.textContent = 'Password must be at least 6 characters.';
        msg.classList.add('auth-message-error');
        return;
      }

      btn.querySelector('.btn-text').style.display = 'none';
      btn.querySelector('.btn-loader').style.display = 'inline';
      btn.disabled = true;

      try {
        const res  = await fetch('../../backend/api/auth.php?action=register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ full_name, email, password, role }),
        });
        const data = await res.json();

        if (data.success) {
          msg.textContent = 'Account created! Redirecting…';
          msg.classList.add('auth-message-success');
          setTimeout(() => { window.location.href = data.redirect; }, 600);
        } else {
          msg.textContent = data.message || 'Registration failed.';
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
