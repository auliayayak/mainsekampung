<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Satu alamat internet bisa berisi satu sekolah atau satu jaringan seluler, jadi batasnya longgar.
        // Tiap jenis permintaan punya jatah sendiri, supaya banyaknya permainan baru tidak menahan pengiriman skor.
        foreach (['mulai' => 240, 'skor' => 240, 'papan' => 240] as $name => $perMinute) {
            RateLimiter::for($name, fn (Request $request) => Limit::perMinute($perMinute)->by($name.'|'.$request->ip()));
        }
    }
}
