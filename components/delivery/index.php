<?php
/**
 * Blow — Delivery Operations Dashboard
 * Rider portal for picking up food, marking on the way, and marking arrived.
 */
require_once __DIR__ . '/../../backend/includes/session.php';

if (!isLoggedIn() || getCurrentUserRole() !== 'delivery') {
    header('Location: /Blowapp/components/auth/login.php');
    exit;
}

$userName    = $_SESSION['user_name'] ?? 'Rider';
$userInitial = strtoupper(substr($userName, 0, 1));
$page        = $_GET['page'] ?? 'active';
$validPages  = ['active', 'ready', 'history', 'account'];
if (!in_array($page, $validPages)) $page = 'active';

$pageTitles = [
    'active'  => 'Active Deliveries',
    'ready'   => 'Available for Pickup',
    'history' => 'Completed Deliveries',
    'account' => 'Account Settings',
];
$pageTitle = $pageTitles[$page] ?? 'Rider Dashboard';
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Rider Dashboard — Blow</title>
  <meta name="description" content="Deliver fresh food to customers quickly and track assigned orders.">

  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css">

  <link rel="stylesheet" href="/Blowapp/assets/css/variables.css?v=<?php echo time(); ?>">
  <link rel="stylesheet" href="/Blowapp/assets/css/base.css?v=<?php echo time(); ?>">
  <link rel="stylesheet" href="/Blowapp/assets/css/delivery.css?v=<?php echo time(); ?>">
  <link rel="icon" href="/Blowapp/assets/images/logo-mark.png" type="image/png">
</head>
<body class="delivery-body">

  <div class="sidebar-overlay" id="sidebarOverlay"></div>

  <!-- ── Sidebar ─────────────────────────────────────────────────── -->
  <aside class="delivery-sidebar" id="sidebar">
    <a href="/Blowapp/" class="delivery-brand">
      <img src="/Blowapp/assets/images/logo-mark.png" alt="Blow" height="46">
    </a>

    <nav class="delivery-nav">
      <a href="index.php?page=active" class="delivery-nav-item <?php echo $page==='active'?'active':''; ?>">
        <i class="fa-solid fa-motorcycle"></i>
        Active Deliveries
        <span class="delivery-nav-badge" id="activeBadge" style="display:none">0</span>
      </a>
      <a href="index.php?page=ready" class="delivery-nav-item <?php echo $page==='ready'?'active':''; ?>">
        <i class="fa-solid fa-box-open"></i>
        Available Pickup
        <span class="delivery-nav-badge" id="readyBadge" style="display:none">0</span>
      </a>
      <a href="index.php?page=history" class="delivery-nav-item <?php echo $page==='history'?'active':''; ?>">
        <i class="fa-solid fa-clock-rotate-left"></i>
        History
      </a>
      <a href="index.php?page=account" class="delivery-nav-item <?php echo $page==='account'?'active':''; ?>">
        <i class="fa-solid fa-user-gear"></i>
        Account
      </a>
    </nav>

    <div class="delivery-sidebar-footer">
      <div class="rider-user">
        <div class="rider-avatar"><?php echo $userInitial; ?></div>
        <div style="flex:1;min-width:0;">
          <div class="rider-user-name"><?php echo htmlspecialchars($userName); ?></div>
          <div class="rider-user-role">Rider Partner</div>
        </div>
        <button class="rider-logout" id="logoutBtn" title="Log out">
          <i class="fa-solid fa-right-from-bracket"></i>
        </button>
      </div>
    </div>
  </aside>

  <!-- ── Main Content ────────────────────────────────────────────── -->
  <main class="delivery-main">
    <div class="delivery-topbar">
      <div style="display:flex;align-items:center;gap:12px;">
        <button class="mobile-menu-btn" id="mobileMenuBtn"><i class="fa-solid fa-bars"></i></button>
        <h1><?php echo $pageTitle; ?></h1>
      </div>
      <div class="topbar-role-badge rider-badge">
        <i class="fa-solid fa-motorcycle"></i> Rider
      </div>
      <div>
        <span id="topbarTime" style="font-size:0.85rem;color:var(--text-secondary);font-weight:500;"></span>
      </div>
    </div>

    <div class="delivery-content">

      <!-- Metrics (only on operations pages) -->
      <?php if ($page !== 'account'): ?>
      <div class="rider-metrics">
        <div class="metric-card">
          <div class="metric-icon available"><i class="fa-solid fa-box-open"></i></div>
          <div>
            <div class="metric-val" id="metricReady">–</div>
            <div class="metric-lbl">Ready for Pickup</div>
          </div>
        </div>
        <div class="metric-card">
          <div class="metric-icon active"><i class="fa-solid fa-motorcycle"></i></div>
          <div>
            <div class="metric-val" id="metricActive">–</div>
            <div class="metric-lbl">In Transit / Arrived</div>
          </div>
        </div>
        <div class="metric-card">
          <div class="metric-icon completed"><i class="fa-solid fa-circle-check"></i></div>
          <div>
            <div class="metric-val" id="metricCompleted">–</div>
            <div class="metric-lbl">Completed Today</div>
          </div>
        </div>
      </div>
      <?php endif; ?>

      <?php if ($page === 'active'): ?>
      <div class="section-title"><i class="fa-solid fa-route"></i> Orders in Progress</div>
      <div class="delivery-grid" id="activeGrid">
        <div style="grid-column:1/-1;text-align:center;padding:2rem;color:var(--text-secondary);">
          <i class="fa-solid fa-spinner fa-spin"></i> Loading active deliveries…
        </div>
      </div>

      <?php elseif ($page === 'ready'): ?>
      <div class="section-title"><i class="fa-solid fa-utensils"></i> Kitchen Orders Ready for Pickup</div>
      <div class="delivery-grid" id="readyGrid">
        <div style="grid-column:1/-1;text-align:center;padding:2rem;color:var(--text-secondary);">
          <i class="fa-solid fa-spinner fa-spin"></i> Checking kitchen orders…
        </div>
      </div>

      <?php elseif ($page === 'history'): ?>
      <div class="section-title"><i class="fa-solid fa-clock-rotate-left"></i> Completed Deliveries History</div>
      <div class="delivery-grid" id="historyGrid">
        <div style="grid-column:1/-1;text-align:center;padding:2rem;color:var(--text-secondary);">
          <i class="fa-solid fa-spinner fa-spin"></i> Loading history…
        </div>
      </div>

      <?php elseif ($page === 'account'): ?>
      <?php include __DIR__ . '/../shared/account-tabs.php'; ?>
      <?php endif; ?>

    </div>
  </main>

  <div class="toast-container" id="toastContainer"></div>

  <script>
    const CURRENT_PAGE = '<?php echo $page; ?>';
    const API_BASE     = '../../backend/api';
  </script>
  <script src="../../assets/js/delivery.js?v=<?php echo time(); ?>"></script>
</body>
</html>
