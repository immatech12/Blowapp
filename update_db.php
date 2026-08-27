<?php
require_once __DIR__ . '/backend/config/db.php';

try {
    $pdo = getDbConnection();
    
    // Check if columns exist, if not, add them
    $stmt = $pdo->query("SHOW COLUMNS FROM users LIKE 'phone'");
    if ($stmt->rowCount() == 0) {
        $pdo->exec("ALTER TABLE users ADD COLUMN phone VARCHAR(20) DEFAULT NULL");
        echo "Added phone to users.\n";
    }

    $stmt = $pdo->query("SHOW COLUMNS FROM users LIKE 'default_address'");
    if ($stmt->rowCount() == 0) {
        $pdo->exec("ALTER TABLE users ADD COLUMN default_address TEXT DEFAULT NULL");
        echo "Added default_address to users.\n";
    }

    $stmt = $pdo->query("SHOW COLUMNS FROM orders LIKE 'payment_method'");
    if ($stmt->rowCount() == 0) {
        $pdo->exec("ALTER TABLE orders ADD COLUMN payment_method VARCHAR(50) DEFAULT 'Cash on Delivery'");
        echo "Added payment_method to orders.\n";
    }

    $stmt = $pdo->query("SHOW COLUMNS FROM orders LIKE 'payment_status'");
    if ($stmt->rowCount() == 0) {
        $pdo->exec("ALTER TABLE orders ADD COLUMN payment_status ENUM('unpaid', 'paid', 'failed') DEFAULT 'unpaid'");
        echo "Added payment_status to orders.\n";
    }

    $stmt = $pdo->query("SHOW COLUMNS FROM orders LIKE 'payment_reference'");
    if ($stmt->rowCount() == 0) {
        $pdo->exec("ALTER TABLE orders ADD COLUMN payment_reference VARCHAR(100) DEFAULT NULL");
        echo "Added payment_reference to orders.\n";
    }

    echo "Database schema updated successfully.\n";
} catch (Exception $e) {
    echo "Error updating schema: " . $e->getMessage() . "\n";
}
?>
