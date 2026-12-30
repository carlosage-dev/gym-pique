<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

#[Fillable(['dia_semana', 'nombre', 'descanso_ejercicios'])]
class DiaRutina extends Model
{
    protected $table = 'dias_rutina';

    public $timestamps = false;

    public function ejercicios(): BelongsToMany
    {
        return $this->belongsToMany(Ejercicio::class, 'dia_ejercicio')
            ->withPivot('orden', 'series_objetivo', 'repeticiones_objetivo', 'peso_objetivo', 'descanso_objetivo')
            ->orderByPivot('orden');
    }
}
