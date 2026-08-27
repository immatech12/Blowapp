-- ============================================================================
-- Blow — Database Schema
-- Database: Blow
-- This phase only defines `users`, since the landing page's register/login
-- forms point at role-based signup. Food, orders, and delivery tables will
-- be added in the customer/staff/delivery/manager build phases.
-- ============================================================================

CREATE DATABASE IF NOT EXISTS `Blow` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `Blow`;

CREATE TABLE IF NOT EXISTS `users` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `full_name` VARCHAR(120) NOT NULL,
  `email` VARCHAR(150) NOT NULL UNIQUE,
  `password_hash` VARCHAR(255) NOT NULL,
  `role` ENUM('customer', 'staff', 'delivery', 'manager') NOT NULL DEFAULT 'customer',
  `phone` VARCHAR(30) DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;
