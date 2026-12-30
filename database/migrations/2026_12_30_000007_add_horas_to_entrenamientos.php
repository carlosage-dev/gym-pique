<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('entrenamientos', function (Blueprint $table) {
            // Hora de la primera y de la última serie
            $table->timestamp('inicio')->nullable();
            $table->timestamp('fin')->nullable();
            // El usuario ha dado el entreno por acabado
            $table->boolean('terminado')->default(false);
        });
    }

    public function down(): void
    {
        Schema::table('entrenamientos', function (Blueprint $table) {
            $table->dropColumn(['inicio', 'fin', 'terminado']);
        });
    }
};
