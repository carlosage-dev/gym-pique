<?php

namespace Database\Seeders;

use App\Models\Ejercicio;
use App\Models\GrupoMuscular;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class CatalogoSeeder extends Seeder
{
    private const GRUPOS = [
        'Pecho' => 'superior',
        'Espalda alta' => 'superior',
        'Espalda baja' => 'superior',
        'Tríceps' => 'superior',
        'Bíceps' => 'superior',
        'Antebrazo' => 'superior',
        'Hombros' => 'superior',
        'Abdomen' => 'superior',
        'Cuádriceps' => 'inferior',
        'Glúteo' => 'inferior',
        'Femoral' => 'inferior',
        'Gemelos' => 'inferior',
    ];

    public function run(): void
    {
        $catalogo = require database_path('catalogo/ejercicios.php');

        // O se carga todo o no se carga nada
        DB::transaction(function () use ($catalogo) {
            $this->cargarGrupos();
            $this->cargarEjercicios($catalogo);
            $this->cargarRelaciones($catalogo);
        });
    }

    private function cargarGrupos(): void
    {
        $filas = [];

        foreach (self::GRUPOS as $nombre => $zona) {
            $filas[] = ['nombre' => $nombre, 'zona' => $zona];
        }

        // upsert: si el nombre ya existe, actualiza la fila; si no, la inserta
        GrupoMuscular::upsert($filas, ['nombre'], ['zona']);
    }

    private function cargarEjercicios(array $catalogo): void
    {
        $filas = [];

        foreach ($catalogo as $ejercicios) {
            foreach ($ejercicios as $nombre => $datos) {
                $filas[] = [
                    'nombre' => $nombre,
                    'material' => $datos['material'],
                    'tecnica' => implode("\n", $datos['tecnica']),
                    'video' => $datos['video'] ?? null,
                    'referencia' => $datos['referencia'] ?? null,
                    'peso_corporal' => $datos['peso_corporal'] ?? false,
                ];
            }
        }

        Ejercicio::upsert($filas, ['nombre'], ['material', 'tecnica', 'video', 'referencia', 'peso_corporal']);
    }

    private function cargarRelaciones(array $catalogo): void
    {
        // ['Pecho' => 1, 'Espalda alta' => 2, ...]
        $idGrupo = GrupoMuscular::pluck('id', 'nombre');
        $idEjercicio = Ejercicio::pluck('id', 'nombre');

        $filas = [];

        foreach ($catalogo as $principal => $ejercicios) {
            foreach ($ejercicios as $nombre => $datos) {
                $filas[] = [
                    'ejercicio_id' => $idEjercicio[$nombre],
                    'grupo_id' => $idGrupo[$principal],
                    'tipo' => 'principal',
                ];

                foreach ($datos['secundarios'] as $secundario) {
                    $filas[] = [
                        'ejercicio_id' => $idEjercicio[$nombre],
                        'grupo_id' => $idGrupo[$secundario],
                        'tipo' => 'secundario',
                    ];
                }
            }
        }

        // Se rehacen las relaciones de los ejercicios del catálogo
        DB::table('ejercicio_grupo')->whereIn('ejercicio_id', array_column($filas, 'ejercicio_id'))->delete();
        DB::table('ejercicio_grupo')->insert($filas);
    }
}
