<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('alimentos', function (Blueprint $table) {
            // Lo que lleva el envase, "500 g (125 g x 4)": ayuda a distinguir productos parecidos
            $table->string('cantidad', 40)->nullable();
            // Cuánta gente lo ha consultado en Open Food Facts: los más conocidos salen antes
            $table->unsignedInteger('consultas')->default(0);
            // Nombre y marca en minúsculas y sin tildes
            $table->string('busqueda')->nullable();

            // Índice de texto completo (GIN): encuentra palabras sin leer la tabla entera.
            // "simple" es sin reglas de ningún idioma: las palabras, tal cual
            $table->fullText('busqueda')->language('simple');
        });

        // Los productos guardados hasta ahora pasaron un filtro menos estricto: se quitan
        // los que no están en ninguna comida. Los demás se corrigen al cargar los productos
        DB::table('alimentos')
            ->where('origen', 'open_food_facts')
            ->whereNotIn('id', DB::table('comida_alimento')->select('alimento_id'))
            ->delete();
    }

    public function down(): void
    {
        Schema::table('alimentos', function (Blueprint $table) {
            $table->dropFullText(['busqueda']);
            $table->dropColumn(['cantidad', 'consultas', 'busqueda']);
        });
    }
};
