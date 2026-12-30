<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('amistades', function (Blueprint $table) {
            // usuario_id la pide y amigo_id la recibe
            $table->foreignId('usuario_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('amigo_id')->constrained('users')->cascadeOnDelete();
            $table->enum('estado', ['pendiente', 'aceptada'])->default('pendiente');
            $table->date('fecha')->useCurrent();

            $table->primary(['usuario_id', 'amigo_id']);
            $table->index('amigo_id');
        });

        // Nadie es amigo de sí mismo
        DB::statement('ALTER TABLE amistades ADD CONSTRAINT amistad_con_otro CHECK (usuario_id <> amigo_id)');

        // Si Ana y Luis ya tienen una fila, no puede haber otra de Luis y Ana:
        // el índice guarda siempre primero el id menor y después el mayor
        DB::statement('CREATE UNIQUE INDEX amistad_sin_repetir ON amistades (LEAST(usuario_id, amigo_id), GREATEST(usuario_id, amigo_id))');
    }

    public function down(): void
    {
        Schema::dropIfExists('amistades');
    }
};
