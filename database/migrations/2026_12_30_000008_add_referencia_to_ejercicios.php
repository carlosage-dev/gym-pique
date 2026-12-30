<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('ejercicios', function (Blueprint $table) {
            // RM de nivel avanzado, en veces el peso corporal (1.55 = 1,55 veces lo que pesas).
            // Vacío = el ejercicio no cuenta para el hexágono de fuerza
            $table->decimal('referencia', 4, 2)->nullable();
            // En dominadas y fondos también se levanta el propio cuerpo
            $table->boolean('peso_corporal')->default(false);
        });
    }

    public function down(): void
    {
        Schema::table('ejercicios', function (Blueprint $table) {
            $table->dropColumn(['referencia', 'peso_corporal']);
        });
    }
};
