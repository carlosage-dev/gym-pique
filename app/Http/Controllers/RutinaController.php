<?php

namespace App\Http\Controllers;

use App\Models\DiaRutina;
use App\Models\Ejercicio;
use App\Models\Rutina;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class RutinaController extends Controller
{
    public function mostrar(Request $request)
    {
        return response()->json($this->datos($this->rutinaActiva($request->user())));
    }

    /**
     * Guarda un día entero: lo que llega sustituye a lo que había.
     */
    public function guardarDia(Request $request, int $dia)
    {
        $datos = $request->validate([
            'nombre' => ['nullable', 'string', 'max:40'],
            'descanso_ejercicios' => ['integer', 'between:0,600'],
            'ejercicios' => ['present', 'array', 'max:20'],
            'ejercicios.*.ejercicio_id' => ['required', 'integer', 'distinct', 'exists:ejercicios,id'],
            'ejercicios.*.series_objetivo' => ['required', 'integer', 'between:1,10'],
            'ejercicios.*.repeticiones_objetivo' => ['required', 'integer', 'between:1,300'],
            'ejercicios.*.peso_objetivo' => ['nullable', 'numeric', 'decimal:0,2', 'between:0,999'],
            'ejercicios.*.descanso_objetivo' => ['required', 'integer', 'between:0,600'],
        ]);

        $rutina = $this->rutinaActiva($request->user());

        DB::transaction(function () use ($rutina, $dia, $datos) {
            // Un día sin ejercicios es un día de descanso: no se guarda
            if ($datos['ejercicios'] === []) {
                $rutina->dias()->where('dia_semana', $dia)->delete();

                return;
            }

            $diaRutina = $rutina->dias()->updateOrCreate(
                ['dia_semana' => $dia],
                [
                    'nombre' => $datos['nombre'] ?? null,
                    'descanso_ejercicios' => $datos['descanso_ejercicios'] ?? 120,
                ],
            );

            // [id del ejercicio => columnas de dia_ejercicio]
            $filas = [];

            foreach ($datos['ejercicios'] as $posicion => $ejercicio) {
                $filas[$ejercicio['ejercicio_id']] = [
                    'orden' => $posicion + 1,
                    'series_objetivo' => $ejercicio['series_objetivo'],
                    'repeticiones_objetivo' => $ejercicio['repeticiones_objetivo'],
                    'peso_objetivo' => $ejercicio['peso_objetivo'] ?? null,
                    'descanso_objetivo' => $ejercicio['descanso_objetivo'],
                ];
            }

            // Añade los nuevos, actualiza los que siguen y quita los que ya no están
            $diaRutina->ejercicios()->sync($filas);
        });

        return response()->json($this->datos($rutina));
    }

    /**
     * De momento hay una rutina por usuario. Se crea la primera vez que hace falta.
     */
    private function rutinaActiva(User $usuario): Rutina
    {
        return $usuario->rutinas()->firstOrCreate(['activa' => true], ['nombre' => 'Mi rutina']);
    }

    private function datos(Rutina $rutina): array
    {
        $rutina->load('dias.ejercicios');

        return [
            'nombre' => $rutina->nombre,
            'dias' => $rutina->dias->map(fn (DiaRutina $dia) => [
                'dia_semana' => $dia->dia_semana,
                'nombre' => $dia->nombre,
                'descanso_ejercicios' => $dia->descanso_ejercicios,
                'ejercicios' => $dia->ejercicios->map(fn (Ejercicio $ejercicio) => [
                    'ejercicio_id' => $ejercicio->id,
                    'series_objetivo' => $ejercicio->pivot->series_objetivo,
                    'repeticiones_objetivo' => $ejercicio->pivot->repeticiones_objetivo,
                    // PostgreSQL devuelve los decimales como texto: "70.00"
                    'peso_objetivo' => $ejercicio->pivot->peso_objetivo === null
                        ? null
                        : (float) $ejercicio->pivot->peso_objetivo,
                    'descanso_objetivo' => $ejercicio->pivot->descanso_objetivo,
                ]),
            ]),
        ];
    }
}
