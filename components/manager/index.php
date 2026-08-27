<?php
/**
 * Blow — Manager Dashboard
 * Overview, orders management, menu control, user/staff directory.
 */
require_once __DIR__ . '/../../backend/includes/session.php';

if (!isLoggedIn() || getCurrentUserRole() !== 'manager') {
    header('Location: /Blowapp/components/auth/login.php');
    exit;
}

$userName    = $_SESSION['user_name'] ?? 'Manager';
$userInitial = strtoupper(substr($userName, 0, 1));
$page        = $_GET['page'] ?? 'overview';
$validPages  = ['overview', 'orders', 'menu', 'staff', 'account'];
if (!in_array($page, $validPages)) $page = 'overview';

$pageTitles = [
    'overview' => 'Executive Overview & Sales',
    'orders'   => 'Orders Management',
    'menu'     => 'Food Menu Control',
    'staff'    => 'User & Staff Directory',
    'account'  => 'Account Settings',
];
$pageTitle = $pageTitles[$page] ?? 'Manager Dashboard';
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Manager Dashboard — Blow</title>
  
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css">
  
  <link rel="stylesheet" href="/Blowapp/assets/css/variables.css?v=<?php echo time(); ?>">
  <link rel="stylesheet" href="/Blowapp/assets/css/base.css?v=<?php echo time(); ?>">
  <link rel="stylesheet" href="/Blowapp/assets/css/manager.css?v=<?php echo time(); ?>">
  <link rel="icon" href="/Blowapp/assets/images/logo-mark.png" type="image/png">
</head>
<body class="manager-body">

  <div class="sidebar-overlay" id="sidebarOverlay"></div>

  <!-- ── Sidebar ─────────────────────────────────────────────────── -->
  <aside class="manager-sidebar" id="sidebar">
    <a href="/Blowapp/" class="mgr-brand">
      <img src="/Blowapp/assets/images/logo-mark.png" alt="Blow" height="46">
    </a>

    <nav class="mgr-nav">
      <a href="index.php?page=overview" class="mgr-nav-item <?php echo $page==='overview'?'active':''; ?>">
        <i class="fa-solid fa-chart-pie"></i>
        Overview
      </a>
      <a href="index.php?page=orders" class="mgr-nav-item <?php echo $page==='orders'?'active':''; ?>">
        <i class="fa-solid fa-list-check"></i>
        Orders
      </a>
      <a href="index.php?page=menu" class="mgr-nav-item <?php echo $page==='menu'?'active':''; ?>">
        <i class="fa-solid fa-utensils"></i>
        Menu
      </a>
      <a href="index.php?page=staff" class="mgr-nav-item <?php echo $page==='staff'?'active':''; ?>">
        <i class="fa-solid fa-users"></i>
        Staff
      </a>
      <a href="index.php?page=account" class="mgr-nav-item <?php echo $page==='account'?'active':''; ?>">
        <i class="fa-solid fa-user-gear"></i>
        Account
      </a>
    </nav>
    <div class="mgr-footer">
      <div class="mgr-user">
        <div class="mgr-avatar"><?php echo htmlspecialchars($userInitial); ?></div>
        <div class="mgr-user-info">
          <span class="mgr-user-name"><?php echo htmlspecialchars($userName); ?></span>
          <span class="mgr-user-role">Manager</span>
        </div>
        <button class="mgr-logout" id="logoutBtn" title="Log out">
          <i class="fa-solid fa-right-from-bracket"></i>
        </button>
      </div>
    </div>
  </aside>

  <!-- ── Main Content ────────────────────────────────────────────── -->
  <main class="manager-main">
    <div class="mgr-topbar">
      <div style="display:flex;align-items:center;gap:12px;">
        <button class="mobile-menu-btn" id="mobileMenuBtn"><i class="fa-solid fa-bars"></i></button>
        <h1><?php echo $pageTitle; ?></h1>
      </div>
      <div class="topbar-role-badge manager-badge">
        <i class="fa-solid fa-briefcase"></i> Manager
      </div>
      <div style="display:flex;align-items:center;gap:14px;">
        <?php if ($page === 'menu'): ?>
          <button class="btn btn-accent" id="openAddFoodModal" style="padding:9px 18px;font-size:0.85rem;">
            <i class="fa-solid fa-plus"></i> Add New Food Item
          </button>
        <?php endif; ?>
        <span id="topbarDate" style="font-size:0.85rem;color:var(--text-secondary);font-weight:500;"></span>
      </div>
    </div>

    <div class="mgr-content">

      <?php if ($page === 'overview'): ?>
      <!-- KPIs -->
      <div class="kpi-grid">
        <div class="kpi-card success">
          <div class="kpi-head">
            <span class="kpi-title">Total Revenue</span>
            <i class="fa-solid fa-dollar-sign kpi-icon"></i>
          </div>
          <div class="kpi-value" id="kpiTotalSales">₦0.00</div>
        </div>
        <div class="kpi-card accent">
          <div class="kpi-head">
            <span class="kpi-title">Revenue Today</span>
            <i class="fa-solid fa-sack-dollar kpi-icon"></i>
          </div>
          <div class="kpi-value" id="kpiTodaySales">₦0.00</div>
        </div>
        <div class="kpi-card info">
          <div class="kpi-head">
            <span class="kpi-title">Total Orders</span>
            <i class="fa-solid fa-receipt kpi-icon"></i>
          </div>
          <div class="kpi-value" id="kpiOrders">0</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-head">
            <span class="kpi-title">Registered Customers</span>
            <i class="fa-solid fa-users kpi-icon"></i>
          </div>
          <div class="kpi-value" id="kpiCustomers">0</div>
        </div>
      </div>

      <!-- Recent Orders Table -->
      <div class="card-box">
        <div class="card-box-head">
          <h2 class="card-box-title"><i class="fa-solid fa-clock-rotate-left"></i> Recent Activity</h2>
          <a href="index.php?page=orders" class="btn btn-secondary" style="padding:6px 14px;font-size:0.8rem;">View All Orders</a>
        </div>
        <div class="data-table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Status</th>
                <th>Total</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody id="recentOrdersBody">
              <tr><td colspan="5" style="text-align:center;">Loading overview…</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <?php elseif ($page === 'orders'): ?>
      <div class="card-box">
        <div class="card-box-head">
          <h2 class="card-box-title"><i class="fa-solid fa-receipt"></i> System Orders History</h2>
          <div class="ch-search" style="max-width:300px;">
            <i class="fa-solid fa-magnifying-glass"></i>
            <input type="text" id="orderSearchInput" placeholder="Filter customer or order #…">
          </div>
        </div>
        <div class="data-table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Rider</th>
                <th>Status</th>
                <th>Items</th>
                <th>Address</th>
                <th>Total</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody id="allOrdersBody">
              <tr><td colspan="8" style="text-align:center;">Loading orders…</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <?php elseif ($page === 'menu'): ?>
      <div class="card-box">
        <div class="card-box-head">
          <h2 class="card-box-title"><i class="fa-solid fa-utensils"></i> Food Menu Directory</h2>
        </div>
        <div class="data-table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Image</th>
                <th>Item Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Status</th>
                <th style="text-align:right;">Actions</th>
              </tr>
            </thead>
            <tbody id="foodMenuBody">
              <tr><td colspan="6" style="text-align:center;">Loading menu items…</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <?php elseif ($page === 'staff'): ?>
      <div class="card-box">
        <div class="card-box-head">
          <h2 class="card-box-title"><i class="fa-solid fa-users"></i> Users & Role Management</h2>
        </div>
        <div class="data-table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>User ID</th>
                <th>Full Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Joined Date</th>
              </tr>
            </thead>
            <tbody id="usersBody">
              <tr><td colspan="5" style="text-align:center;">Loading users…</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <?php elseif ($page === 'account'): ?>
      <?php include __DIR__ . '/../shared/account-tabs.php'; ?>
      <?php endif; ?>

    </div>
  </main>

  <!-- ── Add / Edit Food Modal ────────────────────────────────────── -->
  <div class="mgr-modal-overlay" id="foodModal">
    <div class="mgr-modal">
      <div class="mgr-modal-header">
        <h2 id="foodModalTitle">Add New Food Item</h2>
        <button class="detail-close" id="foodModalClose"><i class="fa-solid fa-xmark"></i></button>
      </div>
      <form class="mgr-form" id="foodForm">
        <input type="hidden" id="foodId" value="">

        <div class="form-group">
          <label for="foodName">Food Item Name *</label>
          <input type="text" id="foodName" placeholder="e.g. Double Bacon Cheeseburger" required>
        </div>

        <div class="mgr-form-row">
          <div class="form-group">
            <label for="foodCategory">Category *</label>
            <select id="foodCategory" required>
              <option value="">Select Category</option>
            </select>
          </div>

          <div class="form-group">
            <label for="foodPrice">Price (₦) *</label>
            <input type="number" step="0.01" id="foodPrice" placeholder="8500" required>
          </div>
        </div>

        <div class="form-group">
          <label for="foodDescription">Description</label>
          <textarea id="foodDescription" rows="3" placeholder="Short appetizing description of ingredients…"></textarea>
        </div>

        <div class="form-group">
          <label for="foodImageFile"><i class="fa-solid fa-cloud-arrow-up"></i> Upload Food Image From Device</label>
          <input type="file" id="foodImageFile" accept="image/*" style="padding:10px 14px;background:#fff;border-radius:12px;border:1.5px dashed rgba(0,0,0,0.15);cursor:pointer;">
        </div>
        <div class="form-group">
          <label for="foodImageUrl">Or Image URL (Optional)</label>
          <input type="text" id="foodImageUrl" placeholder="/Blowapp/assets/images/foods/dish.jpg">
        </div>

        <div class="form-group checkbox-group" style="display:flex;align-items:center;gap:10px;margin-top:5px;">
          <input type="checkbox" id="foodAvailable" checked style="width:auto;margin:0;">
          <span style="font-size:0.88rem;font-weight:600;color:var(--text);">Available for Customer Ordering</span>
        </div>

        <div class="mgr-form-actions">
          <button type="button" class="btn btn-secondary" id="foodModalCancel">Cancel</button>
          <button type="submit" class="btn btn-primary" id="saveFoodBtn">Save Food Item</button>
        </div>
      </form>
    </div>
  </div>

  <!-- Toast -->
  <div class="toast-container" id="toastContainer"></div>

  <script>
    const CURRENT_PAGE = '<?php echo $page; ?>';
    const API_BASE     = '../../backend/api';
  </script>
  <script src="/Blowapp/assets/js/manager.js?v=<?php echo time(); ?>"></script>
</body>
</html>