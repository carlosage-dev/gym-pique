<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ejercicio_grupo', function (Blueprint $table) {
            $table->foreignId('ejercicio_id')->constrained('ejercicios')->cascadeOnDelete();
            $table->foreignId('grupo_id')->constrained('grupos_musculares');
            $table->enum('tipo', ['principal', 'secundario']);

            $table->primary(['ejercicio_id', 'grupo_id']);
        });

        // Un ejercicio solo puede tener un grupo principal: el índice único
        // se aplica únicamente a las filas que cumplen el WHERE
        DB::statement("CREATE UNIQUE INDEX ejercicio_un_solo_principal ON ejercicio_grupo (ejercicio_id) WHERE tipo = 'principal'");
    }

    public function down(): void
    {
        Schema::dropIfExists('ejercicio_grupo');
    }
};
