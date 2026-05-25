<?php
// app/Services/ThreatDetectionService.php

namespace App\Services;

use App\Events\CriticalLogDetected;
use App\Models\Log;

class ThreatDetectionService
{
    // Rules: if X same-classification logs in Y minutes → fire alert
    private array $rules = [
        [
            'classification' => 'Security',
            'level'          => 'WARNING',
            'threshold'      => 5,
            'window_minutes' => 2,
            'description'    => 'Multiple security warnings detected',
        ],
        [
            'classification' => 'Authentication',
            'level'          => 'ERROR',
            'threshold'      => 3,
            'window_minutes' => 5,
            'description'    => 'Multiple authentication failures detected',
        ],
        [
            'classification' => 'Database',
            'level'          => 'ERROR',
            'threshold'      => 3,
            'window_minutes' => 10,
            'description'    => 'Repeated database errors detected',
        ],
    ];

    public function analyze(Log $log): void
    {
        foreach ($this->rules as $rule) {
            if (
                $log->classification === $rule['classification'] &&
                $log->level          === $rule['level']
            ) {
                $count = Log::where('server_id',      $log->server_id)
                    ->where('classification', $rule['classification'])
                    ->where('level',          $rule['level'])
                    ->where('created_at',    '>=', now()->subMinutes($rule['window_minutes']))
                    ->count();

                if ($count >= $rule['threshold']) {
                    // Fire threat alert event
                    CriticalLogDetected::dispatch($log);
                    break; // Only one alert per log analysis
                }
            }
        }
    }
}
