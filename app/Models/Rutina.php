<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['nombre', 'activa'])]
class Rutina extends Model
{
    public $timestamps = false;

    public function dias(): HasMany
    {
        return $this->hasMany(DiaRutina::class)->orderBy('dia_semana');
    }
}
