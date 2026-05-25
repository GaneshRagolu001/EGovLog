<?php

namespace App\Events;

use App\Models\Log;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class CriticalLogDetected
{
    use Dispatchable, SerializesModels;

    public function __construct(public Log $log) {}
}
