<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\CatalogoController;
use App\Http\Controllers\EntrenoController;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\PerfilController;
use App\Http\Controllers\ProgresoController;
use App\Http\Controllers\RutinaController;

Route::prefix('api')->group(function () {
    Route::middleware('throttle:acceso')->group(function () {
        Route::post('/registro', [AuthController::class, 'registro']);
        Route::post('/login', [AuthController::class, 'login']);
    });

    Route::middleware('auth')->group(function () {
        Route::get('/yo', [AuthController::class, 'yo']);
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::put('/perfil', [PerfilController::class, 'actualizar']);
        Route::get('/catalogo', [CatalogoController::class, 'index']);

        Route::get('/rutina', [RutinaController::class, 'mostrar']);
        Route::put('/rutina/dias/{dia}', [RutinaController::class, 'guardarDia'])->where('dia', '[1-7]');

        Route::get('/entreno', [EntrenoController::class, 'mostrar']);
        Route::post('/entreno/terminar', [EntrenoController::class, 'terminar']);
        Route::post('/series', [EntrenoController::class, 'guardarSerie']);
        Route::post('/series/varias', [EntrenoController::class, 'guardarVarias']);
        Route::delete('/series/varias', [EntrenoController::class, 'borrarVarias']);
        Route::delete('/series/{id}', [EntrenoController::class, 'borrarSerie'])->whereNumber('id');
        Route::get('/progreso', [ProgresoController::class, 'mostrar']);
        Route::get('/ejercicios/{ejercicio}/progreso', [ProgresoController::class, 'ejercicio'])->whereNumber('ejercicio');
        Route::get('/ejercicios/{ejercicio}/registro', [EntrenoController::class, 'registro'])->whereNumber('ejercicio');
    });
});

Route::get('/{ruta?}', function () {
    return view('app');
})->where('ruta', '.*');
