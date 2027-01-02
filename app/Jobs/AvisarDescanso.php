<?php

namespace App\Jobs;

use App\Services\Push;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Cache;

/**
 * Un trabajo para más tarde: avisar a un móvil de que ha acabado el descanso. Se guarda en la
 * tabla jobs con la hora a la que toca, y lo hace "php artisan queue:work", que mira cada segundo.
 */
class AvisarDescanso implements ShouldQueue
{
    use Queueable;

    public function __construct(private string $endpoint, private string $codigo) {}

    /**
     * Dónde se apunta cuál es el último aviso que ha pedido ese móvil.
     */
    public static function apunte(string $endpoint): string
    {
        return 'aviso:'.hash('sha256', $endpoint);
    }

    public function handle(Push $push): void
    {
        $apunte = self::apunte($this->endpoint);

        // Un trabajo no se puede quitar de la cola. Si ha vuelto a la app o ha empezado
        // otro descanso, el código ya no es el mismo y este no hace nada
        if (Cache::get($apunte) !== $this->codigo) {
            return;
        }

        Cache::forget($apunte);
        $push->enviar($this->endpoint);
    }
}
