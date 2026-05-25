<?php

// app/Http/Controllers/Api/ReportController.php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Log;
use App\Services\AuditService;
use Illuminate\Http\Request;

class ReportController extends Controller
{
    public function __construct(protected AuditService $audit) {}

    public function exportCsv(Request $request)
    {
        $request->validate([
            'from'           => 'nullable|date',
            'to'             => 'nullable|date',
            'level'          => 'nullable|string',
            'classification' => 'nullable|string',
            'severity'       => 'nullable|string',
        ]);

        $query = Log::with('server:id,name');

        if ($request->filled('from')) {
            $query->whereDate('created_at', '>=', $request->from);
        }
        if ($request->filled('to')) {
            $query->whereDate('created_at', '<=', $request->to);
        }
        if ($request->filled('level')) {
            $query->where('level', strtoupper($request->level));
        }
        if ($request->filled('classification')) {
            $query->where('classification', $request->classification);
        }
        if ($request->filled('severity')) {
            $query->where('severity', strtoupper($request->severity));
        }

        $logs = $query->latest()->limit(5000)->get();

        // Build CSV
        $filename = 'egovlog_report_' . now()->format('Y_m_d_His') . '.csv';

        $headers = [
            'Content-Type'        => 'text/csv',
            'Content-Disposition' => "attachment; filename={$filename}",
        ];

        $callback = function () use ($logs) {
            $handle = fopen('php://output', 'w');

            // CSV Header row
            fputcsv($handle, [
                'ID',
                'Server',
                'Level',
                'Severity',
                'Classification',
                'Message',
                'Source',
                'IP Address',
                'Occurrences',
                'Date',
            ]);

            // Data rows
            foreach ($logs as $log) {
                fputcsv($handle, [
                    $log->id,
                    $log->server->name ?? 'N/A',
                    $log->level,
                    $log->severity,
                    $log->classification,
                    $log->message,
                    $log->source ?? 'N/A',
                    $log->ip_address ?? 'N/A',
                    $log->occurrence_count,
                    $log->created_at->format('Y-m-d H:i:s'),
                ]);
            }

            fclose($handle);
        };

        // Record audit
        $this->audit->log(
            'exported_report',
            "Exported CSV report with {$logs->count()} logs",
        );

        return response()->stream($callback, 200, $headers);
    }

    // Summary stats for report page
    public function summary(Request $request)
    {
        $from     = $request->from ?? now()->subDays(30)->toDateString();
        $to       = $request->to   ?? now()->toDateString();
        $fromDate = $from . ' 00:00:00';
        $toDate   = $to   . ' 23:59:59';

        $bySeverity = Log::whereBetween('created_at', [$fromDate, $toDate])
            ->selectRaw('severity, COUNT(*) as count')
            ->groupBy('severity')
            ->get()
            ->mapWithKeys(fn($row) => [$row->severity => $row->count]);

        $byLevel = Log::whereBetween('created_at', [$fromDate, $toDate])
            ->selectRaw('level, COUNT(*) as count')
            ->groupBy('level')
            ->get()
            ->mapWithKeys(fn($row) => [$row->level => $row->count]);

        $byClassification = Log::whereBetween('created_at', [$fromDate, $toDate])
            ->selectRaw('classification, COUNT(*) as count')
            ->groupBy('classification')
            ->orderByDesc('count')
            ->get();

        $topServers = Log::whereBetween('created_at', [$fromDate, $toDate])
            ->selectRaw('server_id, COUNT(*) as count')
            ->groupBy('server_id')
            ->orderByDesc('count')
            ->limit(5)
            ->get()
            ->map(fn($row) => [
                'server' => \App\Models\Server::find($row->server_id)?->name ?? 'N/A',
                'count'  => (int) $row->count,
            ]);

        $total = Log::whereBetween('created_at', [$fromDate, $toDate])->count();

        return response()->json([
            'period'            => ['from' => $from, 'to' => $to],
            'total'             => $total,
            'by_severity'       => $bySeverity,
            'by_level'          => $byLevel,
            'by_classification' => $byClassification,
            'top_servers'       => $topServers,
        ]);
    }
}
