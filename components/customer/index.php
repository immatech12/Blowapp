<?php
/**
 * Blow — Customer Marketplace
 * Main customer shopping page. Session-protected.
 */
require_once __DIR__ . '/../../backend/includes/session.php';
require_once __DIR__ . '/../../backend/config/paystack.php';

if (!isLoggedIn() || getCurrentUserRole() !== 'customer') {
    header('Location: /Blowapp/components/auth/login.php');
    exit;
}

$userName    = $_SESSION['user_name'] ?? 'Customer';
$userEmail   = $_SESSION['user_email'] ?? '';
$userInitial = strtoupper(substr($userName, 0, 1));
$firstName   = htmlspecialchars(explode(' ', $userName)[0]);

// Determine which page to show
$page       = $_GET['page'] ?? 'shop';
$validPages = ['shop', 'cart', 'orders', 'account', 'food_detail'];
if (!in_array($page, $validPages)) $page = 'shop';
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Blow — <?php echo ucfirst($page === 'food_detail' ? 'Dish Details' : $page); ?></title>
  
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css">

  <link rel="stylesheet" href="/Blowapp/assets/css/variables.css?v=<?php echo time(); ?>">
  <link rel="stylesheet" href="/Blowapp/assets/css/base.css?v=<?php echo time(); ?>">
  <link rel="stylesheet" href="/Blowapp/assets/css/customer-v2.css?v=<?php echo time(); ?>">
  <link rel="icon" href="/Blowapp/assets/images/logo-mark.png" type="image/png">
</head>
<body class="customer-body" data-page="<?php echo $page; ?>">

  <!-- ── App Header (Modern Glass Layout) ──────────────────────────────── -->
  <header class="app-header">
    <div class="app-header-inner">
      
      <!-- 1. Left: Pure Brand Logo -->
      <a href="index.php?page=shop" class="app-logo" title="Blow Home">
        <img src="/Blowapp/assets/images/logo-mark.png" alt="Blow" class="app-logo-img">
      </a>

      <!-- 2. Center: Rounded Search Pill Bar with Action Button -->
      <div class="app-search-bar" id="searchBar">
        <input type="text" id="searchInput" placeholder="Search dishes, burgers, pizza..." autocomplete="off">
        <button type="button" class="search-clear-btn" id="searchClear" style="display:none;"><i class="fa-solid fa-xmark"></i></button>
        <button type="button" class="search-submit-btn" id="searchSubmit" title="Search">
          <i class="fa-solid fa-magnifying-glass"></i>
        </button>
      </div>

      <!-- 3. Right: Modern Action Icons (Order, Cart, Account) -->
      <div class="app-header-actions">
        <!-- Order History Icon Button -->
        <a href="index.php?page=orders" class="header-action-btn <?php echo $page==='orders'?'active':''; ?>" title="My Orders">
          <i class="fa-solid fa-receipt"></i>
        </a>

        <!-- Shopping Cart Icon Button with Counter -->
        <a href="index.php?page=cart" class="header-action-btn <?php echo $page==='cart'?'active':''; ?>" id="cartBtn" title="Shopping Cart">
          <i class="fa-solid fa-cart-shopping"></i>
          <span class="header-cart-badge" id="cartBadge" style="display: none;">0</span>
        </a>

        <!-- Account Avatar Button & Dropdown -->
        <div class="app-profile-wrap">
          <button class="header-avatar-btn" id="accountToggle" title="Account Menu">
            <div class="header-avatar-circle"><?php echo $userInitial; ?></div>
          </button>

          <!-- Dropdown Menu -->
          <div class="app-profile-menu" id="accountMenu">
            <div class="apm-header">
              <div class="apm-avatar"><?php echo $userInitial; ?></div>
              <div class="apm-user-meta">
                <strong><?php echo htmlspecialchars($userName); ?></strong>
                <span><?php echo htmlspecialchars($userEmail); ?></span>
              </div>
            </div>
            <div class="apm-links">
              <a href="index.php?page=account"><i class="fa-solid fa-user-gear"></i> Settings</a>
              <a href="index.php?page=orders"><i class="fa-solid fa-receipt"></i> My Orders</a>
            </div>
            <div class="apm-footer">
              <button id="logoutBtn"><i class="fa-solid fa-right-from-bracket"></i> Sign Out</button>
            </div>
          </div>
        </div>
      </div>

    </div>
  </header>

  <!-- ── Main Content Container ────────────────────────────────────────── -->
  <div class="main-layout-container">

    <!-- ── SHOP PAGE ───────────────────────────────────────────────────── -->
    <?php if ($page === 'shop'): ?>
    
    <!-- Hero Banner with Permanent Vibrant Food Background & Glass Advert Card -->
    <section class="hero-banner" id="heroBanner">
      <div class="hero-single-bg" style="background-image: url('/Blowapp/assets/images/landing/hero_food_1.jpg');"></div>
      <div class="hero-glass-scrim"></div>

      <div class="hero-banner-inner">
        <!-- Left Greeting Card -->
        <div class="hero-banner-text">
          <span class="hero-badge"><i class="fa-solid fa-bolt"></i> Daily Specials</span>
          <h1>Welcome, <?php echo $firstName; ?>! 👋</h1>
          <p>Hot, chef-crafted gourmet meals delivered straight to your door in under 30 minutes.</p>
          <div class="hero-promo-pill">
            <i class="fa-solid fa-tag"></i> 20% OFF with code <strong>BLOW20</strong>
          </div>
        </div>

        <!-- Right Glass Advert Card -->
        <div class="hero-banner-visual">
          <div class="hero-glass-advert">
            <span class="advert-badge"><i class="fa-solid fa-fire"></i> Featured Dish</span>
            <div class="advert-img-wrap">
              <img src="/Blowapp/assets/images/foods/burger_smash.jpg" alt="Smash Burger">
            </div>
            <div class="advert-info">
              <strong>Smash Double Burger</strong>
              <div class="advert-row">
                <span class="advert-price">₦8,500</span>
                <a href="index.php?page=food_detail&id=2" class="advert-btn">Order Now</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Categories Strip -->
    <div class="categories-strip">
      <div class="categories-strip-inner" id="categoryScroll">
        <button class="cat-chip active" data-category="all">
          <i class="fa-solid fa-grip"></i> All Dishes
        </button>
      </div>
    </div>

    <!-- Food Section Grid -->
    <main class="food-section">
      <div class="food-section-header">
        <div>
          <h2 id="sectionTitle">Explore Menu</h2>
          <p class="section-subtitle">Select your favorite meal to view details or add to cart</p>
        </div>
        <span class="food-count-badge" id="foodCount">Loading dishes...</span>
      </div>
      <div class="food-grid" id="foodGrid">
        <!-- Food cards populated by JS -->
      </div>
    </main>

    <!-- ── FOOD DETAIL PAGE ────────────────────────────────────────────── -->
    <?php elseif ($page === 'food_detail'): ?>
    <main class="container food-detail-page">
      <a href="index.php?page=shop" class="back-link"><i class="fa-solid fa-arrow-left"></i> Back to Menu</a>
      <div class="fd-container" id="foodDetailContainer">
        <div class="loading-spinner"><i class="fa-solid fa-spinner fa-spin"></i></div>
      </div>
    </main>

    <!-- ── CART & CHECKOUT PAGE ────────────────────────────────────────── -->
    <?php elseif ($page === 'cart'): ?>
    <main class="container cart-page">
      <h1 class="page-title"><i class="fa-solid fa-bag-shopping"></i> Checkout & Order</h1>
      <div id="cartContent">
        <div class="loading-spinner"><i class="fa-solid fa-spinner fa-spin"></i></div>
      </div>
    </main>

    <!-- ── ORDERS PAGE ─────────────────────────────────────────────────── -->
    <?php elseif ($page === 'orders'): ?>
    <main class="container orders-page">
      <div class="orders-header-row">
        <div>
          <h1 class="page-title"><i class="fa-solid fa-receipt"></i> Order History</h1>
          <p class="section-subtitle">Track active kitchen preparation and previous meals</p>
        </div>
        <a href="index.php?page=shop" class="btn btn-secondary"><i class="fa-solid fa-plus"></i> Order More</a>
      </div>
      
      <div class="orders-filter-bar" id="ordersFilterBar">
        <button class="order-filter active" data-filter="all">All Orders</button>
        <button class="order-filter" data-filter="pending">Pending</button>
        <button class="order-filter" data-filter="preparing">Kitchen</button>
        <button class="order-filter" data-filter="on_the_way">On the Way</button>
        <button class="order-filter" data-filter="completed">Completed</button>
      </div>

      <div id="ordersContent">
        <div class="loading-spinner"><i class="fa-solid fa-spinner fa-spin"></i></div>
      </div>
    </main>

    <!-- ── ACCOUNT PAGE ────────────────────────────────────────────────── -->
    <?php elseif ($page === 'account'): ?>
    <main class="content-area content-narrow">
      <?php include __DIR__ . '/../shared/account-tabs.php'; ?>
    </main>
    <?php endif; ?>

  </div>

  <!-- Toast Container -->
  <div class="toast-container" id="toastContainer"></div>

  <!-- Paystack Inline Popup JS -->
  <script src="https://js.paystack.co/v1/inline.js"></script>

  <!-- JS Setup -->
  <script>
    const CURRENT_PAGE         = '<?php echo $page; ?>';
    const API_BASE             = '../../backend/api';
    const URL_PARAMS           = new URLSearchParams(window.location.search);
    const PAYSTACK_PUBLIC_KEY  = '<?php echo PAYSTACK_PUBLIC_KEY; ?>';
    const CURRENT_USER_EMAIL   = '<?php echo addslashes($userEmail); ?>';
    const CURRENT_USER_NAME    = '<?php echo addslashes($userName); ?>';
  </script>
  <script src="/Blowapp/assets/js/customer-v2.js?v=<?php echo time(); ?>"></script>
</body>
</html>