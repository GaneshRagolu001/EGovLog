<?php

// app/Http/Middleware/ServerApiKeyMiddleware.php

namespace App\Http\Middleware;

use App\Repositories\ServerRepository;
use Closure;
use Illuminate\Http\Request;

class ServerApiKeyMiddleware
{
    public function __construct(protected ServerRepository $serverRepository) {}

    public function handle(Request $request, Closure $next)
    {
        $apiKey = $request->header('X-Server-Api-Key');

        if (!$apiKey) {
            return response()->json(['message' => 'API key missing.'], 401);
        }

        $server = $this->serverRepository->findByApiKey($apiKey);

        if (!$server) {
            return response()->json(['message' => 'Invalid API key.'], 403);
        }

        if ($server->status === 'inactive') {
            return response()->json(['message' => 'Server is inactive.'], 403);
        }

        // Attach server to request so controller can use it
        $request->merge(['_server' => $server]);

        return $next($request);
    }
}
