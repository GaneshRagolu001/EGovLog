<?php
// app/Services/LogService.php

// app/Services/LogService.php

namespace App\Services;

use App\Events\CriticalLogDetected;
use App\Models\Server;
use App\Repositories\LogRepository;
use App\Repositories\ServerRepository;

class LogService
{
    public function __construct(
        protected LogRepository          $logRepository,
        protected ServerRepository       $serverRepository,
        protected ClassificationService  $classifier,
        protected ThreatDetectionService $threatDetector,
    ) {}

    public function ingest(Server $server, array $data): array
    {
        // 1. Classify
        $classification = $this->classifier->classify($data['message']);

        // 2. Predict severity
        $severity = $this->classifier->predictSeverity($data['level'], $classification);

        // 3. Check duplicate
        $duplicate = $this->logRepository->findDuplicate($server->id, $data['message']);

        if ($duplicate) {
            $this->logRepository->incrementOccurrence($duplicate);

            return [
                'status'  => 'duplicate',
                'message' => 'Duplicate log detected, occurrence count updated.',
                'log_id'  => $duplicate->id,
                'count'   => $duplicate->fresh()->occurrence_count,
            ];
        }

        // 4. Store log
        $log = $this->logRepository->create([
            'server_id'      => $server->id,
            'level'          => $data['level'],
            'classification' => $classification,
            'severity'       => $severity,
            'message'        => $data['message'],
            'source'         => $data['source'] ?? null,
            'ip_address'     => $data['ip_address'] ?? $server->ip_address,
            'meta'           => $data['meta'] ?? null,
        ]);

        // 5. Update server last seen
        $this->serverRepository->updateLastSeen($server);

        // 6. Fire immediate alert for CRITICAL/HIGH logs
        if (in_array($severity, ['CRITICAL', 'HIGH'])) {
            CriticalLogDetected::dispatch($log);
        }

        // 7. Run threat detection rules
        $this->threatDetector->analyze($log);

        return [
            'status'         => 'created',
            'message'        => 'Log stored successfully.',
            'log_id'         => $log->id,
            'classification' => $classification,
            'severity'       => $severity,
        ];
    }
}
