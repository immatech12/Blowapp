<?php
/**
 * Blow — Database connection
 * Single PDO connection shared by every backend/api endpoint.
 * Update the credentials below to match your local MySQL setup.
 */

declare(strict_types=1);

const DB_HOST = 'localhost';
const DB_NAME = 'Blow';
const DB_USER = 'root';
const DB_PASS = '';
const DB_CHARSET = 'utf8mb4';

function getDbConnection(): PDO
{
    static $pdo = null;

    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $dsn = 'mysql:host=' . DB_HOST . ';dbname=' . DB_NAME . ';charset=' . DB_CHARSET;

    $options = [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ];

    try {
        $pdo = new PDO($dsn, DB_USER, DB_PASS, $options);
        return $pdo;
    } catch (PDOException $e) {
        http_response_code(500);
        error_log('Blow DB connection failed: ' . $e->getMessage());
        die(json_encode(['success' => false, 'message' => 'Database connection failed.']));
    }
}
