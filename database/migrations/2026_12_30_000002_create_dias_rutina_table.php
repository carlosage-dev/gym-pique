<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('dias_rutina', function (Blueprint $table) {
            $table->id();
            $table->foreignId('rutina_id')->constrained('rutinas')->cascadeOnDelete();
            // 1 = lunes ... 7 = domingo
            $table->unsignedTinyInteger('dia_semana');
            $table->string('nombre', 40)->nullable();

            $table->unique(['rutina_id', 'dia_semana']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('dias_rutina');
    }
};
