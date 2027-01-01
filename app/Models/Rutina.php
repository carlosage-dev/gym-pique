<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['nombre', 'activa', 'cambios'])]
class Rutina extends Model
{
    public $timestamps = false;

    protected function casts(): array
    {
        return ['cambios' => 'array'];
    }

    public function dias(): HasMany
    {
        return $this->hasMany(DiaRutina::class)->orderBy('dia_semana');
    }

    /**
     * La rutina tal como la usa Vue.
     */
    public function resumen(): array
    {
        // loadMissing no repite la consulta de lo que ya esté cargado
        $this->loadMissing('dias.ejercicios');

        return [
            'nombre' => $this->nombre,
            'dias' => $this->dias->map(fn (DiaRutina $dia) => [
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
