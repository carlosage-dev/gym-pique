<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class GrupoMuscular extends Model
{
    // Laravel buscaría "grupo_musculars", así que le decimos el nombre de la tabla
    protected $table = 'grupos_musculares';

    // La tabla no tiene created_at ni updated_at
    public $timestamps = false;
}
