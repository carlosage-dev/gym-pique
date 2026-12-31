<?php

namespace App\Http\Controllers;

use App\Models\PartidaLatas;
use App\Services\Minijuego;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class MinijuegoController extends Controller
{
    public function __construct(private Minijuego $minijuego) {}

    public function mostrar(Request $request)
    {
        $fecha = $request->validate(['fecha' => EntrenoController::FECHA])['fecha'];

        return response()->json($this->minijuego->resumen($request->user(), $fecha));
    }

    /**
     * Apunta a qué hora empieza y decide si sale la lata divina. Lo decide el servidor
     * para que nadie pueda hacerla salir desde el navegador.
     */
    public function empezar(Request $request)
    {
        $datos = $request->validate([
            'fecha' => EntrenoController::FECHA,
            'duracion' => ['required', 'integer', Rule::in(PartidaLatas::DURACIONES)],
        ]);
        $datos['inicio'] = now();

        $usuario = $request->user();
        $partida = $usuario->partidas()->whereNull('puntos')->first();

        // Dejó la anterior a medias cuando la lata divina ya había salido: esa la ha gastado
        if ($partida?->divinaYaHaSalido()) {
            $partida->update(['puntos' => 0]);
            $partida = null;
        }

        if ($partida) {
            // Se aprovecha la que dejó a medias, con lo que le tocó en el sorteo. Si se hiciera otro,
            // bastaría con empezar y salir muchas veces hasta que tocara la lata divina
            $partida->update($datos);
        } else {
            // Si llegan dos peticiones a la vez, la segunda coge la partida que acaba de crear la primera
            $partida = $usuario->partidas()->createOrFirst(
                ['puntos' => null],
                [...$datos, 'divina_segundo' => $this->minijuego->sorteo($usuario, $datos['fecha'])],
            );
        }

        return response()->json(['id' => $partida->id, 'divina' => $partida->divina_segundo], 201);
    }

    /**
     * Guarda el resultado. Si la misma partida llega otra vez, no cambia nada.
     */
    public function terminar(Request $request, PartidaLatas $partida)
    {
        $usuario = $request->user();

        abort_unless($partida->usuario_id === $usuario->id, 404);

        $datos = $request->validate([
            'puntos' => ['required', 'integer', 'multiple_of:10', 'between:0,'.$partida->puntosMaximos()],
            // Si ha cazado la lata divina
            'divina' => ['required', 'boolean'],
        ]);

        if ($partida->puntos === null) {
            if ($partida->segundosJugados() < $partida->duracion) {
                throw ValidationException::withMessages(['puntos' => 'La partida todavía no ha terminado.']);
            }

            $partida->update(['puntos' => $datos['puntos']]);

            if ($datos['divina'] && $partida->divina_segundo !== null) {
                $this->minijuego->premiarDivina($usuario, $partida->fecha);
            }
        }

        return response()->json($this->minijuego->resumen($usuario, $partida->fecha));
    }
}
