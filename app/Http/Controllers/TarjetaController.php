<?php

namespace App\Http\Controllers;

use App\Services\Tarjetas;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class TarjetaController extends Controller
{
    public function __construct(private Tarjetas $tarjetas) {}

    public function index(Request $request)
    {
        $fecha = $request->validate(['fecha' => EntrenoController::FECHA])['fecha'];
        $usuario = $request->user();
        $constancia = $usuario->constancia($fecha);

        return response()->json([
            'dias' => $constancia['dias'],
            'descanso' => $constancia['descanso'],
            'metas' => Tarjetas::LOGROS,
            'tarjetas' => Tarjetas::TARJETAS,
            // { "2_semanas": "2026-12-30" }. Sin (object), un array vacío llegaría como []
            'conseguidos' => (object) $usuario->logros()->pluck('fecha', 'logro')->all(),
        ]);
    }

    /**
     * La app lo llama al abrirse: mira si ha cumplido algo y dice qué es nuevo, para celebrarlo.
     */
    public function premiar(Request $request)
    {
        $fecha = $request->validate(['fecha' => EntrenoController::FECHA])['fecha'];

        return response()->json($this->tarjetas->premiar($request->user(), $fecha));
    }

    public function elegir(Request $request)
    {
        $tarjeta = $request->validate([
            'tarjeta' => ['required', Rule::in(array_keys(Tarjetas::TARJETAS))],
        ])['tarjeta'];

        if (! $this->tarjetas->puedeUsar($request->user(), $tarjeta)) {
            throw ValidationException::withMessages(['tarjeta' => 'Esa tarjeta todavía no la has ganado.']);
        }

        $request->user()->update(['tarjeta' => $tarjeta]);

        return response()->noContent();
    }
}
