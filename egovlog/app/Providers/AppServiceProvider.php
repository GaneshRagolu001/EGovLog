<?php

namespace App\Providers;

use App\Events\CriticalLogDetected;
use App\Listeners\SendCriticalLogNotification;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        //
    }
}
