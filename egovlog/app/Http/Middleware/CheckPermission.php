<?php

// app/Http/Middleware/CheckPermission.php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class CheckPermission
{
    public function handle(Request $request, Closure $next, string $permission)
    {
        if (!$request->user()->hasPermissionTo($permission)) {
            return response()->json([
                'message' => "Unauthorized. Required permission: {$permission}",
            ], 403);
        }

        return $next($request);
    }
}
