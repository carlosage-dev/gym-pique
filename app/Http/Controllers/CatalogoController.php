<?php

namespace App\Http\Controllers;

use App\Services\Catalogo;

class CatalogoController extends Controller
{
    public function index(Catalogo $catalogo)
    {
        return response()->json($catalogo->datos());
    }
}
