<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Support\Carbon;

/**
 * Cuánto lleva alguien sin saltarse su rutina. De aquí salen la racha y los días para ganar tarjetas.
 *
 * Hay una semana de descanso (vacaciones, una lesión) cada 90 días. Se gasta sola con el primer
 * fallo y dura siete días: en ellos la cuenta se para, pero no vuelve a cero.
 */
class Constancia
{
    private const DIAS_DE_DESCANSO = 7;

    private const DIAS_ENTRE_DESCANSOS = 90;

    /**
     * Recorre los días hacia atrás, desde el anterior a la fecha, hasta dar con un fallo sin perdón.
     *
     * Falla quien no entrena un día de su rutina o pasa una semana entera sin entrenar.
     * Los días que en su rutina son de descanso ni suman entrenos ni cortan.
     */
    public function calcular(User $usuario, string $fecha): array
    {
        $entrenados = $usuario->entrenamientos()->where('fecha', '<', $fecha)->pluck('id', 'fecha');
        $diasRutina = $usuario->rutinas()->where('activa', true)->first()?->dias->pluck('dia_semana') ?? collect();

        // Lo que se sabe al llegar a cada entreno. Lo anterior al primero de todos no cuenta para nada
        $racha = 0;
        $dias = 0;
        $descanso = null;

        // Lo que se va viendo por el camino
        $parados = 0;
        $sinEntrenar = 0;
        $usados = [];
        $perdonadoDesde = null;

        for ($dia = Carbon::parse($fecha)->subDay(); ; $dia->subDay()) {
            if ($entrenados->has($dia->toDateString())) {
                $racha++;
                $dias = (int) $dia->diffInDays($fecha) - $parados;
                $descanso = $usados[0] ?? null;
                $sinEntrenar = 0;

                continue;
            }

            $sinEntrenar++;
            $leTocaba = $diasRutina->contains($dia->dayOfWeekIso);

            if (! $leTocaba && $sinEntrenar < self::DIAS_DE_DESCANSO) {
                continue;
            }

            // Si es otro fallo de la misma semana de descanso, ya está perdonado
            if ($perdonadoDesde === null || $dia->lt($perdonadoDesde)) {
                $anterior = end($usados);

                if ($anterior && $dia->diffInDays($anterior) < self::DIAS_ENTRE_DESCANSOS) {
                    break;
                }

                $usados[] = $dia->copy();
                $perdonadoDesde = $dia->copy()->subDays(self::DIAS_DE_DESCANSO - 1);
            }

            // Los días sin entrenar hasta este fallo no suman
            $parados += $sinEntrenar;
            $sinEntrenar = 0;
        }

        return [
            'racha' => $racha,
            'dias' => $dias,
            // Desde cuándo vuelve a tener semana de descanso. null = la tiene ya
            'descanso' => $this->proximoDescanso($descanso, $fecha),
        ];
    }

    private function proximoDescanso(?Carbon $ultimo, string $fecha): ?string
    {
        $proximo = $ultimo?->copy()->addDays(self::DIAS_ENTRE_DESCANSOS);

        return $proximo?->gt($fecha) ? $proximo->toDateString() : null;
    }
}
