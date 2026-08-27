<section class="featured-food">
  <div class="container">
    <div class="section-head-row reveal">
      <div>
        <span class="eyebrow">Popular right now</span>
        <h2 class="section-heading">Loved by the neighborhood</h2>
      </div>
      <a href="components/auth/register.php" class="btn btn-secondary">See all food</a>
    </div>

    <div class="food-grid">

      <?php
        $featured = [
          ['name' => 'Smash Double Burger', 'shop' => 'Grill House', 'price' => '₦8,500', 'time' => '20–30 min', 'rating' => '4.9', 'badge' => 'Best seller', 'img' => '/Blowapp/assets/images/foods/burger_smash.jpg'],
          ['name' => 'Wood-fired Margherita', 'shop' => 'Bella Napoli', 'price' => '₦11,000', 'time' => '25–35 min', 'rating' => '4.8', 'badge' => 'New', 'img' => '/Blowapp/assets/images/foods/pizza_margherita.jpg'],
          ['name' => 'Salmon Sushi Set', 'shop' => 'Tokyo Bites', 'price' => '₦14,500', 'time' => '20–30 min', 'rating' => '4.9', 'badge' => 'Trending', 'img' => '/Blowapp/assets/images/foods/sushi_salmon.jpg'],
          ['name' => 'Garden Power Bowl', 'shop' => 'Green Bowl Co.', 'price' => '₦9,000', 'time' => '15–25 min', 'rating' => '4.7', 'badge' => 'Healthy', 'img' => '/Blowapp/assets/images/foods/bowl_quinoa.jpg'],
        ];
        foreach ($featured as $item):
      ?>
      <article class="food-card reveal">
        <div class="food-card-media">
          <img src="<?= $item['img'] ?>" alt="<?= htmlspecialchars($item['name']) ?>" loading="lazy">
          <span class="food-badge"><?= $item['badge'] ?></span>
          <a href="components/auth/register.php" class="food-card-add" aria-label="Add to cart"><i class="fa-solid fa-plus"></i></a>
        </div>
        <div class="food-card-body">
          <div class="food-card-top">
            <h4><?= $item['name'] ?></h4>
            <span class="food-rating"><i class="fa-solid fa-star"></i> <?= $item['rating'] ?></span>
          </div>
          <p><?= $item['shop'] ?></p>
          <div class="food-card-footer">
            <span class="food-price"><?= $item['price'] ?></span>
            <span class="food-meta"><i class="fa-regular fa-clock"></i> <?= $item['time'] ?></span>
          </div>
        </div>
      </article>
      <?php endforeach; ?>

    </div>
  </div>
</section>
