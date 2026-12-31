<?php

use App\Support\Leaderboard;
use Illuminate\Support\Facades\Route;

Route::get('/', fn () => view('home', [
    'games' => config('games'),
    'boards' => collect(config('games'))->map(fn ($game, $slug) => ['hari' => Leaderboard::top($slug, Leaderboard::today()), 'semua' => Leaderboard::top($slug, null)]),
]))->name('home');

Route::get('/main/{game}', fn (string $game) => view('game', ['game' => config("games.$game"), 'slug' => $game]))
    ->whereIn('game', array_keys(config('games')))->name('game');
