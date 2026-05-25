<?php

// app/Http/Controllers/Api/DashboardController.php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\DashboardService;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function __construct(protected DashboardService $dashboard) {}

    // All stats in one call (for dashboard overview)
    public function overview(Request $request)
    {
        return response()->json([
            'stats'           => $this->dashboard->getStats($request->user()),
            'recent_critical' => $this->dashboard->getRecentCritical(),
            'severity'        => $this->dashboard->getSeverityBreakdown(),
            'ai_summary'      => $this->dashboard->getAiSummary(),
        ]);
    }

    public function stats(Request $request)
    {
        return response()->json($this->dashboard->getStats($request->user()));
    }
    public function trends()
    {
        return response()->json($this->dashboard->getTrends());
    }

    public function classification()
    {
        return response()->json($this->dashboard->getClassificationBreakdown());
    }

    public function severity()
    {
        return response()->json($this->dashboard->getSeverityBreakdown());
    }

    public function serverHealth()
    {
        return response()->json($this->dashboard->getServerHealth());
    }

    public function recentCritical()
    {
        return response()->json($this->dashboard->getRecentCritical());
    }

    public function weeklySummary()
    {
        return response()->json($this->dashboard->getWeeklySummary());
    }

    public function aiSummary(Request $request)
    {
        return response()->json($this->dashboard->getAiSummary());
    }
}
