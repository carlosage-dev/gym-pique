<?php

namespace App\Http\Controllers;

use App\Services\Catalogo;
use App\Services\EntrenoDelDia;
use App\Services\Tarjetas;
use Illuminate\Http\Request;

/**
 * Todo lo que hace falta al abrir la app, en una sola petición. Antes eran seis, y en cada
 * una Laravel volvía a leer la sesión y el usuario.
 */
class InicioController extends Controller
{
    public function __invoke(Request $request, Catalogo $catalogo, EntrenoDelDia $entreno, Tarjetas $tarjetas)
    {
        $datos = $request->validate([
            'fecha' => EntrenoController::FECHA,
            // La versión del catálogo que ya tiene guardada el móvil
            'catalogo' => ['nullable', 'string'],
        ]);

        $usuario = $request->user();

        return response()->json([
            // Sin sus relaciones: si no, irían dentro todos sus entrenos
            'usuario' => $usuario->withoutRelations(),
            // null = la copia que tiene sigue valiendo
            'catalogo' => ($datos['catalogo'] ?? '') === $catalogo->version() ? null : $catalogo->datos(),
            'rutina' => $usuario->rutinaActiva?->resumen() ?? ['nombre' => null, 'dias' => []],
            'entreno' => $entreno->datos($usuario, $datos['fecha']),
            'solicitudes' => $usuario->solicitudesRecibidas(),
            // Solo se dice cuáles son. Guardarlos cambia datos, y eso le toca a POST /logros
            'logros' => $tarjetas->porGanar($usuario, $datos['fecha']),
        ]);
    }
}
