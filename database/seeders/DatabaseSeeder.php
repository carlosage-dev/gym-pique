<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Se ejecuta en cada despliegue: aquí solo van datos que se puedan
     * cargar muchas veces sin duplicarse.
     */
    public function run(): void
    {
        $this->call([
            CatalogoSeeder::class,
            AlimentosSeeder::class,
        ]);
    }
}
