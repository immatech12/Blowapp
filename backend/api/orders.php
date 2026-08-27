<?php
/**
 * Blow — Orders API
 * POST /backend/api/orders.php                    — place order (checkout)
 * GET  /backend/api/orders.php                    — list customer's orders
 * GET  /backend/api/orders.php?id=X               — single order detail
 * PUT  /backend/api/orders.php                     — confirm delivery received
 */

declare(strict_types=1);

require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/session.php';

header('Content-Type: application/json');

requireLogin();

$pdo    = getDbConnection();
$userId = getCurrentUserId();
$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {

    /* ── POST: place order (checkout) ──────────────────────────────── */
    case 'POST':
        $input = json_decode(file_get_contents('php://input'), true) ?: $_POST;
        $error = requireFields($input, ['delivery_address']);
        if ($error) {
            jsonResponse(['success' => false, 'message' => $error], 400);
        }

        // Get cart items
        $stmt = $pdo->prepare(
            'SELECT c.food_id, c.quantity, f.price, f.name
             FROM cart c
             JOIN food_items f ON f.id = c.food_id
             WHERE c.user_id = ? AND f.is_available = 1'
        );
        $stmt->execute([$userId]);
        $cartItems = $stmt->fetchAll();

        if (empty($cartItems)) {
            jsonResponse(['success' => false, 'message' => 'Cart is empty.'], 400);
        }

        // Calculate total
        $total = 0;
        foreach ($cartItems as $ci) {
            $total += (float)$ci['price'] * (int)$ci['quantity'];
        }
        $total = round($total, 2);

        $paymentMethod    = sanitize($input['payment_method'] ?? 'Cash on Delivery');
        $paymentStatus    = in_array($input['payment_status'] ?? '', ['paid', 'unpaid', 'failed'], true) ? $input['payment_status'] : 'unpaid';
        $paymentReference = !empty($input['payment_reference']) ? sanitize((string)$input['payment_reference']) : null;

        $pdo->beginTransaction();

        try {
            // Create order
            $stmt = $pdo->prepare(
                'INSERT INTO orders (user_id, total, delivery_address, delivery_phone, notes, payment_method, payment_status, payment_reference)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
            );
            $stmt->execute([
                $userId,
                $total,
                sanitize($input['delivery_address']),
                sanitize($input['delivery_phone'] ?? ''),
                sanitize($input['notes'] ?? ''),
                $paymentMethod,
                $paymentStatus,
                $paymentReference
            ]);
            $orderId = (int) $pdo->lastInsertId();

            // Insert order items
            $stmt = $pdo->prepare(
                'INSERT INTO order_items (order_id, food_id, quantity, unit_price)
                 VALUES (?, ?, ?, ?)'
            );
            foreach ($cartItems as $ci) {
                $stmt->execute([$orderId, $ci['food_id'], $ci['quantity'], $ci['price']]);
            }

            // Clear cart
            $del = $pdo->prepare('DELETE FROM cart WHERE user_id = ?');
            $del->execute([$userId]);

            $pdo->commit();

            jsonResponse([
                'success'           => true,
                'message'           => 'Order placed successfully.',
                'order_id'          => $orderId,
                'total'             => $total,
                'payment_status'    => $paymentStatus,
                'payment_reference' => $paymentReference,
            ], 201);

        } catch (\Exception $e) {
            $pdo->rollBack();
            error_log('Order placement failed: ' . $e->getMessage());
            jsonResponse(['success' => false, 'message' => 'Order placement failed: ' . $e->getMessage()], 500);
        }
        break;

    /* ── GET: list orders or single order ──────────────────────────── */
    case 'GET':
        if (isset($_GET['id'])) {
            // Single order detail
            $orderId = (int) $_GET['id'];
            $stmt = $pdo->prepare('SELECT * FROM orders WHERE id = ? AND user_id = ?');
            $stmt->execute([$orderId, $userId]);
            $order = $stmt->fetch();

            if (!$order) {
                jsonResponse(['success' => false, 'message' => 'Order not found.'], 404);
            }

            // Fetch items
            $stmt = $pdo->prepare(
                'SELECT oi.food_id, oi.quantity, oi.unit_price, f.name, f.image_url
                 FROM order_items oi
                 JOIN food_items f ON f.id = oi.food_id
                 WHERE oi.order_id = ?'
            );
            $stmt->execute([$orderId]);
            $order['items'] = $stmt->fetchAll();

            jsonResponse(['success' => true, 'data' => $order]);
        } else {
            // List all customer orders
            $stmt = $pdo->prepare(
                'SELECT o.id, o.status, o.total, o.delivery_address, o.payment_method, o.payment_status, o.payment_reference, o.created_at, o.updated_at,
                        COUNT(oi.id) AS item_count
                 FROM orders o
                 LEFT JOIN order_items oi ON oi.order_id = o.id
                 WHERE o.user_id = ?
                 GROUP BY o.id
                 ORDER BY o.created_at DESC'
            );
            $stmt->execute([$userId]);
            $orders = $stmt->fetchAll();

            jsonResponse(['success' => true, 'data' => $orders]);
        }
        break;

    /* ── PUT: confirm delivery received ────────────────────────────── */
    case 'PUT':
        $input = json_decode(file_get_contents('php://input'), true);
        if (empty($input['order_id'])) {
            jsonResponse(['success' => false, 'message' => 'order_id required.'], 400);
        }

        $orderId = (int) $input['order_id'];

        // Only allow customer to confirm when status is 'arrived'
        $stmt = $pdo->prepare('SELECT status FROM orders WHERE id = ? AND user_id = ?');
        $stmt->execute([$orderId, $userId]);
        $order = $stmt->fetch();

        if (!$order) {
            jsonResponse(['success' => false, 'message' => 'Order not found.'], 404);
        }

        if ($order['status'] !== 'arrived') {
            jsonResponse(['success' => false, 'message' => 'Order cannot be confirmed at this stage.'], 400);
        }

        $stmt = $pdo->prepare('UPDATE orders SET status = ? WHERE id = ?');
        $stmt->execute(['completed', $orderId]);

        jsonResponse(['success' => true, 'message' => 'Order confirmed as received.']);
        break;

    default:
        jsonResponse(['success' => false, 'message' => 'Method not allowed.'], 405);
}
