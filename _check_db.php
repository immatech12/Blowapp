<?php
require_once 'backend/config/db.php';
$pdo = getDbConnection();
$stmt = $pdo->query('SHOW COLUMNS FROM users');
$cols = $stmt->fetchAll(PDO::FETCH_COLUMN);
echo "Users columns: " . implode(', ', $cols) . "\n";

// Also check that the account.php API works
echo "\nDone.\n";
?>