<?php
/**
 * Blow — Shared backend helpers
 */

declare(strict_types=1);

function jsonResponse(array $data, int $statusCode = 200): void
{
    http_response_code($statusCode);
    header('Content-Type: application/json');
    echo json_encode($data);
    exit;
}

function sanitize(string $value): string
{
    return htmlspecialchars(trim($value), ENT_QUOTES, 'UTF-8');
}

function requireFields(array $input, array $required): ?string
{
    foreach ($required as $field) {
        if (empty($input[$field])) {
            return "Missing required field: {$field}";
        }
    }
    return null;
}
