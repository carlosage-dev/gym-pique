<?php

namespace App\Http\Controllers;

use App\Models\Ejercicio;
use App\Models\Serie;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;

class ProgresoController extends Controller
{
    // El hexágono mira la fuerza actual; la gráfica, medio año
    private const DIAS_HEXAGONO = 90;

    private const DIAS_GRAFICA = 180;

    // Las seis puntas, en el orden en que se dibujan, y los grupos musculares de cada una
    private const ZONAS = [
        'Pecho' => ['Pecho'],
        'Espalda' => ['Espalda alta', 'Espalda baja'],
        'Hombro' => ['Hombros'],
        'Bíceps' => ['Bíceps'],
        'Tríceps' => ['Tríceps'],
        'Pierna' => ['Cuádriceps', 'Glúteo', 'Femoral'],
    ];

    /*
     * RM estimado con la fórmula de Epley: carga × (1 + repeticiones / 30).
     *  - La carga es el peso apuntado más, en dominadas y fondos, el del cuerpo (el ?).
     *  - Con una repetición no hay nada que estimar: es la propia carga.
     *  - A partir de 12 repeticiones la fórmula falla mucho, así que no se cuentan más.
     *  - NULLIF convierte el 0 en NULL: sin carga no hay RM.
     */
    private const RM = <<<'SQL'
        NULLIF(MAX(
            (series.peso_kg + CASE WHEN ejercicios.peso_corporal THEN CAST(? AS numeric) ELSE 0 END)
            * CASE WHEN series.repeticiones = 1 THEN 1 ELSE 1 + LEAST(series.repeticiones, 12) / 30.0 END
        ), 0) AS rm
        SQL;

    public function mostrar(Request $request)
    {
        $usuario = $request->user();

        return response()->json([
            'peso' => $usuario->peso,
            'zonas' => $usuario->peso ? $this->zonas($usuario) : [],
            'ejercicios' => $this->masEntrenados($usuario),
        ]);
    }

    /**
     * Un punto por día entrenado, para la gráfica.
     */
    public function ejercicio(Request $request, Ejercicio $ejercicio)
    {
        $dias = $this->series($request->user(), self::DIAS_GRAFICA)
            ->where('series.ejercicio_id', $ejercicio->id)
            ->groupBy('entrenamientos.fecha')
            ->orderBy('entrenamientos.fecha')
            ->select('entrenamientos.fecha')
            ->selectRaw(self::RM, [$request->user()->peso])
            ->selectRaw('MAX(series.repeticiones) AS repeticiones')
            ->toBase()
            ->get();

        return response()->json($dias->map(fn ($dia) => [
            'fecha' => $dia->fecha,
            'rm' => $dia->rm === null ? null : round((float) $dia->rm, 1),
            'repeticiones' => $dia->repeticiones,
        ]));
    }

    /**
     * Cada zona se puntúa con su mejor ejercicio: 100 = nivel avanzado para tu peso.
     */
    private function zonas(User $usuario): array
    {
        $marcas = $this->series($usuario, self::DIAS_HEXAGONO)
            ->join('ejercicio_grupo', 'ejercicio_grupo.ejercicio_id', '=', 'ejercicios.id')
            ->join('grupos_musculares', 'grupos_musculares.id', '=', 'ejercicio_grupo.grupo_id')
            ->where('ejercicio_grupo.tipo', 'principal')
            ->whereNotNull('ejercicios.referencia')
            ->groupBy('ejercicios.id', 'ejercicios.referencia', 'grupos_musculares.nombre')
            ->select('ejercicios.id', 'ejercicios.referencia', 'grupos_musculares.nombre AS grupo')
            ->selectRaw(self::RM, [$usuario->peso])
            ->toBase()
            ->get()
            ->whereNotNull('rm')
            ->map(fn ($marca) => [
                'grupo' => $marca->grupo,
                'ejercicio_id' => $marca->id,
                'rm' => round((float) $marca->rm, 1),
                'porcentaje' => (int) round(100 * $marca->rm / ($usuario->peso * $marca->referencia)),
            ])
            ->sortByDesc('porcentaje');

        $zonas = [];

        foreach (self::ZONAS as $zona => $grupos) {
            $mejor = $marcas->whereIn('grupo', $grupos)->first();

            $zonas[] = [
                'zona' => $zona,
                'porcentaje' => $mejor['porcentaje'] ?? 0,
                'ejercicio_id' => $mejor['ejercicio_id'] ?? null,
                'rm' => $mejor['rm'] ?? null,
            ];
        }

        return $zonas;
    }

    /**
     * Los ejercicios que tienen gráfica, primero los que más días ha hecho.
     */
    private function masEntrenados(User $usuario): array
    {
        return $this->series($usuario, self::DIAS_GRAFICA)
            ->groupBy('series.ejercicio_id')
            ->orderByRaw('COUNT(DISTINCT series.entrenamiento_id) DESC, MAX(entrenamientos.fecha) DESC, series.ejercicio_id')
            ->toBase()
            ->pluck('series.ejercicio_id')
            ->all();
    }

    private function series(User $usuario, int $dias): Builder
    {
        return Serie::query()
            ->join('entrenamientos', 'entrenamientos.id', '=', 'series.entrenamiento_id')
            ->join('ejercicios', 'ejercicios.id', '=', 'series.ejercicio_id')
            ->where('entrenamientos.usuario_id', $usuario->id)
            ->where('entrenamientos.fecha', '>=', now()->subDays($dias)->toDateString());
    }
}
