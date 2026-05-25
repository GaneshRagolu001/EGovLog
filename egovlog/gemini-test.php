<?php

use Illuminate\Support\Facades\Http;

$apiKey = config('services.gemini.key');

echo "Attempting to connect with API Key: " . substr($apiKey, 0, 6) . "...\n";

$response = Http::post("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key={$apiKey}", [
    'contents' => [['parts' => [['text' => 'Hello, respond with the word SUCCESS if you read this.']]]]
]);

echo "Status Code: " . $response->status() . "\n\n";

echo "Response Body:\n";
print_r($response->json());
