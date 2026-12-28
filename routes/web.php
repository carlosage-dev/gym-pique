<?php

use Illuminate\Support\Facades\Route;


Route::get('/{ruta?}', function () {
    return view('app');
})->where('ruta', '.*');
