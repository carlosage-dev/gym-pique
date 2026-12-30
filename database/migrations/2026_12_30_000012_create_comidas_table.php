<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Solo están las del día: ComidaController borra las antiguas
        Schema::create('comidas', function (Blueprint $table) {
            $table->id();
            $table->foreignId('usuario_id')->constrained('users')->cascadeOnDelete();
            // Sin nombre se llama "Comida 1", "Comida 2"...
            $table->string('nombre', 40)->nullable();
            $table->date('fecha');

            $table->index(['usuario_id', 'fecha']);
        });

        Schema::create('comida_alimento', function (Blueprint $table) {
            $table->foreignId('comida_id')->constrained('comidas')->cascadeOnDelete();
            $table->foreignId('alimento_id')->constrained('alimentos');
            $table->smallInteger('orden');
            $table->smallInteger('gramos');

            $table->primary(['comida_id', 'alimento_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('comida_alimento');
        Schema::dropIfExists('comidas');
    }
};
