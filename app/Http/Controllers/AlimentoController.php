<?php

namespace App\Http\Controllers;

use App\Models\Alimento;
use App\Services\OpenFoodFacts;
use Illuminate\Http\Client\HttpClientException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;

class AlimentoController extends Controller
{
    // Open Food Facts admite 10 búsquedas por minuto entre todos los usuarios: se deja margen
    private const BUSQUEDAS_POR_MINUTO = 8;

    /**
     * Los alimentos comunes. Van todos de una vez y Vue busca entre ellos sin volver a preguntar.
     */
    public function index()
    {
        return response()->json(Alimento::where('origen', 'usda')->orderBy('id')->get());
    }

    /**
     * Productos de supermercado. Se guardan en nuestra tabla para poder ponerlos en una comida.
     */
    public function productos(Request $request, OpenFoodFacts $openFoodFacts)
    {
        $datos = $request->validate(['buscar' => ['required', 'string', 'min:3', 'max:60']]);

        $texto = Str::lower(Str::squish($datos['buscar']));
        $clave = 'productos:'.md5($texto);

        // Si alguien ha buscado lo mismo en las últimas 24 horas, ya se sabe qué salió
        $codigos = Cache::get($clave);

        if ($codigos === null) {
            abort_if(RateLimiter::tooManyAttempts('open-food-facts', self::BUSQUEDAS_POR_MINUTO), 429);
            RateLimiter::increment('open-food-facts');

            try {
                $productos = $openFoodFacts->buscar($texto);
            } catch (HttpClientException $error) {
                // Se apunta en el log y la app sigue funcionando con los alimentos comunes
                report($error);

                return response()->json([
                    'message' => 'Open Food Facts no responde.',
                    'errors' => ['buscar' => ['Open Food Facts no responde ahora mismo. Prueba dentro de un rato.']],
                ], 503);
            }

            Alimento::upsert($productos, ['origen', 'id_api'], ['nombre', 'marca', ...Alimento::VALORES]);

            $codigos = array_column($productos, 'id_api');
            Cache::put($clave, $codigos, now()->addDay());
        }

        // El orden en que los dio Open Food Facts es el de $codigos, no el de la base de datos
        $posicion = array_flip($codigos);

        return response()->json(
            Alimento::where('origen', 'open_food_facts')
                ->whereIn('id_api', $codigos)
                ->get()
                ->sortBy(fn (Alimento $alimento) => $posicion[$alimento->id_api])
                ->values(),
        );
    }
}
