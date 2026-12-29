<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Ejercicio extends Model
{
    public $timestamps = false;

    // Relación N:M a través de la tabla ejercicio_grupo, con su columna "tipo"
    public function grupos(): BelongsToMany
    {
        return $this->belongsToMany(GrupoMuscular::class, 'ejercicio_grupo', 'ejercicio_id', 'grupo_id')
            ->withPivot('tipo');
    }
}
