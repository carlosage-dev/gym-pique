<?php

namespace App\Console\Commands;

use App\Services\Push;
use Illuminate\Console\Command;

class CrearClavePush extends Command
{
    protected $signature = 'push:clave';

    protected $description = 'Crea la clave para mandar avisos al móvil con la app cerrada';

    public function handle(): void
    {
        $this->line('PUSH_CLAVE='.Push::crearClave());
        $this->newLine();
        $this->comment('Es secreta: va en tu .env (local) o en las variables de entorno de Render (web), nunca en el repo.');
    }
}
