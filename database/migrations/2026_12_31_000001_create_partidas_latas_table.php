<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('partidas_latas', function (Blueprint $table) {
            $table->id();
            $table->foreignId('usuario_id')->constrained('users')->cascadeOnDelete();
            // El día lo dice el móvil; la hora de inicio, el servidor, para comprobar que ha pasado el tiempo
            $table->date('fecha');
            $table->timestamp('inicio');
            $table->smallInteger('duracion');
            // null = sin terminar
            $table->integer('puntos')->nullable();
            // En qué segundo sale la lata divina. null = en esta partida no sale
            $table->smallInteger('divina_segundo')->nullable();

            $table->index(['usuario_id', 'fecha']);
        });

        DB::statement('ALTER TABLE partidas_latas ADD CONSTRAINT partida_duracion CHECK (duracion IN (60, 120))');
        DB::statement('ALTER TABLE partidas_latas ADD CONSTRAINT partida_puntos CHECK (puntos >= 0)');

        // Cada uno puede tener muchas partidas, pero solo una sin terminar
        DB::statement('CREATE UNIQUE INDEX partida_una_sola_abierta ON partidas_latas (usuario_id) WHERE puntos IS NULL');
    }

    public function down(): void
    {
        Schema::dropIfExists('partidas_latas');
    }
};
