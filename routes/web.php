<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\CatalogoController;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\PerfilController;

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
    });
});

Route::get('/{ruta?}', function () {
    return view('app');
})->where('ruta', '.*');
