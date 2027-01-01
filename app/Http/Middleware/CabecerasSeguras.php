<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Vite;

/**
 * Instrucciones de seguridad para el navegador. Son una segunda barrera: si algún día se
 * colara código de otro en la página, el navegador se negaría a ejecutarlo.
 */
class CabecerasSeguras
{
    // Content-Security-Policy: de dónde puede salir cada cosa. 'self' es nuestra propia web
    private const PERMITIDO = [
        "default-src 'self'",
        // @fonts escribe un <style> dentro de la página
        "style-src 'self' 'unsafe-inline'",
        // Las latas del minijuego son imágenes que dibuja el navegador
        "img-src 'self' data:",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
        // Nadie puede meter la app dentro de su página para engañar a quien toca
        "frame-ancestors 'none'",
    ];

    public function handle(Request $request, Closure $next)
    {
        $respuesta = $next($request);

        $respuesta->headers->set('X-Content-Type-Options', 'nosniff');
        $respuesta->headers->set('X-Frame-Options', 'DENY');
        $respuesta->headers->set('Referrer-Policy', 'strict-origin-when-cross-origin');

        // Mientras se programa, el código llega de otro puerto (Vite, 5173) y esto lo bloquearía
        if (! Vite::isRunningHot()) {
            $respuesta->headers->set('Content-Security-Policy', implode('; ', self::PERMITIDO));
        }

        return $respuesta;
    }
}
