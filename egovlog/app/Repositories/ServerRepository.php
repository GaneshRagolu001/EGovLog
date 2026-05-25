<?php

namespace App\Repositories;

use App\Models\Server;
use Illuminate\Support\Str;

class ServerRepository
{
    /**
     * Get all servers sorted by latest.
     */
    public function all()
    {
        return Server::latest()->get();
    }

    /**
     * Create a new server and generate its unique API key.
     */
    public function create(array $data): Server
    {
        $data['api_key'] = 'srv_' . Str::random(40);
        return Server::create($data);
    }

    /**
     * Find a server by its specific API key.
     */
    public function findByApiKey(string $apiKey): ?Server
    {
        return Server::where('api_key', $apiKey)->first();
    }

    /**
     * Keep track of the server's pulse by updating heartbeat timestamps.
     */
    public function updateLastSeen(Server $server): void
    {
        $server->update([
            'last_seen_at' => now(),
            'status'       => 'active',
        ]);
    }
}
