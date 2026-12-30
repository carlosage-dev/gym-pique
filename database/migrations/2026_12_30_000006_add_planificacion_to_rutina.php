<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('dias_rutina', function (Blueprint $table) {
            // Descanso al cambiar de ejercicio, en segundos
            $table->unsignedSmallInteger('descanso_ejercicios')->default(120);
        });

        Schema::table('dia_ejercicio', function (Blueprint $table) {
            // Vacío = sin planificar: se usa el de la última vez
            $table->decimal('peso_objetivo', 5, 2)->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('dias_rutina', function (Blueprint $table) {
            $table->dropColumn('descanso_ejercicios');
        });

        Schema::table('dia_ejercicio', function (Blueprint $table) {
            $table->dropColumn('peso_objetivo');
        });
    }
};
