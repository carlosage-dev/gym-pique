<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['fecha', 'inicio', 'duracion', 'puntos', 'divina_segundo'])]
class PartidaLatas extends Model
{
    // Las dos que se pueden jugar, en segundos. Al ranking solo va la primera
    public const DURACIONES = [self::DE_RANKING, 120];

    public const DE_RANKING = 60;

    // Más deprisa no acierta nadie: hay que buscar cada lata antes de tocarla
    private const LATAS_POR_SEGUNDO = 3;

    protected $table = 'partidas_latas';

    public $timestamps = false;

    protected function casts(): array
    {
        return ['inicio' => 'datetime'];
    }

    public function segundosJugados(): float
    {
        return $this->inicio->diffInSeconds(now());
    }

    public function divinaYaHaSalido(): bool
    {
        return $this->divina_segundo !== null && $this->segundosJugados() >= $this->divina_segundo;
    }

    /**
     * Lo máximo que se puede hacer: todas las latas seguidas y sin fallar ninguna.
     */
    public function puntosMaximos(): int
    {
        $latas = $this->duracion * self::LATAS_POR_SEGUNDO;

        // Las ocho primeras dan 10, 20, 30... 80 puntos, que suman 360. Con el combo al máximo, 90 cada una
        return 360 + ($latas - 8) * 90;
    }
}
