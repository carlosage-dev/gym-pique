<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Un logro no se pierde aunque después falles: por eso se guarda, en vez de calcularlo cada vez
        Schema::create('logros', function (Blueprint $table) {
            $table->foreignId('usuario_id')->constrained('users')->cascadeOnDelete();
            $table->string('logro', 20);
            $table->date('fecha');

            $table->primary(['usuario_id', 'logro']);
        });

        Schema::table('users', function (Blueprint $table) {
            $table->string('tarjeta', 20)->default('discos');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('tarjeta');
        });

        Schema::dropIfExists('logros');
    }
};
