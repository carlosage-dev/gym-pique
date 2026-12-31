<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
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

    /**
     * Borra la cuenta y todo lo suyo. Pide la contraseña, por si el móvil lo coge otra persona.
     */
    public function borrar(Request $request)
    {
        // current_password comprueba que es la del usuario que ha iniciado sesión
        $request->validate(['password' => ['required', 'string', 'current_password']]);

        $usuario = $request->user();

        Auth::logout();

        DB::transaction(function () use ($usuario) {
            // La tabla sessions no tiene clave ajena: aquí están las de sus otros dispositivos
            DB::table('sessions')->where('user_id', $usuario->id)->delete();

            // Rutina, entrenos, comidas, amistades y logros se van solos, por el ON DELETE CASCADE
            $usuario->delete();
        });

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->noContent();
    }
}
