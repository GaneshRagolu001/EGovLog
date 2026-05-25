<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\AuditLogController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\LogController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\ReportController;
use App\Http\Controllers\Api\ServerController;
use App\Http\Controllers\Api\UserController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {

    // ── Public ──────────────────────────────────────────────
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login',    [AuthController::class, 'login']);

    // ── Server Log Ingestion (api_key auth) ─────────────────
    Route::middleware('server.apikey')->group(function () {
        Route::post('/ingest', [LogController::class, 'ingest']);
    });

    // ── Authenticated Routes ─────────────────────────────────
    Route::middleware('auth:sanctum')->group(function () {

        // Auth
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::get('/me',      [AuthController::class, 'me']);

        // Logs (any authenticated user)
        Route::get('/logs',      [LogController::class, 'index']);
        Route::get('/logs/{id}', [LogController::class, 'show']);

        // Servers
        Route::get('/servers',  [ServerController::class, 'index']);
        Route::post('/servers', [ServerController::class, 'store'])
            ->middleware('permission:manage servers');

        // Dashboard
        Route::prefix('dashboard')->group(function () {
            Route::get('/overview',       [DashboardController::class, 'overview']);
            Route::get('/stats',          [DashboardController::class, 'stats']);
            Route::get('/trends',         [DashboardController::class, 'trends']);
            Route::get('/classification', [DashboardController::class, 'classification']);
            Route::get('/severity',       [DashboardController::class, 'severity']);
            Route::get('/servers',        [DashboardController::class, 'serverHealth']);
            Route::get('/recent',         [DashboardController::class, 'recentCritical']);
            Route::get('/weekly',         [DashboardController::class, 'weeklySummary']);
            Route::get('/summary',        [DashboardController::class, 'aiSummary']);
        });

        // Notifications
        Route::get('/notifications',             [NotificationController::class, 'index']);
        Route::get('/notifications/unread',      [NotificationController::class, 'unread']);
        Route::patch('/notifications/{id}/read', [NotificationController::class, 'markRead']);
        Route::patch('/notifications/read-all',  [NotificationController::class, 'markAllRead']);

        // User Management (super_admin only)
        Route::middleware('role:super_admin')->group(function () {
            Route::get('/users',                    [UserController::class, 'index']);
            Route::post('/users',                   [UserController::class, 'store']);
            Route::get('/users/{id}',               [UserController::class, 'show']);
            Route::patch('/users/{id}/role',        [UserController::class, 'updateRole']);
            Route::patch('/users/{id}/toggle',      [UserController::class, 'toggleStatus']);
            Route::get('/roles',                    [UserController::class, 'roles']);
        });

        // Audit Logs (super_admin only)
        Route::middleware('role:super_admin')->group(function () {
            Route::get('/audit-logs', [AuditLogController::class, 'index']);
        });

        // Reports
        Route::get('/reports/export', [ReportController::class, 'exportCsv'])
            ->middleware('permission:export reports');
        Route::get('/reports/summary', [ReportController::class, 'summary']);

        // Manual log creation by dashboard user
        Route::post('/logs/manual', [LogController::class, 'manualCreate']);

        // AI solution for a log
        Route::get('/logs/{id}/ai-solution', [LogController::class, 'aiSolution']);
    });
});
