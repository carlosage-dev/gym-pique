<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ejercicios', function (Blueprint $table) {
            $table->id();
            $table->string('nombre', 100)->unique();
            $table->enum('material', ['sin_maquina', 'mancuernas', 'barra', 'polea', 'guiada', 'discos']);
            // Un paso por línea
            $table->text('tecnica');
            $table->string('video')->nullable();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ejercicios');
    }
};
