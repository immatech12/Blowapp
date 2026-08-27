<?php
/**
 * Blow — Paystack Configuration
 * 
 * Update these keys with your live or test Paystack API keys from:
 * https://dashboard.paystack.co/#/settings/developer
 */

declare(strict_types=1);

// Paystack Public & Secret Keys (Replace with your actual keys or set environment variables)
define('PAYSTACK_PUBLIC_KEY', getenv('PAYSTACK_PUBLIC_KEY') ?: 'pk_test_placeholder_key_here');
define('PAYSTACK_SECRET_KEY', getenv('PAYSTACK_SECRET_KEY') ?: 'sk_test_placeholder_key_here');

// Currency & API Base URL
define('PAYSTACK_CURRENCY', 'NGN');
define('PAYSTACK_BASE_URL', 'https://api.paystack.co');

/**
 * Verify a transaction reference directly with Paystack API.
 * 
 * @param string $reference
 * @return array ['success' => bool, 'data' => array|null, 'message' => string]
 */
function verifyPaystackTransaction(string $reference): array {
    $secretKey = PAYSTACK_SECRET_KEY;
    
    // If running in development/test with placeholder key, simulate verified test transaction
    if (strpos($secretKey, 'placeholder') !== false) {
        return [
            'success' => true,
            'simulated' => true,
            'message' => 'Paystack simulated verification (placeholder key detected).',
            'data' => [
                'status' => 'success',
                'reference' => $reference,
                'gateway_response' => 'Successful (Test Mode)',
                'currency' => PAYSTACK_CURRENCY,
            ]
        ];
    }

    $url = PAYSTACK_BASE_URL . '/transaction/verify/' . rawurlencode($reference);
    
    $ch = curl_init();
    curl_setopt_array($ch, [
        CURLOPT_URL => $url,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_HTTPHEADER => [
            'Authorization: Bearer ' . $secretKey,
            'Cache-Control: no-cache',
            'Content-Type: application/json'
        ],
        CURLOPT_TIMEOUT => 30,
        CURLOPT_SSL_VERIFYPEER => false
    ]);

    $response = curl_exec($ch);
    $err = curl_error($ch);
    curl_close($ch);

    if ($err) {
        return [
            'success' => false,
            'message' => 'Paystack cURL Error: ' . $err,
            'data' => null
        ];
    }

    $result = json_decode((string)$response, true);
    if (!$result || !isset($result['status']) || !$result['status']) {
        return [
            'success' => false,
            'message' => $result['message'] ?? 'Unable to verify payment with Paystack.',
            'data' => $result['data'] ?? null
        ];
    }

    $txData = $result['data'] ?? [];
    if (($txData['status'] ?? '') === 'success') {
        return [
            'success' => true,
            'message' => 'Payment verified successfully.',
            'data' => $txData
        ];
    }

    return [
        'success' => false,
        'message' => 'Payment was not successful. Status: ' . ($txData['status'] ?? 'unknown'),
        'data' => $txData
    ];
}
