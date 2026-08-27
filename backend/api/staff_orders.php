<?php
/**
 * Blow — Staff Orders API
 * GET  /backend/api/staff_orders.php          — List all orders (staff view)
 * GET  /backend/api/staff_orders.php?id=X     — Single order details
 * PUT  /backend/api/staff_orders.php          — Update order status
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
        if (isset($_GET['id'])) {
            // Get single order details for staff view
            $orderId = (int)$_GET['id'];
            $stmt = $pdo->prepare(
                'SELECT o.*, u.name AS customer_name, u.phone AS delivery_phone 
                 FROM orders o 
                 JOIN users u ON u.id = o.user_id 
                 WHERE o.id = ?'
            );
            $stmt->execute([$orderId]);
            $order = $stmt->fetch(PDO::FETCH_ASSOC);

            if (!$order) {
                jsonResponse(['success' => false, 'message' => 'Order not found.'], 404);
            }

            // Get items
            $stmt = $pdo->prepare(
                'SELECT oi.quantity, oi.unit_price, f.name 
                 FROM order_items oi
                 JOIN food_items f ON f.id = oi.food_id
                 WHERE oi.order_id = ?'
            );
            $stmt->execute([$orderId]);
            $order['items'] = $stmt->fetchAll(PDO::FETCH_ASSOC);

            jsonResponse(['success' => true, 'data' => $order]);
        } else {
            // List all orders for the dashboard
            $stmt = $pdo->query(
                "SELECT o.id, o.status, o.total, o.delivery_address, o.notes, o.created_at,
                        u.name AS customer_name,
                        (SELECT COUNT(*) FROM order_items WHERE order_id = o.id) AS item_count
                 FROM orders o
                 JOIN users u ON u.id = o.user_id
                 ORDER BY o.created_at DESC"
            );
            $orders = $stmt->fetchAll(PDO::FETCH_ASSOC);
            jsonResponse(['success' => true, 'data' => $orders]);
        }
        break;

    case 'PUT':
        // Update order status
        $input = json_decode(file_get_contents('php://input'), true) ?: $_POST;
        if (empty($input['order_id']) || empty($input['status'])) {
            jsonResponse(['success' => false, 'message' => 'order_id and status are required.'], 400);
        }

        $orderId = (int)$input['order_id'];
        $status = sanitize($input['status']);

        // Validate status
        $allowedStatuses = ['pending', 'accepted', 'preparing', 'ready', 'picked_up', 'on_the_way', 'arrived', 'completed', 'cancelled'];
        if (!in_array($status, $allowedStatuses, true)) {
            jsonResponse(['success' => false, 'message' => 'Invalid order status.'], 400);
        }

        $stmt = $pdo->prepare('UPDATE orders SET status = ? WHERE id = ?');
        $stmt->execute([$status, $orderId]);

        jsonResponse(['success' => true, 'message' => 'Order status updated successfully.']);
        break;

    default:
        jsonResponse(['success' => false, 'message' => 'Method not allowed.'], 405);
}
