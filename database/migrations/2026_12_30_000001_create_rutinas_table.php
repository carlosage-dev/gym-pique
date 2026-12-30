<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('rutinas', function (Blueprint $table) {
            $table->id();
            $table->foreignId('usuario_id')->constrained('users')->cascadeOnDelete();
            $table->string('nombre', 60);
            $table->boolean('activa')->default(true);
        });

        // Un usuario puede tener varias rutinas, pero solo una activa
        DB::statement('CREATE UNIQUE INDEX rutina_una_sola_activa ON rutinas (usuario_id) WHERE activa');
    }

    public function down(): void
    {
        Schema::dropIfExists('rutinas');
    }
};
