<?php
/**
 * Blow — Staff Food Directory API
 * GET  /backend/api/staff_food.php          — List all food items
 * PUT  /backend/api/staff_food.php          — Toggle food item availability
 */

declare(strict_types=1);

require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/session.php';

header('Content-Type: application/json');

requireLogin();
$role = getCurrentUserRole();
if ($role !== 'staff' && $role !== 'manager') {
    jsonResponse(['success' => false, 'message' => 'Unauthorized access.'], 403);
}

$pdo = getDbConnection();
$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        $stmt = $pdo->query(
            "SELECT f.id, f.name, f.price, f.description, f.image_url, f.is_available, c.name AS category_name 
             FROM food_items f
             JOIN categories c ON c.id = f.category_id
             ORDER BY c.name ASC, f.name ASC"
        );
        $foodItems = $stmt->fetchAll(PDO::FETCH_ASSOC);
        jsonResponse(['success' => true, 'data' => $foodItems]);
        break;

    case 'PUT':
        $input = json_decode(file_get_contents('php://input'), true) ?: $_POST;
        if (!isset($input['food_id']) || !isset($input['is_available'])) {
            jsonResponse(['success' => false, 'message' => 'food_id and is_available are required.'], 400);
        }

        $foodId = (int)$input['food_id'];
        $available = (int)$input['is_available'] ? 1 : 0;

        $stmt = $pdo->prepare('UPDATE food_items SET is_available = ? WHERE id = ?');
        $stmt->execute([$available, $foodId]);

        jsonResponse([
            'success' => true, 
            'message' => 'Food item availability updated successfully.'
        ]);
        break;

    default:
        jsonResponse(['success' => false, 'message' => 'Method not allowed.'], 405);
}
