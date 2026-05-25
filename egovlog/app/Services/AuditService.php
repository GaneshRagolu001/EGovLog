<?php

// app/Services/AuditService.php

namespace App\Services;

use App\Models\AuditLog;
use Illuminate\Http\Request;

class AuditService
{
    public function __construct(protected Request $request) {}

    public function log(
        string  $action,
        string  $description = '',
        ?string $model = null,
        ?int    $modelId = null
    ): void {
        AuditLog::create([
            'user_id'     => auth()->id(),
            'action'      => $action,
            'model'       => $model,
            'model_id'    => $modelId,
            'ip_address'  => $this->request->ip(),
            'description' => $description,
        ]);
    }
}
