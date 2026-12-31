<?php

namespace App\Http\Controllers;

use App\Models\Ejercicio;
use App\Models\Entrenamiento;
use App\Models\Serie;
use App\Models\User;
use App\Services\EntrenoDelDia;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class EntrenoController extends Controller
{
    // La fecha la manda el móvil, porque el servidor va con otra hora.
    // Se admite un día de diferencia por los husos horarios
    public const FECHA = ['required', 'date_format:Y-m-d', 'after_or_equal:yesterday', 'before_or_equal:tomorrow'];

    private const PESO = ['required', 'numeric', 'decimal:0,2', 'between:0,999'];

    private const REPETICIONES = ['required', 'integer', 'between:1,999'];

    public function mostrar(Request $request, EntrenoDelDia $entreno)
    {
        $fecha = $request->validate(['fecha' => self::FECHA])['fecha'];

        return response()->json($entreno->datos($request->user(), $fecha));
    }

    public function terminar(Request $request)
    {
        $fecha = $request->validate(['fecha' => self::FECHA])['fecha'];

        $request->user()->entrenamientos()->where('fecha', $fecha)->update(['terminado' => true]);

        return response()->noContent();
    }

    public function guardarSerie(Request $request)
    {
        $datos = $request->validate([
            'fecha' => self::FECHA,
            'ejercicio_id' => ['required', 'integer', 'exists:ejercicios,id'],
            'peso_kg' => self::PESO,
            'repeticiones' => self::REPETICIONES,
        ]);

        [$serie] = $this->crearSeries($request->user(), $datos['fecha'], $datos['ejercicio_id'], [$datos]);

        return response()->json($serie, 201);
    }

    /**
     * El círculo de "hecho": guarda de una vez todas las series que faltaban.
     */
    public function guardarVarias(Request $request)
    {
        $datos = $request->validate([
            'fecha' => self::FECHA,
            'ejercicio_id' => ['required', 'integer', 'exists:ejercicios,id'],
            'series' => ['required', 'array', 'max:20'],
            'series.*.peso_kg' => self::PESO,
            'series.*.repeticiones' => self::REPETICIONES,
        ]);

        $series = $this->crearSeries($request->user(), $datos['fecha'], $datos['ejercicio_id'], $datos['series']);

        return response()->json($series, 201);
    }

    public function borrarSerie(Request $request, int $id)
    {
        // Se busca solo entre las series del usuario: la de otro da un 404
        $serie = $request->user()->series()->findOrFail($id);

        DB::transaction(function () use ($serie) {
            $serie->delete();

            // Un entreno sin series no cuenta como entreno
            if ($serie->entrenamiento->series()->doesntExist()) {
                $serie->entrenamiento->delete();
            }
        });

        return response()->noContent();
    }

    /**
     * Deshace lo que guardó el círculo.
     */
    public function borrarVarias(Request $request)
    {
        $datos = $request->validate([
            'ids' => ['required', 'array', 'max:20'],
            'ids.*' => ['integer'],
        ]);

        DB::transaction(function () use ($request, $datos) {
            // Solo entre las del usuario: si llega el id de otro, no se toca
            $series = $request->user()->series()->with('entrenamiento')->findMany($datos['ids']);

            Serie::destroy($series->modelKeys());

            foreach ($series->pluck('entrenamiento')->unique('id') as $entreno) {
                // Le vuelve a faltar un ejercicio, así que ya no está terminado
                $entreno->series()->exists()
                    ? $entreno->update(['terminado' => false])
                    : $entreno->delete();
            }
        });

        return response()->noContent();
    }

    /**
     * Los últimos entrenos en los que se hizo ese ejercicio.
     */
    public function registro(Request $request, Ejercicio $ejercicio)
    {
        $entrenos = $request->user()->entrenamientos()
            ->whereHas('series', fn ($consulta) => $consulta->where('ejercicio_id', $ejercicio->id))
            ->with(['series' => fn ($consulta) => $consulta->where('ejercicio_id', $ejercicio->id)])
            ->orderByDesc('fecha')
            ->limit(5)
            ->get();

        return response()->json($entrenos);
    }

    /**
     * Guarda las series en el entreno de esa fecha: o se guardan todas o ninguna.
     */
    private function crearSeries(User $usuario, string $fecha, int $ejercicioId, array $series): array
    {
        return DB::transaction(function () use ($usuario, $fecha, $ejercicioId, $series) {
            // La primera serie del día crea el entreno
            $entreno = $usuario->entrenamientos()->firstOrCreate(['fecha' => $fecha], ['inicio' => now()]);

            // Bloquea el entreno hasta terminar, para que dos series
            // que llegan a la vez no cojan el mismo número
            Entrenamiento::whereKey($entreno->id)->lockForUpdate()->first();

            // Si ya lo había terminado y apunta otra serie, vuelve a estar en curso
            $entreno->update(['fin' => now(), 'terminado' => false]);

            $numero = $entreno->series()->max('numero');

            return array_map(function (array $serie) use ($entreno, $ejercicioId, &$numero) {
                return $entreno->series()->create([
                    'ejercicio_id' => $ejercicioId,
                    'numero' => ++$numero,
                    'peso_kg' => $serie['peso_kg'],
                    'repeticiones' => $serie['repeticiones'],
                ]);
            }, $series);
        });
    }
}
