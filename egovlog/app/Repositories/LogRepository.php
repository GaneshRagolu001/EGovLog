<?php

namespace App\Repositories;

use App\Models\Log;

class LogRepository
{
    public function create(array $data): Log
    {
        return Log::create($data);
    }

    // Find recent duplicate: same server + same message in last 5 minutes
    public function findDuplicate(int $serverId, string $message): ?Log
    {
        return Log::where('server_id', $serverId)
            ->where('message', $message)
            ->where('created_at', '>=', now()->subMinutes(5))
            ->where('is_duplicate', false)
            ->latest()
            ->first();
    }

    public function incrementOccurrence(Log $log): void
    {
        $log->increment('occurrence_count');
    }

    public function filter(array $filters)
    {
        $query = Log::with('server');

        if (!empty($filters['server_id'])) {
            $query->where('server_id', $filters['server_id']);
        }

        if (!empty($filters['level'])) {
            $query->where('level', strtoupper($filters['level']));
        }

        if (!empty($filters['classification'])) {
            $query->where('classification', $filters['classification']);
        }

        if (!empty($filters['severity'])) {
            $query->where('severity', strtoupper($filters['severity']));
        }

        if (!empty($filters['search'])) {
            $query->where('message', 'LIKE', '%' . $filters['search'] . '%');
        }

        if (!empty($filters['from'])) {
            $query->whereDate('created_at', '>=', $filters['from']);
        }

        if (!empty($filters['to'])) {
            $query->whereDate('created_at', '<=', $filters['to']);
        }

        return $query->latest()->paginate(20);
    }
}
