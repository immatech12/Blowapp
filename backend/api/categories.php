<?php
/**
 * Blow — Categories API
 * GET /backend/api/categories.php — list all food categories
 */

declare(strict_types=1);

require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../includes/functions.php';

header('Content-Type: application/json');

try {
    $pdo = getDbConnection();
    $stmt = $pdo->query('SELECT id, name, icon FROM categories ORDER BY id ASC');
    $categories = $stmt->fetchAll(PDO::FETCH_ASSOC);

    jsonResponse([
        'success' => true,
        'data' => $categories
    ]);
} catch (Exception $e) {
    error_log('Categories fetch failed: ' . $e->getMessage());
    jsonResponse([
        'success' => false,
        'message' => 'Failed to load categories.'
    ], 500);
}
