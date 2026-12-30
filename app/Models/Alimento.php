<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

#[Hidden(['id_api', 'busqueda', 'consultas', 'pivot'])]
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

    /**
     * "Piña 0% Azúcar" -> "pina 0 azucar": solo letras sin tildes, números y espacios.
     */
    public static function normalizar(string $texto): string
    {
        return trim(preg_replace('/[^a-z0-9]+/', ' ', Str::lower(Str::ascii($texto))));
    }

    /**
     * Si es un código de barras, lo devuelve sin los espacios con los que viene impreso: "8 410500 001360".
     */
    public static function codigoDeBarras(string $texto): ?string
    {
        $codigo = str_replace(' ', '', $texto);

        return preg_match('/^\d{8,14}$/', $codigo) ? $codigo : null;
    }

    /**
     * Productos que tienen todas las palabras, aunque estén a medias, o ese código de barras.
     *
     * @param  string  $texto  ya normalizado
     */
    #[Scope]
    protected function productos(Builder $consulta, string $texto): void
    {
        $consulta->where('origen', 'open_food_facts');

        if ($codigo = self::codigoDeBarras($texto)) {
            $consulta->where('id_api', $codigo);

            return;
        }

        // "yogur dan" -> "yogur:* & dan:*". El :* es "que empiece por"
        $palabras = str_replace(' ', ':* & ', $texto).':*';

        $consulta
            ->whereFullText('busqueda', $palabras, ['mode' => 'raw', 'language' => 'simple'])
            // Primero los que empiezan como lo que ha escrito
            ->orderByRaw('busqueda LIKE ? DESC', ["$texto%"])
            // Después, los más consultados. Es una web francesa, así que los códigos de España, que
            // empiezan por 84, cuentan diez veces más: si no, salen antes productos en francés
            ->orderByRaw("consultas * CASE WHEN id_api LIKE '84%' THEN 10 ELSE 1 END DESC")
            ->orderBy('id');
    }
}
