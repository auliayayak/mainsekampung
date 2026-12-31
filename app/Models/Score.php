<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Score extends Model
{
    protected $fillable = ['game', 'period', 'player', 'name', 'score', 'hits', 'bonus'];
}
