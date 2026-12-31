<?php

namespace App\Services;

use App\Models\Logro;
use App\Models\PartidaLatas;
use App\Models\User;
use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;

/**
 * El juego de las latas: récords, ranking de la semana y cuándo sale la lata divina.
 */
class Minijuego
{
    // Días que tienen que pasar para que la lata divina pueda volver a salir
    private const DIAS_DE_ESPERA = 7;

    // A partir de ahí, sale en una de cada tantas partidas
    private const UNA_DE_CADA = 5;

    // Entre qué segundos sale
    private const SEGUNDOS = [10, 45];

    /**
     * Todo lo que enseña la pantalla antes y después de jugar.
     */
    public function resumen(User $usuario, string $fecha): array
    {
        return [
            // { "60": 3450, "120": 7200 }. Sin (object), un array vacío llegaría como []
            'records' => (object) $usuario->partidas()
                ->where('puntos', '>', 0)
                ->groupBy('duracion')
                ->selectRaw('duracion, MAX(puntos) AS record')
                ->toBase()
                ->pluck('record', 'duracion')
                ->all(),
            'divina' => [
                'tuya' => $this->tieneLaDivina($usuario),
                // null = puede salir ya
                'vuelve' => $this->vuelve($usuario, $fecha),
            ],
            'puestos' => $this->ranking($usuario, $fecha),
        ];
    }

    /**
     * En qué segundo saldrá la lata divina en una partida nueva, o null si no le toca.
     */
    public function sorteo(User $usuario, string $fecha): ?int
    {
        if ($this->tieneLaDivina($usuario) || $this->vuelve($usuario, $fecha)) {
            return null;
        }

        return random_int(1, self::UNA_DE_CADA) === 1 ? random_int(...self::SEGUNDOS) : null;
    }

    public function premiarDivina(User $usuario, string $fecha): void
    {
        Logro::insertOrIgnore(['usuario_id' => $usuario->id, 'logro' => Tarjetas::LATA_DIVINA, 'fecha' => $fecha]);
    }

    private function tieneLaDivina(User $usuario): bool
    {
        return $usuario->logros()->where('logro', Tarjetas::LATA_DIVINA)->exists();
    }

    /**
     * El día a partir del que puede volver a salir, si todavía no ha llegado.
     */
    private function vuelve(User $usuario, string $fecha): ?string
    {
        // Las que están sin terminar no cuentan: aún no la ha visto
        $ultima = $usuario->partidas()->whereNotNull('divina_segundo')->whereNotNull('puntos')->max('fecha');

        if ($ultima === null) {
            return null;
        }

        $vuelve = CarbonImmutable::parse($ultima)->addDays(self::DIAS_DE_ESPERA)->toDateString();

        return $vuelve > $fecha ? $vuelve : null;
    }

    /**
     * Tú y tus amigos: la mejor partida de un minuto de cada uno, de lunes a domingo.
     */
    private function ranking(User $usuario, string $fecha): array
    {
        $dia = CarbonImmutable::parse($fecha);
        $semana = [
            $dia->startOfWeek(CarbonInterface::MONDAY)->toDateString(),
            $dia->endOfWeek(CarbonInterface::SUNDAY)->toDateString(),
        ];

        return User::whereIn('users.id', [$usuario->id, ...$usuario->idsAmigos()])
            ->join('partidas_latas', 'partidas_latas.usuario_id', '=', 'users.id')
            ->where('partidas_latas.duracion', PartidaLatas::DE_RANKING)
            ->whereBetween('partidas_latas.fecha', $semana)
            ->where('partidas_latas.puntos', '>', 0)
            ->groupBy('users.id')
            ->select('users.id', 'users.name AS nombre', 'users.tarjeta', 'users.color_acento AS color')
            ->selectRaw('MAX(partidas_latas.puntos) AS valor')
            ->orderByDesc('valor')
            ->orderBy('users.name')
            ->toBase()
            ->get()
            ->all();
    }
}
