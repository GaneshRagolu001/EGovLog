<?php

namespace App\Services;

class ClassificationService
{
    // Keyword map: category => keywords
    private array $classificationRules = [
        'Security' => [
            'failed login',
            'unauthorized',
            'access denied',
            'brute force',
            'invalid token',
            'permission denied',
            'forbidden',
            'intrusion',
            'suspicious',
            'attack',
            'malware',
            'exploit',
            'injection',
        ],
        'Authentication' => [
            'login',
            'logout',
            'password',
            'token',
            'session',
            'oauth',
            'jwt',
            'auth',
            'credential',
            'register',
        ],
        'Database' => [
            'database',
            'db',
            'query',
            'connection timeout',
            'deadlock',
            'mysql',
            'sql',
            'migration',
            'transaction',
            'duplicate entry',
            'constraint',
            'foreign key',
        ],
        'Network' => [
            'network',
            'connection refused',
            'timeout',
            'dns',
            'socket',
            'unreachable',
            'ping',
            'firewall',
            'packet',
            'bandwidth',
        ],
        'Performance' => [
            'cpu',
            'memory',
            'ram',
            'high usage',
            'slow',
            'latency',
            'response time',
            'overload',
            'bottleneck',
            'performance',
            'usage exceeded',
            'threshold',
        ],
        'Infrastructure' => [
            'disk',
            'storage',
            'server',
            'hardware',
            'reboot',
            'crash',
            'kernel',
            'mount',
            'filesystem',
            'partition',
            'out of space',
        ],
        'API' => [
            'api',
            'endpoint',
            'request failed',
            'response',
            '404',
            '500',
            '503',
            'gateway',
            'webhook',
            'http',
            'rest',
        ],
    ];

    // Severity rules based on log level + classification
    private array $severityRules = [
        'CRITICAL' => 'CRITICAL',
        'ERROR'    => 'HIGH',
        'WARNING'  => 'MEDIUM',
        'INFO'     => 'LOW',
        'DEBUG'    => 'LOW',
    ];

    // Some categories always escalate severity
    private array $highRiskCategories = ['Security', 'Infrastructure'];

    public function classify(string $message): string
    {
        $messageLower = strtolower($message);

        foreach ($this->classificationRules as $category => $keywords) {
            foreach ($keywords as $keyword) {
                if (str_contains($messageLower, $keyword)) {
                    return $category;
                }
            }
        }

        return 'Informational';
    }

    public function predictSeverity(string $level, string $classification): string
    {
        $severity = $this->severityRules[$level] ?? 'LOW';

        // Escalate if high risk category
        if (in_array($classification, $this->highRiskCategories)) {
            if ($severity === 'MEDIUM') $severity = 'HIGH';
            if ($severity === 'LOW')    $severity = 'MEDIUM';
        }

        return $severity;
    }
}
