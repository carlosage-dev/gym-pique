<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Model;

#[Hidden(['id_api', 'pivot'])]
class Alimento extends Model
{
    // Lo que se cuenta de cada alimento, por cada 100 g.
    // El orden es el mismo que en database/catalogo/alimentos.php
    public const VALORES = [
        'kcal', 'proteinas', 'hidratos', 'grasas', 'saturadas', 'azucares', 'fibra', 'sal',
        'potasio', 'calcio', 'hierro', 'magnesio', 'zinc', 'vitamina_c', 'vitamina_d', 'vitamina_b12',
    ];

    public $timestamps = false;

    protected function casts(): array
    {
        // ['kcal' => 'float', 'proteinas' => 'float', ...]
        return array_fill_keys(self::VALORES, 'float');
    }
}
