<?php
/**
 * Blow — Cart API
 * GET    /backend/api/cart.php — list cart items
 * POST   /backend/api/cart.php — add item to cart
 * PUT    /backend/api/cart.php — update item quantity
 * DELETE /backend/api/cart.php — remove item from cart
 */

declare(strict_types=1);

require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/session.php';

header('Content-Type: application/json');

requireLogin();

$pdo = getDbConnection();
$userId = getCurrentUserId();
$method = $_SERVER['REQUEST_METHOD'];

try {
    switch ($method) {
        case 'GET':
            $stmt = $pdo->prepare(
                'SELECT c.food_id, c.quantity, f.name, f.price, f.image_url, (f.price * c.quantity) AS subtotal
                 FROM cart c
                 JOIN food_items f ON f.id = c.food_id
                 WHERE c.user_id = ?'
            );
            $stmt->execute([$userId]);
            $items = $stmt->fetchAll(PDO::FETCH_ASSOC);

            // Calculate count and total
            $count = 0;
            $total = 0.0;
            foreach ($items as $item) {
                $count += (int)$item['quantity'];
                $total += (float)$item['subtotal'];
            }

            jsonResponse([
                'success' => true,
                'data' => $items,
                'count' => $count,
                'total' => round($total, 2)
            ]);
            break;

        case 'POST':
            $input = json_decode(file_get_contents('php://input'), true) ?: $_POST;
            $error = requireFields($input, ['food_id']);
            if ($error) {
                jsonResponse(['success' => false, 'message' => $error], 400);
            }

            $foodId = (int)$input['food_id'];
            $qty = isset($input['quantity']) ? (int)$input['quantity'] : 1;

            // Verify food item exists
            $stmt = $pdo->prepare('SELECT id FROM food_items WHERE id = ? AND is_available = 1');
            $stmt->execute([$foodId]);
            if (!$stmt->fetch()) {
                jsonResponse(['success' => false, 'message' => 'Food item not available.'], 404);
            }

            // Check if already in cart
            $stmt = $pdo->prepare('SELECT id, quantity FROM cart WHERE user_id = ? AND food_id = ?');
            $stmt->execute([$userId, $foodId]);
            $existing = $stmt->fetch();

            if ($existing) {
                // Update quantity (either add or set depending on if quantity is explicitly provided)
                $newQty = isset($input['quantity']) ? $qty : ($existing['quantity'] + 1);
                $stmt = $pdo->prepare('UPDATE cart SET quantity = ? WHERE id = ?');
                $stmt->execute([$newQty, $existing['id']]);
            } else {
                // Insert new
                $stmt = $pdo->prepare('INSERT INTO cart (user_id, food_id, quantity) VALUES (?, ?, ?)');
                $stmt->execute([$userId, $foodId, $qty]);
            }

            jsonResponse(['success' => true, 'message' => 'Cart updated.']);
            break;

        case 'PUT':
            $input = json_decode(file_get_contents('php://input'), true);
            $error = requireFields($input, ['food_id', 'quantity']);
            if ($error) {
                jsonResponse(['success' => false, 'message' => $error], 400);
            }

            $foodId = (int)$input['food_id'];
            $qty = (int)$input['quantity'];

            if ($qty <= 0) {
                // Delete if quantity is 0 or less
                $stmt = $pdo->prepare('DELETE FROM cart WHERE user_id = ? AND food_id = ?');
                $stmt->execute([$userId, $foodId]);
            } else {
                $stmt = $pdo->prepare('UPDATE cart SET quantity = ? WHERE user_id = ? AND food_id = ?');
                $stmt->execute([$qty, $userId, $foodId]);
            }

            jsonResponse(['success' => true, 'message' => 'Cart quantity updated.']);
            break;

        case 'DELETE':
            $input = json_decode(file_get_contents('php://input'), true);
            $error = requireFields($input, ['food_id']);
            if ($error) {
                jsonResponse(['success' => false, 'message' => $error], 400);
            }

            $foodId = (int)$input['food_id'];

            $stmt = $pdo->prepare('DELETE FROM cart WHERE user_id = ? AND food_id = ?');
            $stmt->execute([$userId, $foodId]);

            jsonResponse(['success' => true, 'message' => 'Item removed from cart.']);
            break;

        default:
            jsonResponse(['success' => false, 'message' => 'Method not allowed.'], 405);
    }
} catch (Exception $e) {
    error_log('Cart API error: ' . $e->getMessage());
    jsonResponse(['success' => false, 'message' => 'Cart operation failed.'], 500);
}
