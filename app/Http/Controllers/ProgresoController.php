<?php

namespace App\Http\Controllers;

use App\Models\Ejercicio;
use App\Models\User;
use App\Services\Fuerza;
use Illuminate\Http\Request;

class ProgresoController extends Controller
{
    private const DIAS_GRAFICA = 180;

    // Laravel crea el servicio y lo entrega aquí él solo (inyección de dependencias)
    public function __construct(private Fuerza $fuerza) {}

    public function mostrar(Request $request)
    {
        $usuario = $request->user();

        return response()->json([
            'peso' => $usuario->peso,
            'zonas' => $this->fuerza->zonas($usuario),
            'ejercicios' => $this->ejercicios($usuario),
        ]);
    }

    /**
     * Un punto por día entrenado, para la gráfica.
     */
    public function ejercicio(Request $request, Ejercicio $ejercicio)
    {
        $dias = $this->fuerza->series([$request->user()->id], self::DIAS_GRAFICA)
            ->where('ejercicios.id', $ejercicio->id)
            ->groupBy('entrenamientos.fecha')
            ->orderBy('entrenamientos.fecha')
            ->select('entrenamientos.fecha')
            ->selectRaw(Fuerza::RM)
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
     * Tú y tus amigos en un ejercicio.
     */
    public function ranking(Request $request, Ejercicio $ejercicio)
    {
        $usuario = $request->user();

        return response()->json($this->fuerza->ranking($ejercicio, [$usuario->id, ...$usuario->idsAmigos()]));
    }

    /**
     * Los que se pueden elegir: primero los tuyos, por días que los has hecho, y después los de tus amigos.
     */
    private function ejercicios(User $usuario): array
    {
        return $this->fuerza->series([$usuario->id, ...$usuario->idsAmigos()], self::DIAS_GRAFICA)
            ->groupBy('series.ejercicio_id')
            // FILTER cuenta solo las filas que cumplen la condición
            ->orderByRaw('COUNT(DISTINCT series.entrenamiento_id) FILTER (WHERE users.id = ?) DESC, series.ejercicio_id', [$usuario->id])
            ->toBase()
            ->pluck('series.ejercicio_id')
            ->all();
    }
}
