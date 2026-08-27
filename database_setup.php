<?php
/**
 * Blow Database Initializer / Seeder
 * Run this script to completely rebuild the database schema and populate it with initial data.
 */

declare(strict_types=1);

require_once __DIR__ . '/backend/config/db.php';

try {
    // 1. Create Connection to MySQL Server (without selecting db first to ensure it exists)
    $host = DB_HOST;
    $user = DB_USER;
    $pass = DB_PASS;
    $charset = DB_CHARSET;
    
    $pdo = new PDO("mysql:host=$host;charset=$charset", $user, $pass, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION
    ]);
    
    // Create DB
    $pdo->exec("CREATE DATABASE IF NOT EXISTS `Blow` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
    echo "Database 'Blow' verified.\n";
    
    // Connect to Blow DB
    $pdo = getDbConnection();
    
    // 2. Drop existing tables if they exist
    $pdo->exec("SET FOREIGN_KEY_CHECKS = 0;");
    $pdo->exec("DROP TABLE IF EXISTS `order_items`;");
    $pdo->exec("DROP TABLE IF EXISTS `orders`;");
    $pdo->exec("DROP TABLE IF EXISTS `cart`;");
    $pdo->exec("DROP TABLE IF EXISTS `food_items`;");
    $pdo->exec("DROP TABLE IF EXISTS `categories`;");
    $pdo->exec("DROP TABLE IF EXISTS `users`;");
    $pdo->exec("SET FOREIGN_KEY_CHECKS = 1;");
    echo "Cleaned old tables.\n";
    
    // 3. Create Tables
    
    // Users Table
    $pdo->exec("CREATE TABLE `users` (
        `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        `name` VARCHAR(120) NOT NULL,
        `email` VARCHAR(150) NOT NULL UNIQUE,
        `password` VARCHAR(255) NOT NULL,
        `role` ENUM('customer', 'staff', 'delivery', 'manager') NOT NULL DEFAULT 'customer',
        `phone` VARCHAR(30) DEFAULT NULL,
        `default_address` TEXT DEFAULT NULL,
        `avatar` VARCHAR(255) DEFAULT NULL,
        `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB;");
    echo "Created 'users' table.\n";
    
    // Categories Table
    $pdo->exec("CREATE TABLE `categories` (
        `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        `name` VARCHAR(50) NOT NULL,
        `icon` VARCHAR(50) NOT NULL
    ) ENGINE=InnoDB;");
    echo "Created 'categories' table.\n";
    
    // Food Items Table
    $pdo->exec("CREATE TABLE `food_items` (
        `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        `category_id` INT UNSIGNED NOT NULL,
        `name` VARCHAR(120) NOT NULL,
        `price` DECIMAL(10,2) NOT NULL,
        `description` TEXT DEFAULT NULL,
        `image_url` VARCHAR(255) DEFAULT NULL,
        `is_available` TINYINT(1) NOT NULL DEFAULT 1,
        FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON DELETE CASCADE
    ) ENGINE=InnoDB;");
    echo "Created 'food_items' table.\n";
    
    // Cart Table
    $pdo->exec("CREATE TABLE `cart` (
        `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        `user_id` INT UNSIGNED NOT NULL,
        `food_id` INT UNSIGNED NOT NULL,
        `quantity` INT UNSIGNED NOT NULL DEFAULT 1,
        FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
        FOREIGN KEY (`food_id`) REFERENCES `food_items`(`id`) ON DELETE CASCADE
    ) ENGINE=InnoDB;");
    echo "Created 'cart' table.\n";
    
    // Orders Table
    $pdo->exec("CREATE TABLE `orders` (
        `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        `user_id` INT UNSIGNED NOT NULL,
        `rider_id` INT UNSIGNED DEFAULT NULL,
        `total` DECIMAL(10,2) NOT NULL,
        `status` ENUM('pending', 'accepted', 'preparing', 'ready', 'picked_up', 'on_the_way', 'arrived', 'completed', 'cancelled') NOT NULL DEFAULT 'pending',
        `delivery_address` TEXT NOT NULL,
        `delivery_phone` VARCHAR(30) DEFAULT NULL,
        `notes` TEXT DEFAULT NULL,
        `payment_method` VARCHAR(50) NOT NULL DEFAULT 'Cash on Delivery',
        `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
        FOREIGN KEY (`rider_id`) REFERENCES `users`(`id`) ON DELETE SET NULL
    ) ENGINE=InnoDB;");
    echo "Created 'orders' table.\n";
    
    // Order Items Table
    $pdo->exec("CREATE TABLE `order_items` (
        `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        `order_id` INT UNSIGNED NOT NULL,
        `food_id` INT UNSIGNED NOT NULL,
        `quantity` INT UNSIGNED NOT NULL,
        `unit_price` DECIMAL(10,2) NOT NULL,
        FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE CASCADE,
        FOREIGN KEY (`food_id`) REFERENCES `food_items`(`id`) ON DELETE CASCADE
    ) ENGINE=InnoDB;");
    echo "Created 'order_items' table.\n";
    
    // 4. Seed Data
    
    // Seed Users (passwords are 'password123')
    $passHash = password_hash('password123', PASSWORD_DEFAULT);
    $stmt = $pdo->prepare("INSERT INTO users (name, email, password, role, phone, default_address) VALUES (?, ?, ?, ?, ?, ?)");
    $stmt->execute(['Manager User', 'manager@blow.com', $passHash, 'manager', '+123456789', 'Blow HQ Executive Suite 10']);
    $stmt->execute(['Kitchen Chef', 'staff@blow.com', $passHash, 'staff', '+198765432', 'Blow Main Kitchen Corner']);
    $stmt->execute(['Rider Delivery', 'delivery@blow.com', $passHash, 'delivery', '+155544433', 'Blow Central Hub']);
    $stmt->execute(['John Customer', 'customer@blow.com', $passHash, 'customer', '+144499922', '123 Gourmet Ave, Food City']);
    echo "Seeded users (passwords are 'password123').\n";
    
    // Seed Categories
    $pdo->exec("INSERT INTO categories (id, name, icon) VALUES 
        (1, 'Burgers', 'fa-burger'),
        (2, 'Pizza', 'fa-pizza-slice'),
        (3, 'Sushi', 'fa-shrimp'),
        (4, 'Drinks', 'fa-glass-water')");
    echo "Seeded categories.\n";
    
    // Seed Food Items
    $pdo->exec("INSERT INTO food_items (category_id, name, price, description, image_url, is_available) VALUES 
        (1, 'Smash Double Burger', 8.50, 'Two smashed beef patties, cheddar cheese, special sauce, pickles, brioche bun.', 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80', 1),
        (1, 'Bacon Cheese Deluxe', 9.95, 'Crispy bacon, cheddar, lettuce, tomato, onion, premium house sauce.', 'https://images.unsplash.com/photo-1553979459-d2229ba7433b?auto=format&fit=crop&w=800&q=80', 1),
        (2, 'Wood-fired Margherita', 11.00, 'San Marzano tomatoes, fresh mozzarella, fresh basil, extra virgin olive oil.', 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=800&q=80', 1),
        (2, 'Diavola Spicy Salami', 12.50, 'Spicy Italian salami, mozzarella, chili flakes, tomato sauce.', 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80', 1),
        (3, 'Salmon Sushi Set', 14.50, '8 pieces of premium fresh Norwegian salmon nigiri and rolls.', 'https://images.unsplash.com/photo-1571091718767-18b5b1457add?auto=format&fit=crop&w=800&q=80', 1),
        (4, 'Iced Matcha Latte', 4.50, 'Pure ceremonial green tea matcha whisked with cold milk and sweet syrup.', 'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&w=800&q=80', 1)");
    echo "Seeded food items.\n";
    
    echo "Database setup completed successfully!\n";
    
} catch (Exception $e) {
    echo "Database setup failed: " . $e->getMessage() . "\n";
}
