<?php

namespace Database\Seeders;

use App\Models\Alimento;
use Illuminate\Database\Seeder;

class AlimentosSeeder extends Seeder
{
    public function run(): void
    {
        $filas = [];

        foreach (require database_path('catalogo/alimentos.php') as [$nombre, $preparacion, $estado, $numero, $valores]) {
            $filas[] = [
                'origen' => 'usda',
                'id_api' => $numero,
                'nombre' => $nombre,
                'preparacion' => $preparacion ?: null,
                'estado' => $estado,
                // array_combine junta los nombres con los números: ['kcal' => 143, 'proteinas' => 12.6, ...]
                ...array_combine(Alimento::VALORES, $valores),
            ];
        }

        // Si el alimento ya está, se actualiza: su id no cambia y las comidas que lo usan siguen bien
        Alimento::upsert($filas, ['origen', 'id_api'], ['nombre', 'preparacion', 'estado', ...Alimento::VALORES]);
    }
}
