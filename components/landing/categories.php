<?php
if (basename($_SERVER['SCRIPT_NAME']) !== 'index.php') {
    header('Location: /Blowapp/index.php#categories');
    exit;
}
?>
<section class="categories" id="categories">
  <div class="container">
    <div class="section-head-row reveal">
      <div>
        <span class="eyebrow">Browse the menu</span>
        <h2 class="section-heading">What are you craving today?</h2>
      </div>
      <a href="components/auth/register.php" class="btn btn-secondary">View full menu</a>
    </div>

    <div class="category-grid">
      <a href="components/auth/register.php" class="category-card reveal">
        <div class="category-icon"><i class="fa-solid fa-pizza-slice"></i></div>
        <strong>Pizza</strong>
        <span>32 places</span>
      </a>
      <a href="components/auth/register.php" class="category-card reveal">
        <div class="category-icon"><i class="fa-solid fa-burger"></i></div>
        <strong>Burgers</strong>
        <span>48 places</span>
      </a>
      <a href="components/auth/register.php" class="category-card reveal">
        <div class="category-icon"><i class="fa-solid fa-fish"></i></div>
        <strong>Sushi</strong>
        <span>21 places</span>
      </a>
      <a href="components/auth/register.php" class="category-card reveal">
        <div class="category-icon"><i class="fa-solid fa-bowl-food"></i></div>
        <strong>Healthy</strong>
        <span>29 places</span>
      </a>
      <a href="components/auth/register.php" class="category-card reveal">
        <div class="category-icon"><i class="fa-solid fa-ice-cream"></i></div>
        <strong>Desserts</strong>
        <span>18 places</span>
      </a>
      <a href="components/auth/register.php" class="category-card reveal">
        <div class="category-icon"><i class="fa-solid fa-mug-hot"></i></div>
        <strong>Drinks</strong>
        <span>25 places</span>
      </a>
    </div>
  </div>
</section>
