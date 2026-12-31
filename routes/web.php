<?php

use App\Http\Controllers\AlimentoController;
use App\Http\Controllers\AmigoController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\CatalogoController;
use App\Http\Controllers\ComidaController;
use App\Http\Controllers\EntrenoController;
use App\Http\Controllers\InicioController;
use App\Http\Controllers\MinijuegoController;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\PerfilController;
use App\Http\Controllers\ProgresoController;
use App\Http\Controllers\RutinaController;
use App\Http\Controllers\TarjetaController;

Route::prefix('api')->group(function () {
    Route::middleware('throttle:acceso')->group(function () {
        Route::post('/registro', [AuthController::class, 'registro']);
        Route::post('/login', [AuthController::class, 'login']);
    });

    Route::middleware('auth')->group(function () {
        Route::get('/inicio', InicioController::class);
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::put('/perfil', [PerfilController::class, 'actualizar']);
        // Con el mismo límite que el login, para que nadie pueda ir probando contraseñas
        Route::delete('/cuenta', [PerfilController::class, 'borrar'])->middleware('throttle:acceso');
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
        Route::get('/ejercicios/{ejercicio}/ranking', [ProgresoController::class, 'ranking'])->whereNumber('ejercicio');
        Route::get('/ejercicios/{ejercicio}/registro', [EntrenoController::class, 'registro'])->whereNumber('ejercicio');

        Route::get('/amigos', [AmigoController::class, 'index']);
        Route::get('/amigos/solicitudes', [AmigoController::class, 'solicitudes']);
        // Con límite, para que nadie pueda ir probando emails
        Route::post('/amigos', [AmigoController::class, 'pedir'])->middleware('throttle:10,1');
        Route::put('/amigos/{otro}', [AmigoController::class, 'aceptar'])->whereNumber('otro');
        Route::delete('/amigos/{otro}', [AmigoController::class, 'borrar'])->whereNumber('otro');
        Route::get('/amigos/{otro}/progreso', [AmigoController::class, 'progreso'])->whereNumber('otro');

        Route::get('/tarjetas', [TarjetaController::class, 'index']);
        Route::put('/tarjeta', [TarjetaController::class, 'elegir']);
        Route::post('/logros', [TarjetaController::class, 'premiar']);

        Route::get('/minijuego', [MinijuegoController::class, 'mostrar']);
        Route::post('/minijuego/partidas', [MinijuegoController::class, 'empezar']);
        Route::put('/minijuego/partidas/{partida}', [MinijuegoController::class, 'terminar'])->whereNumber('partida');

        Route::get('/alimentos', [AlimentoController::class, 'index']);
        Route::get('/alimentos/productos', [AlimentoController::class, 'productos']);
        // Con límite, 8 por minuto y persona, porque es una petición a otra web.
        // El último dato es un nombre, para que lleve su propia cuenta y no la comparta con la de /amigos
        Route::get('/alimentos/open-food-facts', [AlimentoController::class, 'openFoodFacts'])->middleware('throttle:8,1,open-food-facts');
        Route::get('/comidas', [ComidaController::class, 'index']);
        Route::post('/comidas', [ComidaController::class, 'crear']);
        Route::put('/comidas/{id}', [ComidaController::class, 'cambiar'])->whereNumber('id');
        Route::delete('/comidas/{id}', [ComidaController::class, 'borrar'])->whereNumber('id');
    });
});

Route::get('/{ruta?}', function () {
    return view('app');
})->where('ruta', '.*');
