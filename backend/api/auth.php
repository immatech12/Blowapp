<?php
/**
 * Blow — Authentication API
 * GET  /backend/api/auth.php?action=check   — check session state
 * POST /backend/api/auth.php?action=login   — execute login
 * POST /backend/api/auth.php?action=register — execute register
 * GET  /backend/api/auth.php?action=logout  — execute logout
 */

declare(strict_types=1);

require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/session.php';

header('Content-Type: application/json');

$action = $_GET['action'] ?? '';

switch ($action) {

    /* ── LOGIN ──────────────────────────────────────────────────────── */
    case 'login':
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            jsonResponse(['success' => false, 'message' => 'POST required.'], 405);
        }

        $input = json_decode(file_get_contents('php://input'), true) ?: $_POST;
        $error = requireFields($input, ['email', 'password']);
        if ($error) {
            jsonResponse(['success' => false, 'message' => $error], 400);
        }

        $email    = sanitize($input['email']);
        $password = $input['password'];

        $pdo  = getDbConnection();
        $stmt = $pdo->prepare('SELECT id, name, email, password, role FROM users WHERE email = ?');
        $stmt->execute([$email]);
        $user = $stmt->fetch();

        if (!$user || !password_verify($password, $user['password'])) {
            jsonResponse(['success' => false, 'message' => 'Invalid email or password.'], 401);
        }

        $_SESSION['user_id']    = (int) $user['id'];
        $_SESSION['user_name']  = $user['name'];
        $_SESSION['user_email'] = $user['email'];
        $_SESSION['user_role']  = $user['role'];

        $redirectMap = [
            'customer' => '/Blowapp/components/customer/index.php',
            'staff'    => '/Blowapp/components/staff/index.php',
            'delivery' => '/Blowapp/components/delivery/index.php',
            'manager'  => '/Blowapp/components/manager/index.php',
        ];

        jsonResponse([
            'success'  => true,
            'redirect' => $redirectMap[$user['role']] ?? '/Blowapp/',
            'user'     => [
                'id'   => (int) $user['id'],
                'name' => $user['name'],
                'role' => $user['role'],
            ]
        ]);
        break;

    /* ── REGISTER ───────────────────────────────────────────────────── */
    case 'register':
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            jsonResponse(['success' => false, 'message' => 'POST required.'], 405);
        }

        $input = json_decode(file_get_contents('php://input'), true) ?: $_POST;
        $error = requireFields($input, ['full_name', 'email', 'password', 'role']);
        if ($error) {
            jsonResponse(['success' => false, 'message' => $error], 400);
        }

        $name     = sanitize($input['full_name']);
        $email    = sanitize($input['email']);
        $password = $input['password'];
        $role     = $input['role'];

        $allowedRoles = ['customer', 'staff', 'delivery', 'manager'];
        if (!in_array($role, $allowedRoles, true)) {
            jsonResponse(['success' => false, 'message' => 'Invalid role.'], 400);
        }

        if (strlen($password) < 6) {
            jsonResponse(['success' => false, 'message' => 'Password must be at least 6 characters.'], 400);
        }

        $pdo = getDbConnection();

        // Check duplicate email
        $stmt = $pdo->prepare('SELECT id FROM users WHERE email = ?');
        $stmt->execute([$email]);
        if ($stmt->fetch()) {
            jsonResponse(['success' => false, 'message' => 'Email already registered.'], 409);
        }

        $hash = password_hash($password, PASSWORD_DEFAULT);
        $stmt = $pdo->prepare('INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)');
        $stmt->execute([$name, $email, $hash, $role]);

        $userId = (int) $pdo->lastInsertId();

        $_SESSION['user_id']    = $userId;
        $_SESSION['user_name']  = $name;
        $_SESSION['user_email'] = $email;
        $_SESSION['user_role']  = $role;

        $redirectMap = [
            'customer' => '/Blowapp/components/customer/index.php',
            'staff'    => '/Blowapp/components/staff/index.php',
            'delivery' => '/Blowapp/components/delivery/index.php',
            'manager'  => '/Blowapp/components/manager/index.php',
        ];

        jsonResponse([
            'success'  => true,
            'redirect' => $redirectMap[$role] ?? '/Blowapp/',
            'user'     => [
                'id'   => $userId,
                'name' => $name,
                'role' => $role,
            ],
        ], 201);
        break;

    /* ── SESSION CHECK ──────────────────────────────────────────────── */
    case 'check':
        if (isLoggedIn()) {
            jsonResponse([
                'success'  => true,
                'loggedIn' => true,
                'user'     => [
                    'id'   => getCurrentUserId(),
                    'name' => $_SESSION['user_name'] ?? '',
                    'role' => getCurrentUserRole(),
                ]
            ]);
        } else {
            jsonResponse(['success' => true, 'loggedIn' => false]);
        }
        break;

    /* ── LOGOUT ─────────────────────────────────────────────────────── */
    case 'logout':
        session_destroy();
        jsonResponse(['success' => true, 'message' => 'Logged out.']);
        break;

    default:
        jsonResponse(['success' => false, 'message' => 'Unknown action.'], 400);
}
