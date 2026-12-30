<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

#[Fillable(['nombre', 'fecha'])]
class Comida extends Model
{
    public $timestamps = false;

    public function alimentos(): BelongsToMany
    {
        return $this->belongsToMany(Alimento::class, 'comida_alimento')
            ->withPivot('gramos')
            ->orderByPivot('orden');
    }
}
