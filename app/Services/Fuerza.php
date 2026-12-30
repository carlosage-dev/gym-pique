<?php

namespace App\Services;

use App\Models\Ejercicio;
use App\Models\Serie;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;

/**
 * Los cálculos de fuerza. Están aquí, y no en un controlador, porque los usan
 * tanto tu progreso como la comparación con los amigos. Su origen: docs/fuentes.md
 */
class Fuerza
{
    // El hexágono y los rankings miran la fuerza actual, no la de hace un año
    public const DIAS = 90;

    // Las seis puntas, en el orden en que se dibujan, y los grupos musculares de cada una
    private const ZONAS = [
        'Pecho' => ['Pecho'],
        'Espalda' => ['Espalda alta', 'Espalda baja'],
        'Hombro' => ['Hombros'],
        'Bíceps' => ['Bíceps'],
        'Tríceps' => ['Tríceps'],
        'Pierna' => ['Cuádriceps', 'Glúteo', 'Femoral'],
    ];

    /*
     * RM estimado con la fórmula de Epley: carga × (1 + repeticiones / 30).
     *  - La carga es el peso apuntado más, en dominadas y fondos, el del cuerpo.
     *  - Con una repetición no hay nada que estimar: es la propia carga.
     *  - A partir de 12 repeticiones la fórmula falla mucho, así que no se cuentan más.
     *  - NULLIF convierte el 0 en NULL: sin carga no hay RM.
     */
    public const RM = <<<'SQL'
        NULLIF(MAX(
            (series.peso_kg + CASE WHEN ejercicios.peso_corporal THEN users.peso ELSE 0 END)
            * CASE WHEN series.repeticiones = 1 THEN 1 ELSE 1 + LEAST(series.repeticiones, 12) / 30.0 END
        ), 0) AS rm
        SQL;

    /**
     * Las series de esos usuarios, unidas a todo lo que hace falta para calcular.
     */
    public function series(array $usuarios, int $dias): Builder
    {
        return Serie::query()
            ->join('entrenamientos', 'entrenamientos.id', '=', 'series.entrenamiento_id')
            ->join('ejercicios', 'ejercicios.id', '=', 'series.ejercicio_id')
            ->join('users', 'users.id', '=', 'entrenamientos.usuario_id')
            ->whereIn('users.id', $usuarios)
            ->where('entrenamientos.fecha', '>=', now()->subDays($dias)->toDateString());
    }

    /**
     * Cada zona se puntúa con su mejor ejercicio: 100 = nivel avanzado para su peso.
     */
    public function zonas(User $usuario): array
    {
        if (! $usuario->peso) {
            return [];
        }

        $marcas = $this->series([$usuario->id], self::DIAS)
            ->join('ejercicio_grupo', 'ejercicio_grupo.ejercicio_id', '=', 'ejercicios.id')
            ->join('grupos_musculares', 'grupos_musculares.id', '=', 'ejercicio_grupo.grupo_id')
            ->where('ejercicio_grupo.tipo', 'principal')
            ->whereNotNull('ejercicios.referencia')
            ->groupBy('ejercicios.id', 'ejercicios.referencia', 'grupos_musculares.nombre')
            ->select('ejercicios.id', 'ejercicios.referencia', 'grupos_musculares.nombre AS grupo')
            ->selectRaw(self::RM)
            ->toBase()
            ->get()
            ->whereNotNull('rm')
            ->map(fn ($marca) => [
                'grupo' => $marca->grupo,
                'ejercicio_id' => $marca->id,
                'rm' => round((float) $marca->rm, 1),
                'porcentaje' => (int) round(100 * $marca->rm / ($usuario->peso * $marca->referencia)),
            ])
            ->sortByDesc('porcentaje');

        $zonas = [];

        foreach (self::ZONAS as $zona => $grupos) {
            $mejor = $marcas->whereIn('grupo', $grupos)->first();

            $zonas[] = [
                'zona' => $zona,
                'porcentaje' => $mejor['porcentaje'] ?? 0,
                'ejercicio_id' => $mejor['ejercicio_id'] ?? null,
                'rm' => $mejor['rm'] ?? null,
            ];
        }

        return $zonas;
    }

    /**
     * La mejor marca de cada usuario en un ejercicio, de mayor a menor.
     *
     * Se mide en kilos de RM. En dominadas y fondos, en veces el peso de cada uno: en kilos
     * ganaría casi siempre quien más pesa. Si nadie pone peso, en repeticiones.
     */
    public function ranking(Ejercicio $ejercicio, array $usuarios): array
    {
        $marcas = $this->series($usuarios, self::DIAS)
            ->where('ejercicios.id', $ejercicio->id)
            // Con la clave primaria basta: PostgreSQL sabe que el resto de columnas de users dependen de ella
            ->groupBy('users.id')
            ->select('users.id', 'users.name', 'users.peso', 'users.tarjeta', 'users.color_acento')
            ->selectRaw(self::RM)
            ->selectRaw('MAX(series.repeticiones) AS repeticiones')
            ->toBase()
            ->get();

        $unidad = $this->unidad($ejercicio, $marcas);

        $puestos = $marcas
            ->map(fn ($marca) => [
                'id' => $marca->id,
                'nombre' => $marca->name,
                'tarjeta' => $marca->tarjeta,
                'color' => $marca->color_acento,
                'valor' => match ($unidad) {
                    'veces' => $marca->rm === null ? null : round($marca->rm / $marca->peso, 2),
                    'kg' => round((float) $marca->rm, 1),
                    'repes' => $marca->repeticiones,
                },
            ])
            // Sin su peso en el perfil no se pueden comparar las dominadas
            ->whereNotNull('valor')
            ->sortByDesc('valor')
            ->values()
            ->all();

        return ['unidad' => $unidad, 'puestos' => $puestos];
    }

    private function unidad(Ejercicio $ejercicio, Collection $marcas): string
    {
        if ($ejercicio->peso_corporal) {
            return 'veces';
        }

        return $marcas->whereNotNull('rm')->isEmpty() ? 'repes' : 'kg';
    }
}
