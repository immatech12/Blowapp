<?php
/**
 * Blow — Food API
 * GET /backend/api/food.php — list all available food items
 */

declare(strict_types=1);

require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../includes/functions.php';

header('Content-Type: application/json');

try {
    $pdo = getDbConnection();
    
    // Get category filter if passed
    $categoryId = isset($_GET['category']) ? (int)$_GET['category'] : null;
    
    if ($categoryId) {
        $stmt = $pdo->prepare('SELECT id, category_id, name, price, description, image_url, is_available FROM food_items WHERE category_id = ? AND is_available = 1');
        $stmt->execute([$categoryId]);
    } else {
        $stmt = $pdo->query('SELECT id, category_id, name, price, description, image_url, is_available FROM food_items WHERE is_available = 1');
    }
    
    $items = $stmt->fetchAll(PDO::FETCH_ASSOC);

    jsonResponse([
        'success' => true,
        'data' => $items
    ]);
} catch (Exception $e) {
    error_log('Food fetch failed: ' . $e->getMessage());
    jsonResponse([
        'success' => false,
        'message' => 'Failed to load food items.'
    ], 500);
}
