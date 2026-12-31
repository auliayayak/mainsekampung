<?php

use App\Http\Controllers\ScoreController;
use Illuminate\Support\Facades\Route;

Route::whereIn('game', array_keys(config('games')))->group(function () {
    Route::post('/{game}/mulai', [ScoreController::class, 'start'])->middleware('throttle:mulai');
    Route::post('/{game}/skor', [ScoreController::class, 'store'])->middleware('throttle:skor');
    Route::get('/{game}/papan', [ScoreController::class, 'board'])->middleware('throttle:papan');
});
