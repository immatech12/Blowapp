<?php
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}
$isLoggedIn = isset($_SESSION['user_id']);
$dashboardLink = '/Blowapp/';
$orderLink = 'components/auth/register.php';

if ($isLoggedIn) {
    $role = $_SESSION['user_role'] ?? '';
    if ($role === 'customer') $dashboardLink = 'components/customer/index.php';
    elseif ($role === 'manager') $dashboardLink = 'components/manager/index.php';
    elseif ($role === 'staff') $dashboardLink = 'components/staff/index.php';
    elseif ($role === 'delivery') $dashboardLink = 'components/delivery/index.php';
    $orderLink = $dashboardLink;
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Blow — From Craving to Your Door</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css">
  <link rel="stylesheet" href="assets/css/landing.css?v=<?php echo time(); ?>">
</head>
<body>

<!-- ============ 01. HEADER / NAV ============ -->
<header class="nav" id="mainNav">
  <div class="nav-inner">
    <a href="#home" class="nav-logo">
      <img src="assets/images/logo.png" alt="Blow logo" onerror="this.style.display='none'; this.nextElementSibling.style.display='inline'">
      <span class="nav-logo-fallback" style="display:none">blow</span>
    </a>
    <nav class="nav-links">
      <a href="#home">Home</a>
      <a href="#menu">Menu</a>
      <a href="#how-it-works">How It Works</a>
      <a href="#why-us">Why Us</a>
      <a href="#footer">Contact</a>
    </nav>
    <div class="nav-actions">
      <?php if ($isLoggedIn): ?>
        <a href="<?php echo $dashboardLink; ?>" class="nav-login">Dashboard</a>
        <a href="<?php echo $dashboardLink; ?>" class="glass-btn glass-btn--solid">Order Now</a>
      <?php else: ?>
        <a href="components/auth/login.php" class="nav-login">Login</a>
        <a href="components/auth/register.php" class="glass-btn glass-btn--solid">Order Now</a>
      <?php endif; ?>
    </div>
  </div>
</header>

<!-- ============ 02. HERO SECTION ============ -->
<section class="hero" id="home">
  <div class="hero-visual">
    <div class="hero-videos">
      <video class="hero-video active" data-index="0" src="assets/videos/herovideo1.mp4" autoplay muted loop playsinline preload="auto"></video>
      <video class="hero-video" data-index="1" src="assets/videos/herovideo2.mp4" muted loop playsinline preload="auto"></video>
      <video class="hero-video" data-index="2" src="assets/videos/herovideo3.mp4" muted loop playsinline preload="auto"></video>
    </div>
    <div class="hero-fallback-bg"></div>
    <div class="hero-gradient"></div>

    <div class="hero-copy">
      <div class="hero-slide active" data-slide="0">
        <h1 class="hero-title">Good food should be<br>hard to resist.</h1>
        <p class="hero-subtitle">Freshly prepared gourmet dishes made with passion and delivered hot.</p>
        <div class="hero-ctas">
          <a href="<?php echo $orderLink; ?>" class="glass-btn glass-btn--solid glass-btn--lg">Order Now <i class="fa-solid fa-arrow-right" style="margin-left:8px;"></i></a>
          <a href="#menu" class="glass-btn glass-btn--lg">Explore Menu</a>
        </div>
      </div>
      <div class="hero-slide" data-slide="1">
        <h1 class="hero-title">Your favorite meal.<br>A few clicks away.</h1>
        <p class="hero-subtitle">Choose from artisanal burgers, handcrafted pizza, and fresh sushi.</p>
        <div class="hero-ctas">
          <a href="<?php echo $orderLink; ?>" class="glass-btn glass-btn--solid glass-btn--lg">Start Your Order <i class="fa-solid fa-arrow-right" style="margin-left:8px;"></i></a>
        </div>
      </div>
      <div class="hero-slide" data-slide="2">
        <h1 class="hero-title">From our kitchen<br>straight to your door.</h1>
        <p class="hero-subtitle">Fast, temperature-controlled delivery in 25 minutes or less.</p>
        <div class="hero-ctas">
          <a href="<?php echo $orderLink; ?>" class="glass-btn glass-btn--solid glass-btn--lg">Order Your Meal <i class="fa-solid fa-arrow-right" style="margin-left:8px;"></i></a>
        </div>
      </div>
    </div>

    <div class="hero-indicators">
      <button class="hero-dot active" data-goto="0" aria-label="Slide 1"></button>
      <button class="hero-dot" data-goto="1" aria-label="Slide 2"></button>
      <button class="hero-dot" data-goto="2" aria-label="Slide 3"></button>
    </div>
  </div>
</section>

<!-- ============ 03. TRUST / BENEFITS STRIP ============ -->
<section class="trust-strip">
  <div class="trust-item"><span class="trust-num">15k+</span><span class="trust-label">Happy customers</span></div>
  <div class="trust-item"><span class="trust-num">25 min</span><span class="trust-label">Avg. delivery time</span></div>
  <div class="trust-item"><span class="trust-num">4.9★</span><span class="trust-label">Average rating</span></div>
  <div class="trust-item"><span class="trust-num">120+</span><span class="trust-label">Dishes on the menu</span></div>
</section>

<!-- ============ 04. FOOD CATEGORIES ============ -->
<section class="categories" id="menu">
  <p class="eyebrow reveal">Browse</p>
  <h2 class="section-heading reveal">Food Categories</h2>
  <div class="category-grid">
    <div class="category-card reveal">
      <img src="assets/images/foods/burger_smash.jpg" alt="Burgers">
      <span>Burgers</span>
    </div>
    <div class="category-card reveal">
      <img src="assets/images/foods/pizza_diavola.jpg" alt="Pizza">
      <span>Pizza</span>
    </div>
    <div class="category-card reveal">
      <img src="assets/images/foods/sushi_salmon.jpg" alt="Sushi">
      <span>Sushi</span>
    </div>
    <div class="category-card reveal">
      <img src="assets/images/foods/bowl_quinoa.jpg" alt="Salads">
      <span>Salads</span>
    </div>
    <div class="category-card reveal">
      <img src="assets/images/foods/dessert_lavacake.jpg" alt="Desserts">
      <span>Desserts</span>
    </div>
    <div class="category-card reveal">
      <img src="assets/images/foods/drink_lemonade.jpg" alt="Drinks">
      <span>Drinks</span>
    </div>
  </div>
</section>

<!-- ============ 05. POPULAR / FEATURED FOOD ============ -->
<section class="featured">
  <p class="eyebrow reveal">Loved by many</p>
  <h2 class="section-heading reveal">Popular Right Now</h2>
  <div class="featured-grid">
    <div class="food-card reveal">
      <img src="assets/images/foods/burger_smash.jpg" alt="Smash burger">
      <div class="food-card-body">
        <h3>Double Smash Burger</h3>
        <p class="food-price">₦8,500</p>
        <a href="<?php echo $orderLink; ?>" class="glass-btn glass-btn--solid glass-btn--sm" style="text-align:center;">Order Now</a>
      </div>
    </div>
    <div class="food-card reveal">
      <img src="assets/images/foods/pizza_margherita.jpg" alt="Pepperoni pizza">
      <div class="food-card-body">
        <h3>Pepperoni Supreme</h3>
        <p class="food-price">₦11,000</p>
        <a href="<?php echo $orderLink; ?>" class="glass-btn glass-btn--solid glass-btn--sm" style="text-align:center;">Order Now</a>
      </div>
    </div>
    <div class="food-card reveal">
      <img src="assets/images/foods/sushi_dragon.jpg" alt="Sushi platter">
      <div class="food-card-body">
        <h3>Signature Sushi Set</h3>
        <p class="food-price">₦14,500</p>
        <a href="<?php echo $orderLink; ?>" class="glass-btn glass-btn--solid glass-btn--sm" style="text-align:center;">Order Now</a>
      </div>
    </div>
    <div class="food-card reveal">
      <img src="assets/images/foods/dessert_tiramisu.jpg" alt="Dessert Tiramisu">
      <div class="food-card-body">
        <h3>Classic Italian Tiramisu</h3>
        <p class="food-price">₦6,950</p>
        <a href="<?php echo $orderLink; ?>" class="glass-btn glass-btn--solid glass-btn--sm" style="text-align:center;">Order Now</a>
      </div>
    </div>
  </div>
</section>

<!-- ============ 06. HOW IT WORKS (CLEAN MODERN 3-STEP GRID) ============ -->
<section class="how-it-works-section" id="how-it-works">
  <div class="how-it-works-container">
    <div class="hiw-header text-center">
      <p class="eyebrow reveal">Seamless Experience</p>
      <h2 class="section-heading reveal">How Blow Works</h2>
      <p class="hiw-subtitle reveal">From craving to your door in three simple, frictionless steps.</p>
    </div>

    <div class="hiw-grid">
      <!-- Step 1 -->
      <div class="hiw-card reveal">
        <div class="hiw-card-img-wrap">
          <img src="assets/images/foods/burger_bacon.jpg" alt="The Craving">
          <span class="hiw-step-badge">01</span>
        </div>
        <div class="hiw-card-content">
          <span class="hiw-tag">The Craving</span>
          <h3>Explore & Choose</h3>
          <p>Browse our curated menu of chef-crafted burgers, artisan pizza, asian bowls, and fresh drinks.</p>
        </div>
      </div>

      <!-- Step 2 -->
      <div class="hiw-card reveal">
        <div class="hiw-card-img-wrap">
          <img src="assets/images/foods/pizza_prosciutto.jpg" alt="The Order">
          <span class="hiw-step-badge">02</span>
        </div>
        <div class="hiw-card-content">
          <span class="hiw-tag">The Order</span>
          <h3>Instant Secure Checkout</h3>
          <p>A few quick clicks with instant Paystack online payment or cash on delivery. Zero friction.</p>
        </div>
      </div>

      <!-- Step 3 -->
      <div class="hiw-card reveal">
        <div class="hiw-card-img-wrap">
          <img src="assets/images/landing/delivery_feature.jpg" alt="The Arrival">
          <span class="hiw-step-badge">03</span>
        </div>
        <div class="hiw-card-content">
          <span class="hiw-tag">The Arrival</span>
          <h3>Fast Hot Delivery</h3>
          <p>Track your food in real-time as our dedicated riders deliver your meal fresh and piping hot.</p>
        </div>
      </div>
    </div>
  </div>
</section>

<!-- ============ 07. WHY CHOOSE US ============ -->
<section class="why-us" id="why-us">
  <div class="why-us-copy">
    <p class="eyebrow reveal">Why Blow</p>
    <h2 class="section-heading reveal">Fresh. Fast.<br>Friendly. Premium.</h2>
    <p class="why-us-text reveal">We built Blow to deliver the best parts of dining out — without the wait, the guesswork, or the cold food.</p>
  </div>
  <div class="why-us-grid">
    <div class="why-item reveal">
      <div class="why-icon"><i class="fa-solid fa-bolt"></i></div>
      <h4>Fast Delivery</h4>
      <p>Hot, fresh gourmet food at your door in 25 minutes or less.</p>
    </div>
    <div class="why-item reveal">
      <div class="why-icon"><i class="fa-solid fa-leaf"></i></div>
      <h4>Fresh Ingredients</h4>
      <p>Artisanal recipes sourced daily from local premium partners.</p>
    </div>
    <div class="why-item reveal">
      <div class="why-icon"><i class="fa-solid fa-shield-halved"></i></div>
      <h4>Secure Paystack</h4>
      <p>Pay with debit card, bank transfer, USSD, or cash on delivery.</p>
    </div>
    <div class="why-item reveal">
      <div class="why-icon"><i class="fa-solid fa-headset"></i></div>
      <h4>24/7 Support</h4>
      <p>Live dedicated customer support whenever you need assistance.</p>
    </div>
  </div>
</section>

<!-- ============ 08. TESTIMONIALS ============ -->
<section class="reviews">
  <p class="eyebrow reveal">Guest Reviews</p>
  <h2 class="section-heading reveal">Loved on repeat.</h2>
  <div class="reviews-row">
    <div class="review-card reveal">
      <div class="stars">★★★★★</div>
      <p class="review-quote">"Ordered twice this week already. Delivery is genuinely fast and the food arrives piping hot."</p>
      <p class="review-name">— Tomiwa A.</p>
    </div>
    <div class="review-card reveal">
      <div class="stars">★★★★★</div>
      <p class="review-quote">"The app is so easy to use, and Paystack checkout worked seamlessly in seconds."</p>
      <p class="review-name">— Chidinma O.</p>
    </div>
    <div class="review-card reveal">
      <div class="stars">★★★★★</div>
      <p class="review-quote">"Best smash burger in town, hands down. Blow is my everyday go-to food app."</p>
      <p class="review-name">— Daniel K.</p>
    </div>
  </div>
</section>

<!-- ============ 09. FINAL CTA ============ -->
<section class="final-cta">
  <div class="final-cta-bg"></div>
  <div class="final-cta-content reveal">
    <h2 class="section-heading">Craving something delicious?</h2>
    <p>Your next chef-crafted meal is just a few taps away.</p>
    <a href="<?php echo $orderLink; ?>" class="glass-btn glass-btn--solid glass-btn--lg">Order Now <i class="fa-solid fa-arrow-right" style="margin-left:8px;"></i></a>
  </div>
</section>

<!-- ============ 10. FOOTER ============ -->
<footer class="site-footer" id="footer">
  <div class="footer-grid">
    <div class="footer-col">
      <span class="footer-logo">blow</span>
      <p class="footer-tagline">From craving to your door.</p>
    </div>
    <div class="footer-col">
      <h4>Explore</h4>
      <a href="#menu">Menu</a>
      <a href="#how-it-works">How It Works</a>
      <a href="#why-us">Why Us</a>
    </div>
    <div class="footer-col">
      <h4>Contact</h4>
      <p>14 Admiralty Way, Lekki Phase 1</p>
      <p>Lagos, Nigeria</p>
      <p>hello@blow.com</p>
    </div>
    <div class="footer-col">
      <h4>Stay in the loop</h4>
      <form class="newsletter-form" onsubmit="return false;">
        <input type="email" placeholder="Your email" required>
        <button type="submit">Join</button>
      </form>
    </div>
  </div>
  <div class="footer-bottom">
    <span>© 2026 Blow. All rights reserved.</span>
  </div>
</footer>

<script src="assets/js/landing.js?v=<?php echo time(); ?>"></script>
</body>
</html>
