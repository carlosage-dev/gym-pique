<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('dia_ejercicio', function (Blueprint $table) {
            $table->foreignId('dia_rutina_id')->constrained('dias_rutina')->cascadeOnDelete();
            $table->foreignId('ejercicio_id')->constrained('ejercicios');
            $table->unsignedTinyInteger('orden');
            $table->unsignedTinyInteger('series_objetivo');
            $table->unsignedSmallInteger('repeticiones_objetivo');
            // En segundos
            $table->unsignedSmallInteger('descanso_objetivo');

            $table->primary(['dia_rutina_id', 'ejercicio_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('dia_ejercicio');
    }
};
