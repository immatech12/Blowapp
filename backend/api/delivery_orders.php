<?php
/**
 * Blow — Delivery Rider Orders API
 * GET  /backend/api/delivery_orders.php          — List active, ready, and completed orders for the rider
 * PUT  /backend/api/delivery_orders.php          — Update delivery status or accept pickup
 */

declare(strict_types=1);

require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/session.php';

header('Content-Type: application/json');

requireLogin();
$role = getCurrentUserRole();
if ($role !== 'delivery' && $role !== 'manager') {
    jsonResponse(['success' => false, 'message' => 'Unauthorized access.'], 403);
}

$pdo = getDbConnection();
$userId = getCurrentUserId();
$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        // 1. Active Deliveries (assigned to current rider, in progress)
        $stmt = $pdo->prepare(
            "SELECT o.id, o.status, o.total, o.delivery_address, o.delivery_phone, o.notes, o.created_at,
                    u.name AS customer_name,
                    (SELECT COUNT(*) FROM order_items WHERE order_id = o.id) AS item_count
             FROM orders o
             JOIN users u ON u.id = o.user_id
             WHERE o.rider_id = ? AND o.status IN ('picked_up', 'on_the_way', 'arrived')
             ORDER BY o.created_at DESC"
        );
        $stmt->execute([$userId]);
        $active = $stmt->fetchAll(PDO::FETCH_ASSOC);

        // 2. Available Pickups (status is 'ready', no rider assigned yet)
        $stmt = $pdo->prepare(
            "SELECT o.id, o.status, o.total, o.delivery_address, o.delivery_phone, o.notes, o.created_at,
                    u.name AS customer_name,
                    (SELECT COUNT(*) FROM order_items WHERE order_id = o.id) AS item_count
             FROM orders o
             JOIN users u ON u.id = o.user_id
             WHERE o.rider_id IS NULL AND o.status = 'ready'
             ORDER BY o.created_at DESC"
        );
        $stmt->execute();
        $ready = $stmt->fetchAll(PDO::FETCH_ASSOC);

        // 3. Completed History (assigned to current rider, completed status)
        $stmt = $pdo->prepare(
            "SELECT o.id, o.status, o.total, o.delivery_address, o.delivery_phone, o.notes, o.created_at, o.updated_at,
                    u.name AS customer_name,
                    (SELECT COUNT(*) FROM order_items WHERE order_id = o.id) AS item_count
             FROM orders o
             JOIN users u ON u.id = o.user_id
             WHERE o.rider_id = ? AND o.status = 'completed'
             ORDER BY o.updated_at DESC"
        );
        $stmt->execute([$userId]);
        $history = $stmt->fetchAll(PDO::FETCH_ASSOC);

        jsonResponse([
            'success' => true,
            'data' => [
                'active' => $active,
                'ready' => $ready,
                'history' => $history
            ]
        ]);
        break;

    case 'PUT':
        $input = json_decode(file_get_contents('php://input'), true) ?: $_POST;
        if (empty($input['order_id']) || empty($input['status'])) {
            jsonResponse(['success' => false, 'message' => 'order_id and status are required.'], 400);
        }

        $orderId = (int)$input['order_id'];
        $status = sanitize($input['status']);

        // Validate status
        $allowedStatuses = ['picked_up', 'on_the_way', 'arrived', 'completed'];
        if (!in_array($status, $allowedStatuses, true)) {
            jsonResponse(['success' => false, 'message' => 'Invalid status change request.'], 400);
        }

        // Fetch current order state
        $stmt = $pdo->prepare('SELECT rider_id, status FROM orders WHERE id = ?');
        $stmt->execute([$orderId]);
        $order = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$order) {
            jsonResponse(['success' => false, 'message' => 'Order not found.'], 404);
        }

        // If rider is accepting a pickup (moving from ready -> picked_up)
        if ($order['status'] === 'ready' && $status === 'picked_up') {
            if ($order['rider_id'] !== null && (int)$order['rider_id'] !== $userId) {
                jsonResponse(['success' => false, 'message' => 'Order already accepted by another rider.'], 400);
            }
            // Assign rider and update status
            $stmt = $pdo->prepare('UPDATE orders SET rider_id = ?, status = ? WHERE id = ?');
            $stmt->execute([$userId, $status, $orderId]);
            jsonResponse(['success' => true, 'message' => 'Delivery accepted & status updated to Picked Up.']);
        }

        // For subsequent status changes, verify current rider is the assigned one
        if ((int)$order['rider_id'] !== $userId) {
            jsonResponse(['success' => false, 'message' => 'You are not authorized to update this delivery.'], 403);
        }

        $stmt = $pdo->prepare('UPDATE orders SET status = ? WHERE id = ?');
        $stmt->execute([$status, $orderId]);

        jsonResponse(['success' => true, 'message' => 'Delivery status updated successfully.']);
        break;

    default:
        jsonResponse(['success' => false, 'message' => 'Method not allowed.'], 405);
}
