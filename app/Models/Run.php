<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class Run extends Model
{
    use HasUuids;

    public $timestamps = false;

    protected $fillable = ['game', 'period', 'started_at', 'used_at'];

    protected function casts(): array
    {
        return ['started_at' => 'datetime', 'used_at' => 'datetime'];
    }
}
