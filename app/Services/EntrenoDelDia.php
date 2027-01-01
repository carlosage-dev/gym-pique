<?php

namespace App\Services;

use App\Models\Entrenamiento;
use App\Models\Serie;
use App\Models\User;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

/**
 * El entreno que toca ahora. Lo usan /inicio, al abrir la app, y /entreno, al cambiar de día.
 */
class EntrenoDelDia
{
    // Si pasa este tiempo sin apuntar nada, el entreno de ayer ya no está en curso.
    // Vue tiene la misma cifra en entreno.js, para cuando no hay conexión
    private const HORAS_EN_CURSO = 3;

    /**
     * El entreno en curso y, de cada ejercicio, las series de la última vez que se hizo.
     */
    public function datos(User $usuario, string $fecha): array
    {
        $entreno = $this->actual($usuario, $fecha);

        // Puede ser la de ayer, si el entreno ha pasado de medianoche
        $fecha = $entreno?->fecha ?? $fecha;

        return [
            'fecha' => $fecha,
            'terminado' => $entreno?->terminado ?? false,
            // Con la hora de la última serie, el móvil sabe sin conexión si el entreno de ayer sigue en curso
            'fin' => $entreno?->fin,
            'racha' => $usuario->racha($fecha),
            'series' => $entreno?->series ?? [],
            'anteriores' => $this->anteriores($usuario, $fecha)->groupBy('ejercicio_id'),
        ];
    }

    /**
     * El de hoy. Si aún no hay, el de ayer cuando sigue en curso: quien empieza
     * a las 23:00 y pasa de medianoche tiene que poder acabarlo.
     */
    private function actual(User $usuario, string $hoy): ?Entrenamiento
    {
        $ayer = Carbon::parse($hoy)->subDay()->toDateString();

        return $usuario->entrenamientos->firstWhere('fecha', $hoy)
            ?? $usuario->entrenamientos->first(
                fn (Entrenamiento $entreno) => $entreno->fecha === $ayer
                    && ! $entreno->terminado
                    && $entreno->fin?->gt(now()->subHours(self::HORAS_EN_CURSO)),
            );
    }

    private function anteriores(User $usuario, string $fecha)
    {
        // Subconsulta: la última fecha en la que se hizo cada ejercicio
        $ultimas = Serie::query()
            ->join('entrenamientos', 'entrenamientos.id', '=', 'series.entrenamiento_id')
            ->where('entrenamientos.usuario_id', $usuario->id)
            ->where('entrenamientos.fecha', '<', $fecha)
            ->groupBy('series.ejercicio_id')
            ->select('series.ejercicio_id', DB::raw('MAX(entrenamientos.fecha) AS ultima_fecha'));

        // Las series de esos ejercicios en esas fechas
        return Serie::query()
            ->join('entrenamientos', 'entrenamientos.id', '=', 'series.entrenamiento_id')
            ->joinSub($ultimas, 'ultimas', function ($union) {
                $union->on('ultimas.ejercicio_id', '=', 'series.ejercicio_id')
                    ->on('ultimas.ultima_fecha', '=', 'entrenamientos.fecha');
            })
            ->where('entrenamientos.usuario_id', $usuario->id)
            ->orderBy('series.numero')
            ->select('series.*')
            ->get();
    }
}
