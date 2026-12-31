<?php

namespace App\Services;

use App\Models\Logro;
use App\Models\User;

/**
 * Las tarjetas con las que cada uno sale en el ranking y qué hay que hacer para ganarlas.
 * Aquí están solo las reglas: los dibujos, en resources/js/tarjetas.
 */
class Tarjetas
{
    // Días seguidos sin saltarte ninguno de tu rutina (los cuenta Constancia)
    public const LOGROS = [
        '2_semanas' => 14,
        '4_semanas' => 28,
        '3_meses' => 90,
        '6_meses' => 180,
        '1_ano' => 365,
    ];

    // Este no se gana con días, sino cazando la lata divina en el minijuego (lo da Minijuego)
    public const LATA_DIVINA = 'lata_divina';

    // El logro que pide cada una. null = gratis
    public const TARJETAS = [
        'lata' => null,
        'salpicon' => null,
        'barra_doblada' => null,
        'discos' => null,
        'suelo_roto' => null,
        'atardecer' => null,
        'mesa_mezclas' => null,
        'rotulo' => null,
        'molecula' => null,
        'polvo' => null,
        'shaker' => null,
        'cueva' => null,
        'ventiladores' => null,
        'mira' => null,
        'burbujas' => '2_semanas',
        'meteoro' => '2_semanas',
        'casino' => '2_semanas',
        'aura' => '2_semanas',
        'volcan' => '4_semanas',
        'runas' => '4_semanas',
        'tajo' => '4_semanas',
        'ninja' => '4_semanas',
        'militar' => '3_meses',
        'rey' => '6_meses',
        'dios' => '1_ano',
        'divina' => self::LATA_DIVINA,
    ];

    /**
     * Los logros que ya cumple y todavía no tiene guardados.
     */
    public function porGanar(User $usuario, string $fecha): array
    {
        $dias = $usuario->constancia($fecha)['dias'];
        $conseguidos = $usuario->logros()->pluck('logro')->all();

        return array_keys(array_filter(
            self::LOGROS,
            fn (int $necesarios, string $logro) => $dias >= $necesarios && ! in_array($logro, $conseguidos),
            ARRAY_FILTER_USE_BOTH,
        ));
    }

    /**
     * Guarda los que acaba de cumplir y devuelve solo esos.
     */
    public function premiar(User $usuario, string $fecha): array
    {
        $nuevos = $this->porGanar($usuario, $fecha);

        // Si llegan dos peticiones a la vez, la segunda no falla: ignora lo que ya está guardado
        Logro::insertOrIgnore(array_map(
            fn (string $logro) => ['usuario_id' => $usuario->id, 'logro' => $logro, 'fecha' => $fecha],
            $nuevos,
        ));

        return $nuevos;
    }

    public function puedeUsar(User $usuario, string $tarjeta): bool
    {
        $logro = self::TARJETAS[$tarjeta];

        return $logro === null || $usuario->logros()->where('logro', $logro)->exists();
    }
}
