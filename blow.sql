-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Aug 17, 2026 at 04:37 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `blow`
--

-- --------------------------------------------------------

--
-- Table structure for table `cart`
--

CREATE TABLE `cart` (
  `id` int(10) UNSIGNED NOT NULL,
  `user_id` int(10) UNSIGNED NOT NULL,
  `food_id` int(10) UNSIGNED NOT NULL,
  `quantity` int(10) UNSIGNED NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `cart`
--

INSERT INTO `cart` (`id`, `user_id`, `food_id`, `quantity`) VALUES
(1, 5, 1, 2),
(2, 5, 3, 2),
(3, 5, 4, 1),
(4, 9, 3, 1),
(31, 4, 3, 1);

-- --------------------------------------------------------

--
-- Table structure for table `categories`
--

CREATE TABLE `categories` (
  `id` int(10) UNSIGNED NOT NULL,
  `name` varchar(50) NOT NULL,
  `icon` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `categories`
--

INSERT INTO `categories` (`id`, `name`, `icon`) VALUES
(1, 'Burgers', 'fa-burger'),
(2, 'Pizza', 'fa-pizza-slice'),
(3, 'Asian & Sushi', 'fa-bowl-rice'),
(4, 'Pasta & Italian', 'fa-utensils'),
(5, 'Grilled & Steaks', 'fa-fire-burner'),
(6, 'Desserts & Drinks', 'fa-ice-cream');

-- --------------------------------------------------------

--
-- Table structure for table `food_items`
--

CREATE TABLE `food_items` (
  `id` int(10) UNSIGNED NOT NULL,
  `category_id` int(10) UNSIGNED NOT NULL,
  `name` varchar(120) NOT NULL,
  `price` decimal(10,2) NOT NULL,
  `description` text DEFAULT NULL,
  `image_url` varchar(255) DEFAULT NULL,
  `is_available` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `food_items`
--

INSERT INTO `food_items` (`id`, `category_id`, `name`, `price`, `description`, `image_url`, `is_available`) VALUES
(1, 1, 'Smash Double Burger', 8500.00, 'Two seared beef patties, melted American cheddar, caramelized onions, and house burger sauce on toasted brioche.', '/Blowapp/assets/images/foods/burger_smash.jpg', 1),
(2, 1, 'Bacon Cheese Deluxe', 9950.00, 'Angus beef patty with crispy applewood smoked bacon, aged cheddar, butter lettuce, and garlic truffle aioli.', '/Blowapp/assets/images/foods/burger_bacon.jpg', 1),
(3, 1, 'Truffle Mushroom Swiss Burger', 10500.00, 'Flame-grilled prime beef topped with sautéed cremini mushrooms, Swiss cheese, and aromatic black truffle glaze.', '/Blowapp/assets/images/foods/burger_truffle.jpg', 1),
(4, 1, 'Crispy Buffalo Chicken Burger', 9250.00, 'Golden fried chicken breast tossed in zesty buffalo sauce with crunchy slaw, pickles, and cool herb ranch.', '/Blowapp/assets/images/foods/burger_chicken.jpg', 1),
(5, 1, 'BBQ Pulled Pork Burger', 9750.00, 'Slow-cooked smoky shredded pork shoulder tossed in honey bourbon barbecue sauce, topped with pickled red onions.', '/Blowapp/assets/images/foods/burger_bacon.jpg', 1),
(6, 2, 'Wood-Fired Margherita', 11000.00, 'San Marzano tomato sauce, fresh creamy buffalo mozzarella, fragrant sweet basil leaves, and extra virgin olive oil.', '/Blowapp/assets/images/foods/pizza_margherita.jpg', 1),
(7, 2, 'Diavola Spicy Salami Pizza', 12500.00, 'Artisanal spicy Calabrese salami, fior di latte mozzarella, chili flakes, and rich tomato sauce baked on sourdough crust.', '/Blowapp/assets/images/foods/pizza_diavola.jpg', 1),
(8, 2, 'Quattro Formaggi Truffle Pizza', 13500.00, 'White base artisan pizza loaded with mozzarella, gorgonzola, aged parmesan, and creamy ricotta with truffle blossom honey.', '/Blowapp/assets/images/foods/pizza_quattro.jpg', 1),
(9, 2, 'Prosciutto & Arugula Pizza', 13950.00, 'Thin-crust pizza baked with mozzarella, topped with fresh prosciutto di Parma, wild baby arugula, and shaved parmesan.', '/Blowapp/assets/images/foods/pizza_prosciutto.jpg', 1),
(10, 2, 'Tuscan Garlic Mushroom Pizza', 12000.00, 'Roasted wild forest mushrooms, caramelized garlic cloves, fresh rosemary, thyme, and smoked provolone cheese.', '/Blowapp/assets/images/foods/pizza_margherita.jpg', 0),
(11, 3, 'Salmon & Tuna Nigiri Set', 14500.00, 'Fresh sashimi-grade Norwegian salmon and yellowfin tuna nigiri, accompanied by pickled ginger, wasabi, and premium soy.', '/Blowapp/assets/images/foods/sushi_salmon.jpg', 1),
(12, 3, 'Dragon Avocado Roll', 13950.00, 'Crispy tempura shrimp roll wrapped with thinly sliced avocado, drizzled with sweet unagi glaze and toasted sesame seeds.', '/Blowapp/assets/images/foods/sushi_dragon.jpg', 0),
(13, 3, 'Tonkotsu Chashu Ramen', 12950.00, 'Rich, velvety 12-hour pork bone broth, tender braised chashu pork belly, ajitsuke tamago egg, and spring onions.', '/Blowapp/assets/images/foods/ramen_tonkotsu.jpg', 0),
(14, 3, 'Teriyaki Chicken Rice Bowl', 11500.00, 'Tender chicken glazed in homemade sweet savory teriyaki sauce over steamed fragrant jasmine rice and steamed vegetables.', '/Blowapp/assets/images/foods/bowl_teriyaki.jpg', 1),
(15, 3, 'Avocado Quinoa Power Bowl', 10500.00, 'Organic tri-color quinoa, ripe Haas avocado, steamed edamame, roasted spiced chickpeas, and creamy tahini lemon dressing.', '/Blowapp/assets/images/foods/bowl_quinoa.jpg', 1),
(16, 4, 'Classic Creamy Carbonara', 12500.00, 'Spaghetti tossed with crispy guanciale, farm egg yolks, aged pecorino romano cheese, and cracked black pepper.', '/Blowapp/assets/images/foods/pasta_carbonara.jpg', 1),
(17, 4, 'Penne All\'Arrabbiata', 10950.00, 'Al dente penne in a spicy San Marzano tomato sauce infused with garlic, red chili peppers, fresh basil, and olive oil.', '/Blowapp/assets/images/foods/pasta_arrabbiata.jpg', 1),
(18, 4, 'Wild Mushroom Truffle Fettuccine', 13950.00, 'Fresh handmade ribbon pasta cooked in a white wine cream sauce with forest mushrooms, truffle oil, and parmesan.', '/Blowapp/assets/images/foods/pasta_carbonara.jpg', 1),
(19, 4, 'Slow-Cooked Beef Bolognese', 13500.00, 'Hearty beef and pork ragù slow-simmered for 6 hours with red wine and herbs, served over fresh tagliatelle.', '/Blowapp/assets/images/foods/pasta_bolognese.jpg', 1),
(20, 4, 'Pesto Genovese Gnocchi', 11950.00, 'Soft potato gnocchi tossed in aromatic sweet basil pine nut pesto with cherry tomatoes and fresh buffalo bocconcini.', '/Blowapp/assets/images/foods/pasta_arrabbiata.jpg', 1),
(21, 5, 'Prime Angus Ribeye Steak (10oz)', 24500.00, 'Char-grilled prime ribeye steak basted in rosemary garlic butter, served with crisp golden fries and roasted garlic.', '/Blowapp/assets/images/foods/steak_ribeye.jpg', 1),
(22, 5, 'Smoked BBQ Baby Back Ribs', 18950.00, 'Slow-smoked pork ribs coated in sticky brown sugar barbecue glaze, served with buttered sweet corn and french fries.', '/Blowapp/assets/images/foods/ribs_bbq.jpg', 1),
(23, 5, 'Grilled Herb-Lemon Salmon', 16950.00, 'Crispy-skinned Atlantic salmon fillet seasoned with dill, sea salt, garlic butter, and grilled tender asparagus.', '/Blowapp/assets/images/foods/seafood_salmon.jpg', 1),
(24, 5, 'Charred BBQ Chicken Skewers', 11950.00, 'Smoky marinated grilled chicken tenderloins skewered with bell peppers and red onions, served with garlic yogurt dip.', '/Blowapp/assets/images/foods/skewers_chicken.jpg', 1),
(25, 5, 'Grilled Chicken Caesar Salad', 9950.00, 'Crisp hearts of romaine, sliced grilled chicken breast, garlic herb croutons, parmesan crisps, and classic caesar dressing.', '/Blowapp/assets/images/foods/salad_caesar.jpg', 1),
(26, 6, 'Classic Italian Tiramisu', 6950.00, 'Espresso-soaked Savoiardi ladyfingers layered with whipped mascarpone cream and dusted with dark cocoa powder.', '/Blowapp/assets/images/foods/dessert_tiramisu.jpg', 1),
(27, 6, 'Warm Chocolate Lava Cake', 7500.00, 'Decadent dark chocolate sponge cake with a warm flowing fudge center, served with Madagascan vanilla gelato.', '/Blowapp/assets/images/foods/dessert_lavacake.jpg', 1),
(28, 6, 'New York Baked Cheesecake', 6500.00, 'Silky smooth classic cheesecake on a buttery graham cracker crust, topped with fresh strawberry puree.', '/Blowapp/assets/images/foods/dessert_cheesecake.jpg', 1),
(29, 6, 'Crispy Churros & Chocolate Dip', 5950.00, 'Fried golden churro pastries coated in cinnamon sugar, served with a cup of warm melted Belgian chocolate.', '/Blowapp/assets/images/foods/dessert_churros.jpg', 1),
(30, 6, 'Iced Matcha Green Tea Latte', 4500.00, 'Whisked ceremonial grade Uji matcha layered over cold oat milk and sweet Madagascar vanilla.', '/Blowapp/assets/images/foods/drink_matcha.jpg', 1),
(31, 6, 'Fresh Berry Lemonade Sparkler', 4250.00, 'Hand-squeezed Meyer lemons muddled with fresh raspberries, sweet blackberries, mint sprigs, and sparkling soda.', '/Blowapp/assets/images/foods/drink_lemonade.jpg', 1);

-- --------------------------------------------------------

--
-- Table structure for table `orders`
--

CREATE TABLE `orders` (
  `id` int(10) UNSIGNED NOT NULL,
  `user_id` int(10) UNSIGNED NOT NULL,
  `rider_id` int(10) UNSIGNED DEFAULT NULL,
  `total` decimal(10,2) NOT NULL,
  `status` enum('pending','accepted','preparing','ready','picked_up','on_the_way','arrived','completed','cancelled') NOT NULL DEFAULT 'pending',
  `delivery_address` text NOT NULL,
  `delivery_phone` varchar(30) DEFAULT NULL,
  `notes` text DEFAULT NULL,
  `payment_method` varchar(50) NOT NULL DEFAULT 'Cash on Delivery',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `orders`
--

INSERT INTO `orders` (`id`, `user_id`, `rider_id`, `total`, `status`, `delivery_address`, `delivery_phone`, `notes`, `payment_method`, `created_at`, `updated_at`) VALUES
(1, 4, 3, 86650.00, 'completed', 'aa', 'a3', '', 'Cash on Delivery', '2026-08-13 15:24:18', '2026-08-14 02:04:26'),
(2, 4, 3, 44000.00, 'completed', 'mu', '090', '', 'Cash on Delivery', '2026-08-13 17:12:45', '2026-08-14 02:04:26'),
(3, 4, 3, 9000.00, 'completed', '123 Gourmet Ave, Food City', '+144499922', 'Preferred Delivery: ASAP (20-30 mins) | Paid via Credit Card', 'Cash on Delivery', '2026-08-14 01:12:28', '2026-08-14 09:19:12'),
(4, 4, 3, 19900.00, 'completed', '123 Gourmet Ave, Food City', '+144499922', 'Preferred Delivery: ASAP (20-30 mins) | Paid via Credit Card', 'Cash on Delivery', '2026-08-14 01:18:26', '2026-08-14 10:38:21'),
(5, 4, 3, 62500.00, 'completed', '123 Gourmet Ave, Food City', '+144499922', 'Preferred Delivery: ASAP (20-30 mins) | Paid via Credit Card', 'Cash on Delivery', '2026-08-14 01:32:50', '2026-08-14 02:04:26'),
(6, 4, NULL, 129250.00, 'pending', '123 Gourmet Ave, Food City', '+144499922', 'Speed: ASAP (20-30 mins) | Payment: Credit Card', 'Cash on Delivery', '2026-08-14 02:29:00', '2026-08-14 02:29:00'),
(7, 4, NULL, 18450.00, 'pending', '123 Gourmet Ave, Food City', '+144499922', 'Speed: ASAP (20-30 mins) | Payment: Cash on Delivery', 'Cash on Delivery', '2026-08-14 09:18:32', '2026-08-14 09:18:32'),
(8, 4, NULL, 121400.00, 'pending', 'Kanti kazaure. opp imam barreck', '+9101936472', 'Speed: Scheduled Later | Payment: Cash on Delivery | Note: opp red container, behind the mai shayi', 'Cash on Delivery', '2026-08-14 10:27:35', '2026-08-14 10:27:35'),
(9, 4, 3, 10500.00, 'completed', '123 Gourmet Ave, Food City', '+144499922', 'Speed: ASAP (20-30 mins) | Payment: Credit Card', 'Cash on Delivery', '2026-08-14 10:31:59', '2026-08-14 11:12:23'),
(10, 4, 3, 28750.00, 'completed', '123 Gourmet Ave, Food City', '+144499922', 'Speed: Scheduled Later | Payment: Cash on Delivery', 'Cash on Delivery', '2026-08-14 10:37:25', '2026-08-17 12:59:27'),
(11, 4, 3, 57450.00, 'completed', '123 Gourmet Ave, Food City', '+144499922', 'Speed: Standard (45 mins) | Payment: Credit Card', 'Cash on Delivery', '2026-08-14 10:47:10', '2026-08-17 12:59:25'),
(12, 4, 3, 82850.00, 'completed', '123 Gourmet Ave, Food City', '+144499922', 'Speed: ASAP (20-30 mins) | Payment: Credit Card', 'Cash on Delivery', '2026-08-14 10:52:21', '2026-08-14 11:12:05');

-- --------------------------------------------------------

--
-- Table structure for table `order_items`
--

CREATE TABLE `order_items` (
  `id` int(10) UNSIGNED NOT NULL,
  `order_id` int(10) UNSIGNED NOT NULL,
  `food_id` int(10) UNSIGNED NOT NULL,
  `quantity` int(10) UNSIGNED NOT NULL,
  `unit_price` decimal(10,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `order_items`
--

INSERT INTO `order_items` (`id`, `order_id`, `food_id`, `quantity`, `unit_price`) VALUES
(1, 1, 2, 7, 9950.00),
(2, 1, 1, 2, 8500.00),
(3, 2, 3, 4, 11000.00),
(4, 3, 6, 2, 4500.00),
(5, 4, 2, 2, 9950.00),
(6, 5, 4, 5, 12500.00),
(7, 6, 11, 1, 14500.00),
(8, 6, 31, 27, 4250.00),
(9, 7, 1, 1, 8500.00),
(10, 7, 2, 1, 9950.00),
(11, 8, 2, 1, 9950.00),
(12, 8, 1, 2, 8500.00),
(13, 8, 11, 1, 14500.00),
(14, 8, 13, 1, 12950.00),
(15, 8, 14, 2, 11500.00),
(16, 8, 3, 3, 10500.00),
(17, 8, 16, 1, 12500.00),
(18, 9, 3, 1, 10500.00),
(19, 10, 4, 1, 9250.00),
(20, 10, 1, 1, 8500.00),
(21, 10, 6, 1, 11000.00),
(22, 11, 12, 1, 13950.00),
(23, 11, 11, 3, 14500.00),
(24, 12, 1, 5, 8500.00),
(25, 12, 2, 3, 9950.00),
(26, 12, 3, 1, 10500.00);

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(10) UNSIGNED NOT NULL,
  `name` varchar(120) NOT NULL,
  `email` varchar(150) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('customer','staff','delivery','manager') NOT NULL DEFAULT 'customer',
  `phone` varchar(30) DEFAULT NULL,
  `default_address` text DEFAULT NULL,
  `avatar` varchar(255) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `name`, `email`, `password`, `role`, `phone`, `default_address`, `avatar`, `created_at`, `updated_at`) VALUES
(1, 'Manager User', 'manager@blow.com', '$2y$10$671vo2w4QNon/QEesBbX/eSWg8W7oY13PTRNnbLVh7BYWCZ8SfTpC', 'manager', '+123456789', 'Blow HQ Executive Suite 10', NULL, '2026-08-12 06:24:35', '2026-08-13 13:49:01'),
(2, 'Kitchen Chef malam', 'staff@blow.com', '$2y$10$671vo2w4QNon/QEesBbX/eSWg8W7oY13PTRNnbLVh7BYWCZ8SfTpC', 'staff', '+198765432', 'Blow Main Kitchen Corner', NULL, '2026-08-12 06:24:35', '2026-08-14 11:07:36'),
(3, 'Rider Delivery', 'delivery@blow.com', '$2y$10$671vo2w4QNon/QEesBbX/eSWg8W7oY13PTRNnbLVh7BYWCZ8SfTpC', 'delivery', '+155544433', 'Blow Central Hub', NULL, '2026-08-12 06:24:35', '2026-08-13 13:49:01'),
(4, 'John Customer', 'customer@blow.com', '$2y$10$671vo2w4QNon/QEesBbX/eSWg8W7oY13PTRNnbLVh7BYWCZ8SfTpC', 'customer', '+144499922', '123 Gourmet Ave, Food City', NULL, '2026-08-12 06:24:35', '2026-08-13 13:49:01'),
(5, 'Musa Musa', 'musa@gmail.conm', '$2y$10$mMKQIKRW29/HLo95o8G81OIrkFi1RCaTf2LMItsURO0c5FTyYbD7a', 'delivery', NULL, NULL, NULL, '2026-08-12 06:58:55', '2026-08-14 00:41:18'),
(6, 'Musa Musa', 's@blow.com', '$2y$10$zFLz8Sp.0S9sZcoibPvyretNT7okgmo6kxWbNBq7usj5mxzkPbn/6', 'staff', NULL, NULL, NULL, '2026-08-12 06:59:51', '2026-08-12 06:59:51'),
(7, 'Musa Musa', 'gf@blow.com', '$2y$10$k61/G6UqsDzqLZ1DFAx7iOeNb/InVciItHrOnb5dNqijfn55agL0y', 'delivery', NULL, NULL, NULL, '2026-08-12 07:00:42', '2026-08-12 07:00:42'),
(8, 'musa', 'delivery1@blow.com', '$2y$10$lgksrc9C2FIt6Vii6ufjJOfe5SBrN7LM.P8FzMbW9v2L6THE4igRe', 'delivery', NULL, NULL, NULL, '2026-08-12 14:13:27', '2026-08-12 14:13:27'),
(9, 'staff', 'customer1@blow.com', '$2y$10$yCdKgKobuFCDExsfoiYnB.Xsu/m79Q4pYqfovUtPkjKsEOh6ns8Pe', 'customer', NULL, NULL, NULL, '2026-08-13 11:02:21', '2026-08-13 11:02:21'),
(10, 'musa', 'ssasasdsd@gmail.com', '$2y$10$uQ2dKx6GgLMnEgWJajeONunNT9qF7JQDH5WRDJQWY8g4SjCTT5ff2', 'staff', NULL, NULL, NULL, '2026-08-14 10:54:38', '2026-08-14 10:54:38');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `cart`
--
ALTER TABLE `cart`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `food_id` (`food_id`);

--
-- Indexes for table `categories`
--
ALTER TABLE `categories`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `food_items`
--
ALTER TABLE `food_items`
  ADD PRIMARY KEY (`id`),
  ADD KEY `category_id` (`category_id`);

--
-- Indexes for table `orders`
--
ALTER TABLE `orders`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `rider_id` (`rider_id`);

--
-- Indexes for table `order_items`
--
ALTER TABLE `order_items`
  ADD PRIMARY KEY (`id`),
  ADD KEY `order_id` (`order_id`),
  ADD KEY `food_id` (`food_id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `cart`
--
ALTER TABLE `cart`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=32;

--
-- AUTO_INCREMENT for table `categories`
--
ALTER TABLE `categories`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `food_items`
--
ALTER TABLE `food_items`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=33;

--
-- AUTO_INCREMENT for table `orders`
--
ALTER TABLE `orders`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- AUTO_INCREMENT for table `order_items`
--
ALTER TABLE `order_items`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=27;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `cart`
--
ALTER TABLE `cart`
  ADD CONSTRAINT `cart_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `cart_ibfk_2` FOREIGN KEY (`food_id`) REFERENCES `food_items` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `food_items`
--
ALTER TABLE `food_items`
  ADD CONSTRAINT `food_items_ibfk_1` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `orders`
--
ALTER TABLE `orders`
  ADD CONSTRAINT `orders_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `orders_ibfk_2` FOREIGN KEY (`rider_id`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `order_items`
--
ALTER TABLE `order_items`
  ADD CONSTRAINT `order_items_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `order_items_ibfk_2` FOREIGN KEY (`food_id`) REFERENCES `food_items` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
