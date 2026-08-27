<?php
require_once 'backend/config/db.php';
$pdo = getDbConnection();
$stmt = $pdo->query('SELECT id, name, email, role FROM users');
print_r($stmt->fetchAll());
?>