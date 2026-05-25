<?php
// app/Services/DashboardService.php

namespace App\Services;

use App\Models\Log;
use App\Models\Server;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class DashboardService
{
    // ── 1. Overview Stats ──────────────────────────────────────
    public function getStats($user): array
    {
        $today = now()->toDateString();

        return [
            'total_logs_today'     => Log::whereDate('created_at', $today)->count(),
            'total_logs_all_time'  => Log::count(),
            'critical_today'       => Log::whereDate('created_at', $today)
                ->where('severity', 'CRITICAL')->count(),
            'high_today'           => Log::whereDate('created_at', $today)
                ->where('severity', 'HIGH')->count(),
            'active_servers'       => Server::where('status', 'active')->count(),
            'total_servers'        => Server::count(),
            'alerts_today'  => $user->notifications()->whereDate('created_at', $today)->count(),
            'unread_alerts' => $user->unreadNotifications()->count(),
            'failed_logins_today'  => Log::whereDate('created_at', $today)
                ->where('classification', 'Authentication')
                ->whereIn('level', ['ERROR', 'WARNING'])
                ->count(),
        ];
    }

    // ── 2. Logs Per Hour (last 24 hours) ───────────────────────
    public function getTrends(): array
    {
        $trends = Log::select(
            DB::raw('HOUR(created_at) as hour'),
            DB::raw('COUNT(*) as total'),
            DB::raw('SUM(CASE WHEN severity = "CRITICAL" THEN 1 ELSE 0 END) as critical'),
            DB::raw('SUM(CASE WHEN severity = "HIGH" THEN 1 ELSE 0 END) as high'),
            DB::raw('SUM(CASE WHEN severity = "MEDIUM" THEN 1 ELSE 0 END) as medium'),
            DB::raw('SUM(CASE WHEN severity = "LOW" THEN 1 ELSE 0 END) as low'),
        )
            ->where('created_at', '>=', now()->subHours(24))
            ->groupBy(DB::raw('HOUR(created_at)'))
            ->orderBy('hour')
            ->get();

        // Fill missing hours with zeros so chart is complete
        $filled = [];
        for ($h = 0; $h < 24; $h++) {
            $found = $trends->firstWhere('hour', $h);
            $filled[] = [
                'hour'     => str_pad($h, 2, '0', STR_PAD_LEFT) . ':00',
                'total'    => $found ? (int) $found->total    : 0,
                'critical' => $found ? (int) $found->critical : 0,
                'high'     => $found ? (int) $found->high     : 0,
                'medium'   => $found ? (int) $found->medium   : 0,
                'low'      => $found ? (int) $found->low      : 0,
            ];
        }

        return $filled;
    }

    // ── 3. Classification Breakdown (Pie Chart) ────────────────
    public function getClassificationBreakdown(): array
    {
        return Log::select('classification', DB::raw('COUNT(*) as count'))
            ->groupBy('classification')
            ->orderByDesc('count')
            ->get()
            ->map(fn($row) => [
                'classification' => $row->classification,
                'count'          => (int) $row->count,
            ])
            ->toArray();
    }

    // ── 4. Severity Breakdown (Bar Chart) ─────────────────────
    public function getSeverityBreakdown(): array
    {
        $data = Log::select('severity', DB::raw('COUNT(*) as count'))
            ->groupBy('severity')
            ->pluck('count', 'severity');

        // Always return all 4 levels even if count is 0
        return [
            ['severity' => 'CRITICAL', 'count' => (int)($data['CRITICAL'] ?? 0)],
            ['severity' => 'HIGH',     'count' => (int)($data['HIGH']     ?? 0)],
            ['severity' => 'MEDIUM',   'count' => (int)($data['MEDIUM']   ?? 0)],
            ['severity' => 'LOW',      'count' => (int)($data['LOW']      ?? 0)],
        ];
    }

    // ── 5. Server Health ───────────────────────────────────────
    public function getServerHealth(): array
    {
        return Server::select(
            'id',
            'name',
            'ip_address',
            'status',
            'environment',
            'last_seen_at'
        )
            ->withCount([
                'logs as total_logs',
                'logs as critical_logs' => fn($q) => $q->where('severity', 'CRITICAL'),
                'logs as today_logs'    => fn($q) => $q->whereDate('created_at', now()->toDateString()),
            ])
            ->orderByDesc('critical_logs')
            ->get()
            ->map(fn($server) => [
                'id'          => $server->id,
                'name'        => $server->name,
                'ip_address'  => $server->ip_address,
                'status'      => $server->status,
                'environment' => $server->environment,
                'last_seen'   => $server->last_seen_at?->diffForHumans() ?? 'Never',
                'total_logs'  => (int) $server->total_logs,
                'critical_logs' => (int) $server->critical_logs,
                'today_logs'  => (int) $server->today_logs,
                'health'      => $this->computeHealth($server),
            ])
            ->toArray();
    }

    private function computeHealth($server): string
    {
        if ($server->critical_logs > 10) return 'critical';
        if ($server->critical_logs > 0)  return 'warning';
        if ($server->status === 'inactive') return 'inactive';
        return 'healthy';
    }

    // ── 6. Recent Critical Logs (Live Feed) ────────────────────
    public function getRecentCritical(): array
    {
        return Log::with('server:id,name,ip_address')
            ->whereIn('severity', ['CRITICAL', 'HIGH'])
            ->latest()
            ->limit(10)
            ->get()
            ->map(fn($log) => [
                'id'             => $log->id,
                'level'          => $log->level,
                'severity'       => $log->severity,
                'classification' => $log->classification,
                'message'        => $log->message,
                'server'         => $log->server->name,
                'ip_address'     => $log->ip_address,
                'time'           => $log->created_at->diffForHumans(),
                'created_at'     => $log->created_at->format('d M Y, h:i A'),
            ])
            ->toArray();
    }

    // ── 7. Daily Summary (last 7 days) ─────────────────────────
    public function getWeeklySummary(): array
    {
        $summary = Log::select(
            DB::raw('DATE(created_at) as date'),
            DB::raw('COUNT(*) as total'),
            DB::raw('SUM(CASE WHEN severity = "CRITICAL" THEN 1 ELSE 0 END) as critical'),
            DB::raw('SUM(CASE WHEN severity = "HIGH" THEN 1 ELSE 0 END) as high'),
        )
            ->where('created_at', '>=', now()->subDays(7))
            ->groupBy(DB::raw('DATE(created_at)'))
            ->orderBy('date')
            ->get()
            ->keyBy('date');

        $filled = [];
        for ($i = 6; $i >= 0; $i--) {
            $date  = now()->subDays($i)->toDateString();
            $found = $summary->get($date);
            $filled[] = [
                'date'     => now()->subDays($i)->format('d M'),
                'total'    => $found ? (int) $found->total    : 0,
                'critical' => $found ? (int) $found->critical : 0,
                'high'     => $found ? (int) $found->high     : 0,
            ];
        }

        return $filled;
    }

    // ── 8. AI Summary Text ─────────────────────────────────────
    public function getAiSummary(): array
    {
        $today    = now()->toDateString();
        $critical = Log::whereDate('created_at', $today)->where('severity', 'CRITICAL')->count();
        $high     = Log::whereDate('created_at', $today)->where('severity', 'HIGH')->count();
        $total    = Log::whereDate('created_at', $today)->count();
        $security = Log::whereDate('created_at', $today)->where('classification', 'Security')->count();
        $db       = Log::whereDate('created_at', $today)->where('classification', 'Database')->count();
        $topServer = Server::withCount(['logs as today_logs' => fn($q) =>
        $q->whereDate('created_at', $today)])
            ->orderByDesc('today_logs')->first();

        $status = $critical > 5 ? '🔴 System Under Stress'
            : ($critical > 0 ? '🟡 Attention Required'
                : '🟢 System Stable');

        return [
            'status'  => $status,
            'summary' => [
                "Total logs today: {$total}",
                "Critical alerts: {$critical}",
                "High severity: {$high}",
                "Security events: {$security}",
                "Database errors: {$db}",
                "Most active server: " . ($topServer?->name ?? 'N/A'),
            ],
            'generated_at' => now()->format('d M Y, h:i A'),
        ];
    }
}
