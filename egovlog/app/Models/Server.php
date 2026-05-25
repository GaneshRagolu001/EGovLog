<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Server extends Model
{
    protected $fillable = [
        'name',
        'ip_address',
        'location',
        'environment',
        'api_key',
        'status',
        'last_seen_at'
    ];

    protected $casts = [
        'last_seen_at' => 'datetime',
    ];

    public function logs()
    {
        return $this->hasMany(Log::class);
    }
}
