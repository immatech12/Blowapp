<?php
/**
 * Blow — Manager Dashboard API
 */

declare(strict_types=1);

require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/session.php';

header('Content-Type: application/json');

// Protect manager role
requireLogin();
if (getCurrentUserRole() !== 'manager') {
    jsonResponse(['success' => false, 'message' => 'Unauthorized access.'], 403);
}

$pdo = getDbConnection();
$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

// Allow method override via POST parameter _method
if ($method === 'POST' && isset($_POST['_method'])) {
    $method = strtoupper($_POST['_method']);
}

try {
    switch ($method) {
        case 'GET':
            if ($action === 'overview') {
                $stmt = $pdo->query("SELECT SUM(total) FROM orders WHERE status = 'completed'");
                $totalSales = (float)$stmt->fetchColumn();

                $stmt = $pdo->query("SELECT SUM(total) FROM orders WHERE status = 'completed' AND DATE(created_at) = CURDATE()");
                $todaySales = (float)$stmt->fetchColumn();

                $stmt = $pdo->query("SELECT COUNT(*) FROM orders");
                $totalOrders = (int)$stmt->fetchColumn();

                $stmt = $pdo->query("SELECT COUNT(*) FROM users WHERE role = 'customer'");
                $totalCustomers = (int)$stmt->fetchColumn();

                $stmt = $pdo->query(
                    "SELECT o.id, o.status, o.total, o.created_at, u.name AS customer_name 
                     FROM orders o
                     JOIN users u ON u.id = o.user_id
                     ORDER BY o.created_at DESC LIMIT 6"
                );
                $recentOrders = $stmt->fetchAll(PDO::FETCH_ASSOC);

                jsonResponse([
                    'success' => true,
                    'data' => [
                        'kpis' => [
                            'total_sales' => $totalSales,
                            'today_sales' => $todaySales,
                            'total_orders' => $totalOrders,
                            'total_customers' => $totalCustomers
                        ],
                        'recent_orders' => $recentOrders
                    ]
                ]);
            } 
            elseif ($action === 'orders') {
                $stmt = $pdo->query(
                    "SELECT o.id, o.status, o.total, o.delivery_address, o.created_at, 
                            u.name AS customer_name, r.name AS rider_name,
                            (SELECT COUNT(*) FROM order_items WHERE order_id = o.id) AS item_count
                     FROM orders o
                     JOIN users u ON u.id = o.user_id
                     LEFT JOIN users r ON r.id = o.rider_id
                     ORDER BY o.created_at DESC"
                );
                $orders = $stmt->fetchAll(PDO::FETCH_ASSOC);
                
                $stmt = $pdo->query("SELECT id, name FROM users WHERE role = 'delivery'");
                $riders = $stmt->fetchAll(PDO::FETCH_ASSOC);

                jsonResponse([
                    'success' => true,
                    'data' => [
                        'orders' => $orders,
                        'riders' => $riders
                    ]
                ]);
            } 
            elseif ($action === 'menu') {
                $stmt = $pdo->query(
                    "SELECT f.id, f.name, f.price, f.description, f.image_url, f.is_available, f.category_id,
                            c.name AS category_name
                     FROM food_items f
                     JOIN categories c ON c.id = f.category_id
                     ORDER BY f.id DESC"
                );
                $items = $stmt->fetchAll(PDO::FETCH_ASSOC);

                $stmt = $pdo->query("SELECT id, name FROM categories ORDER BY id ASC");
                $categories = $stmt->fetchAll(PDO::FETCH_ASSOC);

                jsonResponse([
                    'success' => true,
                    'data' => [
                        'items' => $items,
                        'categories' => $categories
                    ]
                ]);
            } 
            elseif ($action === 'users') {
                $stmt = $pdo->query("SELECT id, name, email, role, created_at FROM users ORDER BY id ASC");
                $users = $stmt->fetchAll(PDO::FETCH_ASSOC);
                jsonResponse(['success' => true, 'data' => $users]);
            }
            break;

        case 'POST':
            if ($action === 'add_food') {
                $input = !empty($_POST) ? $_POST : (json_decode(file_get_contents('php://input'), true) ?: []);
                $error = requireFields($input, ['name', 'category_id', 'price']);
                if ($error) {
                    jsonResponse(['success' => false, 'message' => $error], 400);
                }

                // Handle PC file upload
                $imageUrl = '';
                if (!empty($_FILES['image_file']['tmp_name']) && is_uploaded_file($_FILES['image_file']['tmp_name'])) {
                    $ext = strtolower(pathinfo($_FILES['image_file']['name'], PATHINFO_EXTENSION));
                    if (!in_array($ext, ['jpg', 'jpeg', 'png', 'webp', 'gif'])) $ext = 'jpg';
                    $newFileName = 'dish_' . time() . '_' . rand(100, 999) . '.' . $ext;
                    $targetPath = 'c:/xampp/htdocs/Blowapp/assets/images/foods/' . $newFileName;
                    if (move_uploaded_file($_FILES['image_file']['tmp_name'], $targetPath)) {
                        $imageUrl = '/Blowapp/assets/images/foods/' . $newFileName;
                    }
                }
                if (!$imageUrl) {
                    $imageUrl = sanitize($input['image_url'] ?? '/Blowapp/assets/images/foods/burger_smash.jpg');
                }

                $stmt = $pdo->prepare(
                    "INSERT INTO food_items (name, category_id, price, description, image_url, is_available) 
                     VALUES (?, ?, ?, ?, ?, ?)"
                );
                $stmt->execute([
                    sanitize($input['name']),
                    (int)$input['category_id'],
                    (float)$input['price'],
                    sanitize($input['description'] ?? ''),
                    $imageUrl,
                    (int)($input['is_available'] ?? 1)
                ]);

                jsonResponse(['success' => true, 'message' => 'Food item added successfully.']);
            }
            break;

        case 'PUT':
            if ($action === 'edit_food') {
                $input = !empty($_POST) ? $_POST : (json_decode(file_get_contents('php://input'), true) ?: []);
                $error = requireFields($input, ['id', 'name', 'category_id', 'price']);
                if ($error) {
                    jsonResponse(['success' => false, 'message' => $error], 400);
                }

                $id = (int)$input['id'];

                // Handle PC file upload if present
                $imageUrl = '';
                if (!empty($_FILES['image_file']['tmp_name']) && is_uploaded_file($_FILES['image_file']['tmp_name'])) {
                    $ext = strtolower(pathinfo($_FILES['image_file']['name'], PATHINFO_EXTENSION));
                    if (!in_array($ext, ['jpg', 'jpeg', 'png', 'webp', 'gif'])) $ext = 'jpg';
                    $newFileName = 'dish_' . time() . '_' . rand(100, 999) . '.' . $ext;
                    $targetPath = 'c:/xampp/htdocs/Blowapp/assets/images/foods/' . $newFileName;
                    if (move_uploaded_file($_FILES['image_file']['tmp_name'], $targetPath)) {
                        $imageUrl = '/Blowapp/assets/images/foods/' . $newFileName;
                    }
                }
                if (!$imageUrl && !empty($input['image_url'])) {
                    $imageUrl = sanitize($input['image_url']);
                }

                if ($imageUrl) {
                    $stmt = $pdo->prepare(
                        "UPDATE food_items 
                         SET name = ?, category_id = ?, price = ?, description = ?, image_url = ?, is_available = ? 
                         WHERE id = ?"
                    );
                    $stmt->execute([
                        sanitize($input['name']),
                        (int)$input['category_id'],
                        (float)$input['price'],
                        sanitize($input['description'] ?? ''),
                        $imageUrl,
                        (int)($input['is_available'] ?? 1),
                        $id
                    ]);
                } else {
                    $stmt = $pdo->prepare(
                        "UPDATE food_items 
                         SET name = ?, category_id = ?, price = ?, description = ?, is_available = ? 
                         WHERE id = ?"
                    );
                    $stmt->execute([
                        sanitize($input['name']),
                        (int)$input['category_id'],
                        (float)$input['price'],
                        sanitize($input['description'] ?? ''),
                        (int)($input['is_available'] ?? 1),
                        $id
                    ]);
                }

                jsonResponse(['success' => true, 'message' => 'Food item updated successfully.']);
            } 
            elseif ($action === 'role') {
                $input = json_decode(file_get_contents('php://input'), true);
                $error = requireFields($input, ['user_id', 'role']);
                if ($error) {
                    jsonResponse(['success' => false, 'message' => $error], 400);
                }

                $userId = (int)$input['user_id'];
                $role = $input['role'];

                $allowed = ['customer', 'staff', 'delivery', 'manager'];
                if (!in_array($role, $allowed, true)) {
                    jsonResponse(['success' => false, 'message' => 'Invalid role.'], 400);
                }

                if ($userId === getCurrentUserId()) {
                    jsonResponse(['success' => false, 'message' => 'You cannot change your own role.'], 403);
                }

                $stmt = $pdo->prepare("UPDATE users SET role = ? WHERE id = ?");
                $stmt->execute([$role, $userId]);

                jsonResponse(['success' => true, 'message' => 'User role updated successfully.']);
            } 
            elseif ($action === 'assign_rider') {
                $input = json_decode(file_get_contents('php://input'), true);
                $error = requireFields($input, ['order_id', 'rider_id']);
                if ($error) {
                    jsonResponse(['success' => false, 'message' => $error], 400);
                }

                $orderId = (int)$input['order_id'];
                $riderId = $input['rider_id'] ? (int)$input['rider_id'] : null;

                $stmt = $pdo->prepare("UPDATE orders SET rider_id = ? WHERE id = ?");
                $stmt->execute([$riderId, $orderId]);

                jsonResponse(['success' => true, 'message' => 'Rider assigned to order.']);
            }
            break;

        case 'DELETE':
            if ($action === 'delete_food') {
                $input = json_decode(file_get_contents('php://input'), true);
                $error = requireFields($input, ['id']);
                if ($error) {
                    jsonResponse(['success' => false, 'message' => $error], 400);
                }

                $stmt = $pdo->prepare("DELETE FROM food_items WHERE id = ?");
                $stmt->execute([(int)$input['id']]);

                jsonResponse(['success' => true, 'message' => 'Food item deleted successfully.']);
            }
            break;

        default:
            jsonResponse(['success' => false, 'message' => 'Method not allowed.'], 405);
    }
} catch (Exception $e) {
    error_log('Manager API error: ' . $e->getMessage());
    jsonResponse(['success' => false, 'message' => 'Manager operation failed: ' . $e->getMessage()], 500);
}