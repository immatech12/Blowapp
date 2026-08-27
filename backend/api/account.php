<?php
/**
 * Blow — Account API
 * GET  — fetch current user profile
 * PUT  — update user profile details
 */
require_once __DIR__ . '/../includes/session.php';
require_once __DIR__ . '/../config/db.php';

header('Content-Type: application/json');

if (!isLoggedIn()) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit;
}

$pdo = getDbConnection();
$userId = $_SESSION['user_id'];

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $stmt = $pdo->prepare("SELECT name, email, phone, default_address FROM users WHERE id = ?");
    $stmt->execute([$userId]);
    $user = $stmt->fetch();
    
    if ($user) {
        // Map 'name' to 'full_name' for frontend consistency
        echo json_encode(['success' => true, 'data' => [
            'full_name' => $user['name'],
            'email' => $user['email'],
            'phone' => $user['phone'],
            'default_address' => $user['default_address'],
        ]]);
    } else {
        echo json_encode(['success' => false, 'message' => 'User not found']);
    }

} elseif ($_SERVER['REQUEST_METHOD'] === 'PUT') {
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!$input) {
        echo json_encode(['success' => false, 'message' => 'Invalid input']);
        exit;
    }

    $name    = trim($input['full_name'] ?? '');
    $email   = trim($input['email'] ?? '');
    $phone   = trim($input['phone'] ?? '');
    $address = trim($input['default_address'] ?? '');

    if (empty($name) || empty($email)) {
        echo json_encode(['success' => false, 'message' => 'Name and email are required.']);
        exit;
    }

    $stmt = $pdo->prepare("UPDATE users SET name = ?, email = ?, phone = ?, default_address = ? WHERE id = ?");
    if ($stmt->execute([$name, $email, $phone, $address, $userId])) {
        // Update session so the header greeting updates immediately on reload
        $_SESSION['user_name'] = $name;
        $_SESSION['user_email'] = $email;
        echo json_encode(['success' => true, 'message' => 'Profile updated successfully.']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to update profile.']);
    }

} else {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed.']);
}
?>
