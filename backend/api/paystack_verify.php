<?php
/**
 * Blow — Paystack Verification API
 * POST /backend/api/paystack_verify.php
 * Body: { "reference": "..." }
 */

declare(strict_types=1);

require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../config/paystack.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/session.php';

header('Content-Type: application/json');

requireLogin();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse(['success' => false, 'message' => 'Method not allowed.'], 405);
}

$input = json_decode(file_get_contents('php://input'), true) ?: $_POST;
$reference = trim($input['reference'] ?? '');

if (empty($reference)) {
    jsonResponse(['success' => false, 'message' => 'Transaction reference is required.'], 400);
}

$verification = verifyPaystackTransaction($reference);

if (!$verification['success']) {
    jsonResponse([
        'success' => false,
        'message' => $verification['message'] ?? 'Payment verification failed.',
        'data'    => $verification['data'] ?? null
    ], 400);
}

jsonResponse([
    'success'   => true,
    'message'   => 'Payment successfully verified.',
    'reference' => $reference,
    'data'      => $verification['data'] ?? []
]);
