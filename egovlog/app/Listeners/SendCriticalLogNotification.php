<?php

// app/Listeners/SendCriticalLogNotification.php

namespace App\Listeners;

use App\Events\CriticalLogDetected;
use App\Models\User;
use App\Notifications\CriticalLogAlert;
use Illuminate\Contracts\Queue\ShouldQueue;

class SendCriticalLogNotification
{
    public function handle(CriticalLogDetected $event): void
    {
        // Notify all users who have roles that should receive alerts
        $recipients = User::whereHas('roles', function ($q) {
            $q->whereIn('name', ['super_admin', 'security_analyst', 'system_admin']);
        })
            ->where('is_active', true)
            ->get();

        foreach ($recipients as $user) {
            try {
                $user->notify(new CriticalLogAlert($event->log));
            } catch (\Exception $e) {
                logger()->error("Failed to send critical log notification to {$user->email}: " . $e->getMessage());
            }
        }
    }
}
