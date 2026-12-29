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
        // Login y registro: 10 intentos por minuto y por visitante.
        // CF-Connecting-IP es la IP real que manda Render; en local no existe y se usa ip()
        RateLimiter::for('acceso', function (Request $request) {
            return Limit::perMinute(10)->by($request->header('CF-Connecting-IP') ?? $request->ip());
        });
    }
}
