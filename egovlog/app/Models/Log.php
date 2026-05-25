<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

// app/Models/Log.php
class Log extends Model
{
    protected $fillable = [
        'server_id',
        'level',
        'classification',
        'severity',
        'message',
        'source',
        'ip_address',
        'meta',
        'is_duplicate',
        'duplicate_of',
        'occurrence_count'
    ];

    protected $casts = [
        'meta' => 'array',
        'is_duplicate' => 'boolean',
    ];

    public function server()
    {
        return $this->belongsTo(Server::class);
    }
}
