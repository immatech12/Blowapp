<?php
/**
 * Blow — Staff Dashboard
 * Restaurant operations: orders, food availability.
 */
require_once __DIR__ . '/../../backend/includes/session.php';

if (!isLoggedIn() || getCurrentUserRole() !== 'staff') {
    header('Location: /Blowapp/components/auth/login.php');
    exit;
}

$userName    = $_SESSION['user_name'] ?? 'Staff';
$userInitial = strtoupper(substr($userName, 0, 1));
$page        = $_GET['page'] ?? 'orders';
$validPages  = ['orders', 'menu', 'account'];
if (!in_array($page, $validPages)) $page = 'orders';

$pageTitles = [
    'orders'  => 'Orders',
    'menu'    => 'Menu Management',
    'account' => 'Account Settings',
];
$pageTitle = $pageTitles[$page] ?? 'Staff Dashboard';
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Staff Dashboard — Blow</title>
  <meta name="description" content="Manage incoming orders, update food status, and keep the kitchen running.">

  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css">

  <link rel="stylesheet" href="/Blowapp/assets/css/variables.css?v=<?php echo time(); ?>">
  <link rel="stylesheet" href="/Blowapp/assets/css/base.css?v=<?php echo time(); ?>">
  <link rel="stylesheet" href="/Blowapp/assets/css/staff.css?v=<?php echo time(); ?>">
  <link rel="icon" href="/Blowapp/assets/images/logo-mark.png" type="image/png">
</head>
<body class="staff-body">

  <!-- Sidebar overlay (mobile) -->
  <div class="sidebar-overlay" id="sidebarOverlay"></div>

  <!-- ── Sidebar ─────────────────────────────────────────────────── -->
  <aside class="staff-sidebar" id="sidebar">
    <a href="/Blowapp/" class="sb-brand">
      <img src="/Blowapp/assets/images/logo-mark.png" alt="Blow" height="46">
    </a>

    <nav class="sb-nav">
      <a href="index.php?page=orders" class="sb-nav-item <?php echo $page==='orders'?'active':''; ?>">
        <i class="fa-solid fa-list-check"></i>
        Orders
        <span class="sb-nav-badge" id="pendingBadge" style="display:none">0</span>
      </a>
      <a href="index.php?page=menu" class="sb-nav-item <?php echo $page==='menu'?'active':''; ?>">
        <i class="fa-solid fa-utensils"></i>
        Menu
      </a>
      <a href="index.php?page=account" class="sb-nav-item <?php echo $page==='account'?'active':''; ?>">
        <i class="fa-solid fa-user-gear"></i>
        Account
      </a>
    </nav>

    <div class="sb-footer">
      <div class="sb-user">
        <div class="sb-user-avatar"><?php echo $userInitial; ?></div>
        <div class="sb-user-info">
          <div class="sb-user-name"><?php echo htmlspecialchars($userName); ?></div>
          <div class="sb-user-role">Staff</div>
        </div>
        <button class="sb-logout" id="logoutBtn" title="Log out">
          <i class="fa-solid fa-right-from-bracket"></i>
        </button>
      </div>
    </div>
  </aside>

  <!-- ── Main ────────────────────────────────────────────────────── -->
  <main class="staff-main">
    <div class="staff-topbar">
      <div style="display:flex;align-items:center;gap:12px;">
        <button class="mobile-menu-btn" id="mobileMenuBtn"><i class="fa-solid fa-bars"></i></button>
        <h1><?php echo $pageTitle; ?></h1>
      </div>
      <div class="topbar-role-badge kitchen-badge">
        <i class="fa-solid fa-fire-burner"></i> Kitchen
      </div>
      <div class="topbar-right">
        <span class="topbar-time" id="topbarTime"></span>
      </div>
    </div>

    <div class="staff-content">

      <?php if ($page === 'orders'): ?>
      <!-- ── Stats ─────────────────────────────────────────────── -->
      <div class="stats-grid" id="statsGrid">
        <div class="stat-card">
          <div class="stat-icon pending"><i class="fa-solid fa-clock"></i></div>
          <div class="stat-info">
            <div class="stat-number" id="statPending">–</div>
            <div class="stat-label">Pending</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon active"><i class="fa-solid fa-fire-burner"></i></div>
          <div class="stat-info">
            <div class="stat-number" id="statActive">–</div>
            <div class="stat-label">In Kitchen</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon ready"><i class="fa-solid fa-bell-concierge"></i></div>
          <div class="stat-info">
            <div class="stat-number" id="statReady">–</div>
            <div class="stat-label">Ready</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon total"><i class="fa-solid fa-chart-simple"></i></div>
          <div class="stat-info">
            <div class="stat-number" id="statTotal">–</div>
            <div class="stat-label">Today</div>
          </div>
        </div>
      </div>

      <!-- ── Filter Tabs ───────────────────────────────────────── -->
      <div class="filter-bar" id="filterBar">
        <button class="filter-tab active" data-filter="active">Active</button>
        <button class="filter-tab" data-filter="all">All</button>
        <button class="filter-tab" data-filter="pending">Pending</button>
        <button class="filter-tab" data-filter="accepted">Accepted</button>
        <button class="filter-tab" data-filter="preparing">Preparing</button>
        <button class="filter-tab" data-filter="ready">Ready</button>
        <button class="filter-tab" data-filter="completed">Completed</button>
      </div>

      <!-- ── Orders Grid ───────────────────────────────────────── -->
      <div class="orders-grid" id="ordersGrid">
        <div class="empty-state">
          <i class="fa-solid fa-spinner fa-spin"></i>
          <p>Loading orders…</p>
        </div>
      </div>

      <!-- ── Order Detail Modal ────────────────────────────────── -->
      <div class="detail-overlay" id="detailOverlay">
        <div class="detail-modal">
          <div class="detail-header">
            <h2 id="detailTitle">Order #—</h2>
            <button class="detail-close" id="detailClose"><i class="fa-solid fa-xmark"></i></button>
          </div>
          <div id="detailBody"></div>
        </div>
      </div>

      <?php elseif ($page === 'menu'): ?>
      <!-- ── Menu Management ───────────────────────────────────── -->
      <div class="menu-grid" id="menuGrid">
        <div class="empty-state">
          <i class="fa-solid fa-spinner fa-spin"></i>
          <p>Loading menu…</p>
        </div>
      </div>

      <?php elseif ($page === 'account'): ?>
      <?php include __DIR__ . '/../shared/account-tabs.php'; ?>

      <?php endif; ?>

    </div>
  </main>

  <!-- Toast -->
  <div class="toast-container" id="toastContainer"></div>

  <script>
    const CURRENT_PAGE = '<?php echo $page; ?>';
    const API_BASE     = '../../backend/api';
  </script>
  <script src="/Blowapp/assets/js/staff.js?v=<?php echo time(); ?>"></script>
</body>
</html>
