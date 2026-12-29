<?php

namespace App\Http\Controllers;

use App\Models\Ejercicio;
use App\Models\GrupoMuscular;

class CatalogoController extends Controller
{
    public function index()
    {
        return response()->json([
            'grupos' => GrupoMuscular::orderBy('id')->get(),
            'ejercicios' => Ejercicio::with('grupos')->orderBy('id')->get(),
        ]);
    }
}
