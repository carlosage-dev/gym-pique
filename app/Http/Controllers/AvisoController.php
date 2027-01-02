<?php

namespace App\Http\Controllers;

use App\Jobs\AvisarDescanso;
use App\Services\Push;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Str;

/**
 * El aviso del descanso cuando el usuario está en otra app. Lo lleva el servidor
 * porque el móvil para la app y no puede contar el tiempo él solo.
 */
class AvisoController extends Controller
{
    // Un cuarto de hora: Render apaga el servidor gratis si nadie lo usa en ese tiempo
    private const MAXIMO = 15 * 60;

    /**
     * Programa un aviso. Si ese móvil ya tenía otro, lo sustituye.
     */
    public function programar(Request $request)
    {
        $datos = $request->validate([
            'endpoint' => $this->endpoint(),
            // Lo que falta, y no la hora: así da igual si el reloj del móvil va mal
            'segundos' => ['required', 'integer', 'between:1,'.self::MAXIMO],
        ]);

        $codigo = Str::random(16);

        // Con un minuto de margen: si el trabajo se retrasa más, ya no encuentra el código y no avisa a deshora
        Cache::put(AvisarDescanso::apunte($datos['endpoint']), $codigo, $datos['segundos'] + 60);

        AvisarDescanso::dispatch($datos['endpoint'], $codigo)
            ->onConnection('database')
            ->delay($datos['segundos']);

        return response()->noContent();
    }

    public function cancelar(Request $request)
    {
        $datos = $request->validate(['endpoint' => $this->endpoint()]);

        Cache::forget(AvisarDescanso::apunte($datos['endpoint']));

        return response()->noContent();
    }

    private function endpoint(): array
    {
        return ['required', 'string', 'url:https', 'max:1000', function (string $campo, string $valor, callable $falla) {
            if (! Push::esDeUnNavegador($valor)) {
                $falla('Ese navegador no puede recibir avisos.');
            }
        }];
    }
}
