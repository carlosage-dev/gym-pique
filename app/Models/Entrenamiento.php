<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['fecha', 'inicio', 'fin', 'terminado'])]
class Entrenamiento extends Model
{
    public $timestamps = false;

    protected function casts(): array
    {
        return [
            'inicio' => 'datetime',
            'fin' => 'datetime',
            'terminado' => 'boolean',
        ];
    }

    public function series(): HasMany
    {
        return $this->hasMany(Serie::class)->orderBy('numero');
    }
}
