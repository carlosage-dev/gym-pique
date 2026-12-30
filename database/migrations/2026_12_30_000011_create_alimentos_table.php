<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('alimentos', function (Blueprint $table) {
            $table->id();
            // De dónde salen los datos y qué número tiene allí. En los productos, el código de barras
            $table->enum('origen', ['usda', 'open_food_facts']);
            $table->string('id_api', 40);
            $table->string('nombre', 150);
            // "cruda", "en seco", "a la plancha"...
            $table->string('preparacion', 40)->nullable();
            $table->enum('estado', ['crudo', 'cocido', 'hecho', 'otro'])->default('otro');
            $table->string('marca', 80)->nullable();

            // Todo por cada 100 g. Las kcal y los tres macros están siempre
            foreach (['kcal', 'proteinas', 'hidratos', 'grasas'] as $valor) {
                $table->decimal($valor, 5, 1);
            }

            // Los demás pueden faltar. Null no es cero: es que no se sabe
            foreach (['saturadas', 'azucares', 'fibra', 'sal'] as $gramos) {
                $table->decimal($gramos, 6, 2)->nullable();
            }

            foreach (['potasio', 'calcio', 'hierro', 'magnesio', 'zinc', 'vitamina_c'] as $miligramos) {
                $table->decimal($miligramos, 7, 2)->nullable();
            }

            foreach (['vitamina_d', 'vitamina_b12'] as $microgramos) {
                $table->decimal($microgramos, 7, 2)->nullable();
            }

            $table->unique(['origen', 'id_api']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('alimentos');
    }
};
