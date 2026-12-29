<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->date('fecha_nacimiento')->nullable();
            $table->decimal('peso',5,2)->nullable();
            $table->unsignedSmallInteger('altura')->nullable();
            $table->string('color_acento',7)->default('#E4FF1A');
            $table->unsignedSmallInteger('objetivo_kcal')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn([
                'fecha_nacimiento',
                'peso',
                'altura',
                'color_acento',
                'objetivo_kcal',
            ]);
        });
    }
};
