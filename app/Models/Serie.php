<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['ejercicio_id', 'numero', 'peso_kg', 'repeticiones'])]
class Serie extends Model
{
    protected $table = 'series';

    public $timestamps = false;

    protected function casts(): array
    {
        return ['peso_kg' => 'float'];
    }

    public function entrenamiento(): BelongsTo
    {
        return $this->belongsTo(Entrenamiento::class);
    }
}
