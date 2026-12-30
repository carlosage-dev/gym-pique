<?php

namespace App\Http\Controllers;

use App\Models\Alimento;
use App\Services\OpenFoodFacts;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\Client\HttpClientException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\RateLimiter;

class AlimentoController extends Controller
{
    private const BUSCAR = ['required', 'string', 'min:3', 'max:60'];

    private const MAXIMO = 20;

    // Open Food Facts admite 10 búsquedas por minuto entre todos los usuarios
    private const BUSQUEDAS_POR_MINUTO = 9;

    /**
     * Los alimentos comunes. Van todos de una vez y Vue busca entre ellos sin volver a preguntar.
     */
    public function index()
    {
        return response()->json(Alimento::where('origen', 'usda')->orderBy('id')->get());
    }

    /**
     * Productos de supermercado que están en nuestra base de datos. Sin límite de búsquedas.
     */
    public function productos(Request $request)
    {
        $texto = Alimento::normalizar($request->validate(['buscar' => self::BUSCAR])['buscar']);

        // Se piden de más, porque los repetidos se quitan
        return response()->json(
            $texto === '' ? [] : $this->sinRepetir(Alimento::productos($texto)->limit(self::MAXIMO * 3)->get()),
        );
    }

    /**
     * Pregunta a Open Food Facts por los que no tenemos, y los guarda.
     */
    public function openFoodFacts(Request $request, OpenFoodFacts $openFoodFacts)
    {
        $texto = Alimento::normalizar($request->validate(['buscar' => self::BUSCAR])['buscar']);

        if ($texto === '') {
            return response()->json([]);
        }

        $clave = "open-food-facts:$texto";

        // Si alguien ha buscado lo mismo en las últimas 24 horas, ya se sabe qué salió
        $codigos = Cache::get($clave);

        if ($codigos === null) {
            if (RateLimiter::tooManyAttempts('open-food-facts', self::BUSQUEDAS_POR_MINUTO)) {
                return $this->avisar('Hay mucha gente buscando productos nuevos. Prueba dentro de un minuto.', 429);
            }

            RateLimiter::increment('open-food-facts');

            try {
                $productos = $openFoodFacts->buscar($texto);
            } catch (HttpClientException $error) {
                // Se apunta en el log y la app sigue funcionando con lo que tiene
                report($error);

                return $this->avisar('Open Food Facts no responde ahora mismo. Prueba dentro de un rato.', 503);
            }

            $openFoodFacts->guardar($productos);

            $codigos = array_column($productos, 'id_api');
            Cache::put($clave, $codigos, now()->addDay());
        }

        // El orden en que los dio Open Food Facts es el de $codigos, no el de la base de datos
        $posicion = array_flip($codigos);

        return response()->json($this->sinRepetir(
            Alimento::where('origen', 'open_food_facts')
                ->whereIn('id_api', $codigos)
                ->get()
                ->sortBy(fn (Alimento $alimento) => $posicion[$alimento->id_api]),
        ));
    }

    /**
     * El mismo producto puede estar varias veces, en envases distintos. Si coinciden el nombre,
     * la marca y las kcal con sus macros, da igual cuál se elija: se deja el primero.
     */
    private function sinRepetir(Collection $alimentos): Collection
    {
        return $alimentos
            ->unique(fn (Alimento $alimento) => implode('|', [
                $alimento->busqueda, $alimento->kcal, $alimento->proteinas, $alimento->hidratos, $alimento->grasas,
            ]))
            ->take(self::MAXIMO)
            ->values();
    }

    private function avisar(string $mensaje, int $estado)
    {
        return response()->json(['message' => $mensaje, 'errors' => ['buscar' => [$mensaje]]], $estado);
    }
}
