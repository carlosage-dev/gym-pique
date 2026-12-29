<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class PerfilController extends Controller
{
    private const COLORES = [
        '#E4FF1A',
        '#FF6A13',
        '#18C8FF',
        '#FF4FB8',
        '#B26BFF',
        '#3DFF8B',
        '#FF3B3B',
    ];

    public function actualizar(Request $request)
    {
        $datos = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'fecha_nacimiento' => ['nullable', 'date_format:Y-m-d', 'after:1900-01-01', 'before:today'],
            'peso' => ['nullable', 'numeric', 'between:20,400'],
            'altura' => ['nullable', 'integer', 'between:100,250'],
            'color_acento' => ['required', Rule::in(self::COLORES)],
            'objetivo_kcal' => ['nullable', 'integer', 'between:1200,5000'],
        ]);

        $request->user()->update($datos);

        return response()->json($request->user());
    }
}