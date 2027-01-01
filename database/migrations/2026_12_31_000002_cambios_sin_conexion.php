<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // El id de cada serie lo crea el móvil, para poder apuntarla sin conexión. Es un UUID: 32 cifras
        // al azar, así que no se repiten aunque los inventen dos móviles. Ninguna otra tabla usa este id
        Schema::table('series', fn (Blueprint $table) => $table->dropColumn('id'));

        Schema::table('series', function (Blueprint $table) {
            // El valor por defecto da un id a las series que ya había y a las que se metan con SQL
            $table->uuid('id')->primary()->default(DB::raw('gen_random_uuid()'));
        });

        Schema::table('rutinas', function (Blueprint $table) {
            // Cuándo se cambió cada día por última vez: {"1": "2026-12-31T10:00:00.000Z"}. No está en
            // dias_rutina porque un día de descanso no tiene fila, y también hay que saber cuándo se vació
            $table->jsonb('cambios')->default('{}');
        });
    }

    public function down(): void
    {
        Schema::table('rutinas', fn (Blueprint $table) => $table->dropColumn('cambios'));
        Schema::table('series', fn (Blueprint $table) => $table->dropColumn('id'));
        Schema::table('series', fn (Blueprint $table) => $table->id());
    }
};
