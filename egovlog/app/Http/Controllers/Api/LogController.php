<?php

// app/Http/Controllers/Api/LogController.php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Log;
use App\Repositories\LogRepository;
use App\Services\LogService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class LogController extends Controller
{
    public function __construct(
        protected LogService    $logService,
        protected LogRepository $logRepository,
    ) {}

    // Called by government servers to push logs
    public function ingest(Request $request)
    {
        $data = $request->validate([
            'level'      => 'required|in:DEBUG,INFO,WARNING,ERROR,CRITICAL',
            'message'    => 'required|string|max:2000',
            'source'     => 'nullable|string|max:100',
            'ip_address' => 'nullable|ip',
            'meta'       => 'nullable|array',
        ]);

        $server = $request->_server;

        $result = $this->logService->ingest($server, $data);

        return response()->json($result, 201);
    }

    // Admin/analyst views all logs with filters
    public function index(Request $request)
    {
        $logs = $this->logRepository->filter($request->all());

        return response()->json($logs);
    }

    // Single log detail
    public function show($id)
    {
        $log = Log::with('server')->findOrFail($id);

        return response()->json($log);
    }

    // Manual log creation by authenticated dashboard user
    public function manualCreate(Request $request)
    {
        $data = $request->validate([
            'server_id'  => 'required|exists:servers,id',
            'level'      => 'required|in:DEBUG,INFO,WARNING,ERROR,CRITICAL',
            'message'    => 'required|string|max:2000',
            'source'     => 'nullable|string|max:100',
            'ip_address' => 'nullable|ip',
            'meta'       => 'nullable|array',
        ]);

        $server = \App\Models\Server::findOrFail($data['server_id']);

        $result = $this->logService->ingest($server, $data);

        // Record in audit log
        app(\App\Services\AuditService::class)->log(
            'manual_log_created',
            "Manually created {$data['level']} log on server {$server->name}",
            'Log',
            $result['log_id'] ?? null
        );

        return response()->json($result, 201);
    }

    // AI solution for a log — powered by Groq
    public function aiSolution($id)
    {
        $log = \App\Models\Log::with('server')->findOrFail($id);

        $prompt = "You are an expert government IT systems administrator. Analyze this server log entry and provide a clear diagnosis and step-by-step solution.\n\n"
            . "Log Details:\n"
            . "- Level: {$log->level}\n"
            . "- Severity: {$log->severity}\n"
            . "- Classification: {$log->classification}\n"
            . "- Server: {$log->server->name} ({$log->server->ip_address})\n"
            . "- Message: {$log->message}\n"
            . "- Source: " . ($log->source ?? 'Unknown') . "\n"
            . "- Time: {$log->created_at}\n\n"
            . "Provide:\n"
            . "1. Root Cause Analysis (2-3 sentences)\n"
            . "2. Immediate Actions (numbered steps)\n"
            . "3. Long-term Prevention (2-3 bullet points)\n"
            . "4. Severity Assessment: Is this critical? Should anyone be paged?\n\n"
            . "Be specific, concise, and practical. Format clearly.";

        $apiKey = config('services.groq.key');

        $response = Http::withHeaders([
            'Authorization' => "Bearer {$apiKey}",
            'Content-Type'  => 'application/json',
        ])->post('https://api.groq.com/openai/v1/chat/completions', [
            'model'       => 'llama-3.3-70b-versatile',
            'temperature' => 0.4,
            'max_tokens'  => 1024,
            'messages'    => [
                [
                    'role'    => 'system',
                    'content' => 'You are an expert government IT systems administrator who specializes in diagnosing server issues and providing clear, actionable solutions.',
                ],
                [
                    'role'    => 'user',
                    'content' => $prompt,
                ],
            ],
        ]);

        if ($response->failed()) {
            return response()->json([
                'error'   => 'Groq AI service unavailable. Check your API key.',
                'details' => $response->json('error.message') ?? 'Unknown error',
            ], 503);
        }

        // Extract text from Groq response (OpenAI-compatible format)
        $text = $response->json('choices.0.message.content')
            ?? 'No response generated.';

        return response()->json([
            'log_id'   => $log->id,
            'solution' => $text,
            'model'    => $response->json('model') ?? 'llama-3.3-70b-versatile',
        ]);
    }
}
