<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('series', function (Blueprint $table) {
            $table->id();
            $table->foreignId('entrenamiento_id')->constrained('entrenamientos')->cascadeOnDelete();
            $table->foreignId('ejercicio_id')->constrained('ejercicios');
            // Orden dentro del entreno
            $table->unsignedSmallInteger('numero');
            $table->decimal('peso_kg', 5, 2);
            $table->unsignedSmallInteger('repeticiones');

            $table->unique(['entrenamiento_id', 'numero']);
            // PostgreSQL no crea índices para las claves foráneas, y se busca mucho por ejercicio
            $table->index('ejercicio_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('series');
    }
};
