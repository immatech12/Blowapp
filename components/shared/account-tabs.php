<?php
/**
 * Shared Account Tabs Component
 * Used by all dashboards for a consistent Account Settings UI.
 */
$roleMap = [
    "customer" => "Customer Account",
    "staff" => "Staff Account",
    "delivery" => "Delivery Partner",
    "manager" => "Manager Account"
];
$displayRole = $roleMap[$_SESSION["user_role"] ?? "customer"] ?? "Account";
?>
<h1 class="page-heading" style="font-size:1.25rem;font-weight:800;margin-bottom:24px;display:flex;align-items:center;gap:10px;">
  <i class="fa-solid fa-gear"></i> Account Settings
</h1>

<div class="account-layout">
  <!-- Sidebar -->
  <aside class="account-sidebar">
    <div class="acc-profile-card">
      <div class="acc-avatar-lg"><?php echo $userInitial; ?></div>
      <h3><?php echo htmlspecialchars($userName); ?></h3>
      <span><?php echo htmlspecialchars($displayRole); ?></span>
    </div>
    <nav class="acc-sidebar-nav">
      <button class="acc-tab active" data-tab="profile"><i class="fa-solid fa-user"></i> Profile</button>
      <button class="acc-tab" data-tab="address"><i class="fa-solid fa-location-dot"></i> Addresses</button>
      <button class="acc-tab" data-tab="security"><i class="fa-solid fa-shield-halved"></i> Security</button>
      <button class="acc-tab" data-tab="preferences"><i class="fa-solid fa-sliders"></i> Preferences</button>
    </nav>
  </aside>

  <!-- Tab Content -->
  <div class="account-content">
    <!-- Profile Tab -->
    <div class="acc-panel active" id="panel-profile">
      <div class="panel-header">
        <h2>Personal Information</h2>
        <p>Update your personal details and contact info.</p>
      </div>
      <form id="accountForm" class="modern-form">
        <div class="form-row">
          <div class="form-field">
            <label for="accName">Full Name</label>
            <div class="input-icon-wrap">
              <i class="fa-solid fa-user"></i>
              <input type="text" id="accName" placeholder="John Doe" required>
            </div>
          </div>
          <div class="form-field">
            <label for="accEmail">Email Address</label>
            <div class="input-icon-wrap">
              <i class="fa-solid fa-envelope"></i>
              <input type="email" id="accEmail" placeholder="john@example.com" required>
            </div>
          </div>
        </div>
        <div class="form-row">
          <div class="form-field">
            <label for="accPhone">Phone Number</label>
            <div class="input-icon-wrap">
              <i class="fa-solid fa-phone"></i>
              <input type="tel" id="accPhone" placeholder="+1 234 567 8900">
            </div>
          </div>
          <div class="form-field">
            <label for="accAddress">Default Address</label>
            <div class="input-icon-wrap">
              <i class="fa-solid fa-location-dot"></i>
              <input type="text" id="accAddress" placeholder="123 Main Street, City">
            </div>
          </div>
        </div>
        <div class="form-footer">
          <button type="submit" class="btn-save"><i class="fa-solid fa-check"></i> Save Changes</button>
        </div>
      </form>
    </div>

    <!-- Address Tab -->
    <div class="acc-panel" id="panel-address">
      <div class="panel-header">
        <h2>Saved Addresses</h2>
        <p>Manage your delivery addresses for faster checkout.</p>
      </div>
      <div class="address-list">
        <div class="address-card">
          <div class="address-card-icon"><i class="fa-solid fa-house"></i></div>
          <div class="address-card-info">
            <strong>Home</strong>
            <span id="savedHomeAddress">Not specified yet</span>
          </div>
          <span class="address-default-badge">Default</span>
        </div>
        <div class="address-card">
          <div class="address-card-icon"><i class="fa-solid fa-briefcase"></i></div>
          <div class="address-card-info">
            <strong>Work</strong>
            <span>Not specified yet</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Security Tab -->
    <div class="acc-panel" id="panel-security">
      <div class="panel-header">
        <h2>Password &amp; Security</h2>
        <p>Protect your account with a strong password.</p>
      </div>
      <form id="securityForm" class="modern-form">
        <div class="form-row">
          <div class="form-field">
            <label for="currentPass">Current Password</label>
            <div class="input-icon-wrap">
              <i class="fa-solid fa-lock"></i>
              <input type="password" id="currentPass" placeholder="Enter current password">
            </div>
          </div>
        </div>
        <div class="form-row">
          <div class="form-field">
            <label for="newPass">New Password</label>
            <div class="input-icon-wrap">
              <i class="fa-solid fa-key"></i>
              <input type="password" id="newPass" placeholder="Enter new password">
            </div>
          </div>
          <div class="form-field">
            <label for="confirmPass">Confirm New Password</label>
            <div class="input-icon-wrap">
              <i class="fa-solid fa-key"></i>
              <input type="password" id="confirmPass" placeholder="Confirm new password">
            </div>
          </div>
        </div>
        <div class="form-footer">
          <button type="submit" class="btn-save"><i class="fa-solid fa-check"></i> Update Password</button>
        </div>
      </form>
    </div>

    <!-- Preferences Tab -->
    <div class="acc-panel" id="panel-preferences">
      <div class="panel-header">
        <h2>System Preferences</h2>
        <p>Manage notification and dashboard preferences.</p>
      </div>
      <div class="pref-list">
        <label class="pref-toggle">
          <div>
            <strong>Email Notifications</strong>
            <span>Receive order status updates via email.</span>
          </div>
          <input type="checkbox" checked>
          <span class="toggle-slider"></span>
        </label>
        <label class="pref-toggle">
          <div>
            <strong>Push Notifications</strong>
            <span>Receive browser alerts for new orders.</span>
          </div>
          <input type="checkbox" checked>
          <span class="toggle-slider"></span>
        </label>
        <label class="pref-toggle">
          <div>
            <strong>Sound Alerts</strong>
            <span>Play a sound when a new order arrives.</span>
          </div>
          <input type="checkbox">
          <span class="toggle-slider"></span>
        </label>
        <label class="pref-toggle">
          <div>
            <strong>Dark Mode</strong>
            <span>Switch to a darker color scheme.</span>
          </div>
          <input type="checkbox">
          <span class="toggle-slider"></span>
        </label>
      </div>
    </div>
  </div>
</div>
