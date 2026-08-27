<?php
if (basename($_SERVER['SCRIPT_NAME']) !== 'index.php') {
    header('Location: /Blowapp/index.php#how-it-works');
    exit;
}
?>
<section class="how-it-works" id="how-it-works">
  <div class="container">
    <div class="reveal">
      <span class="eyebrow">Simple by design</span>
      <h2 class="section-heading">From craving to your door in 4 steps</h2>
      <p class="section-sub">No confusing menus, no guesswork. Order in minutes and watch it arrive in real time.</p>
    </div>

    <div class="steps-row">
      <div class="step-card reveal">
        <span class="step-num">01</span>
        <i class="fa-solid fa-magnifying-glass"></i>
        <h4>Browse & choose</h4>
        <p>Explore restaurants near you and pick your favorite meal.</p>
      </div>
      <div class="step-card reveal">
        <span class="step-num">02</span>
        <i class="fa-solid fa-cart-shopping"></i>
        <h4>Order & pay</h4>
        <p>Add to cart, check out securely, and confirm your delivery address.</p>
      </div>
      <div class="step-card reveal">
        <span class="step-num">03</span>
        <i class="fa-solid fa-kitchen-set"></i>
        <h4>We prepare it fresh</h4>
        <p>The restaurant starts cooking the moment your order is confirmed.</p>
      </div>
      <div class="step-card reveal">
        <span class="step-num">04</span>
        <i class="fa-solid fa-motorcycle"></i>
        <h4>Track & receive</h4>
        <p>Follow your rider live and confirm once your food arrives.</p>
      </div>
    </div>
  </div>
</section>
