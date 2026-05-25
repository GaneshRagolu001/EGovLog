<?php

// app/Notifications/CriticalLogAlert.php

namespace App\Notifications;

use App\Models\Log;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class CriticalLogAlert extends Notification
{
    public function __construct(public Log $log) {}

    public function via(object $notifiable): array
    {
        return ['database', 'mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $severity  = $this->log->severity;
        $level     = $this->log->level;
        $server    = $this->log->server->name;
        $category  = $this->log->classification;
        $message   = $this->log->message;
        $time      = $this->log->created_at->format('d M Y, h:i A');
        $ip        = $this->log->ip_address ?? 'N/A';

        return (new MailMessage)
            ->subject("🚨 [{$severity}] Alert: {$category} Issue on {$server}")
            ->greeting("Critical Alert Detected!")
            ->line("**Severity:** {$severity}")
            ->line("**Level:** {$level}")
            ->line("**Category:** {$category}")
            ->line("**Server:** {$server}")
            ->line("**Message:** {$message}")
            ->line("**IP Address:** {$ip}")
            ->line("**Time:** {$time}")
            ->action('View Log Details', url("/api/v1/logs/{$this->log->id}"))
            ->line('Please investigate immediately.')
            ->salutation('— EGovLog Alert System');
    }

    public function toDatabase(object $notifiable): array
    {
        return [
            'log_id'         => $this->log->id,
            'severity'       => $this->log->severity,
            'level'          => $this->log->level,
            'classification' => $this->log->classification,
            'server'         => $this->log->server->name,
            'message'        => $this->log->message,
        ];
    }
}
