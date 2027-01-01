<?php

namespace App\Http\Controllers;

use App\Models\Ejercicio;
use App\Models\Serie;
use App\Models\User;
use App\Services\EntrenoDelDia;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class EntrenoController extends Controller
{
    // La fecha la manda el móvil, porque el servidor va con otra hora.
    // Se admite un día de diferencia por los husos horarios
    public const FECHA = ['required', 'date_format:Y-m-d', 'after_or_equal:yesterday', 'before_or_equal:tomorrow'];

    // Los cambios pueden llegar tarde: se guardan en el móvil hasta que hay conexión
    private const FECHA_DEL_CAMBIO = ['required', 'date_format:Y-m-d', 'after_or_equal:-30 days', 'before_or_equal:tomorrow'];

    public function mostrar(Request $request, EntrenoDelDia $entreno)
    {
        $fecha = $request->validate(['fecha' => self::FECHA])['fecha'];

        return response()->json($entreno->datos($request->user(), $fecha));
    }

    /**
     * Da el entreno por terminado, o lo vuelve a abrir.
     */
    public function cambiar(Request $request)
    {
        $datos = $request->validate([
            'fecha' => self::FECHA_DEL_CAMBIO,
            'terminado' => ['required', 'boolean'],
        ]);

        $request->user()->entrenamientos()
            ->where('fecha', $datos['fecha'])
            ->update(['terminado' => $datos['terminado']]);

        return response()->noContent();
    }

    /**
     * Guarda las series que aún no estén. Si el móvil las manda otra vez, porque se cortó
     * la conexión antes de recibir la respuesta, no pasa nada: se reconocen por su id.
     */
    public function guardarSeries(Request $request)
    {
        $datos = $request->validate([
            'fecha' => self::FECHA_DEL_CAMBIO,
            'hora' => ['required', 'date'],
            'ejercicio_id' => ['required', 'integer', 'exists:ejercicios,id'],
            'series' => ['required', 'array', 'max:20'],
            'series.*.id' => ['required', 'uuid', 'distinct'],
            'series.*.peso_kg' => ['required', 'numeric', 'decimal:0,2', 'between:0,999'],
            'series.*.repeticiones' => ['required', 'integer', 'between:1,999'],
        ]);

        $hora = $this->horaDelCambio($datos['hora']);

        DB::transaction(function () use ($request, $datos, $hora) {
            // Bloquea al usuario hasta terminar: dos envíos suyos a la vez van uno detrás de otro
            $usuario = User::whereKey($request->user()->id)->lockForUpdate()->first();

            $series = collect($datos['series']);
            $nuevas = $series->whereNotIn('id', Serie::findMany($series->pluck('id'))->modelKeys());

            if ($nuevas->isEmpty()) {
                return;
            }

            // La primera serie del día crea el entreno
            $entreno = $usuario->entrenamientos()->firstOrCreate(['fecha' => $datos['fecha']], ['inicio' => $hora]);

            // Si ya lo había terminado y apunta otra serie, vuelve a estar en curso
            $entreno->update(['fin' => $hora->max($entreno->fin ?? $hora), 'terminado' => false]);

            $numero = $entreno->series()->max('numero');

            foreach ($nuevas as $serie) {
                $entreno->series()->create([
                    'id' => $serie['id'],
                    'ejercicio_id' => $datos['ejercicio_id'],
                    'numero' => ++$numero,
                    'peso_kg' => $serie['peso_kg'],
                    'repeticiones' => $serie['repeticiones'],
                ]);
            }
        });

        return response()->noContent();
    }

    /**
     * Borra esas series, si siguen ahí. También se puede repetir.
     */
    public function borrarSeries(Request $request)
    {
        $datos = $request->validate([
            'ids' => ['required', 'array', 'max:20'],
            'ids.*' => ['uuid'],
        ]);

        DB::transaction(function () use ($request, $datos) {
            // Solo entre las del usuario: si llega el id de otro, no se toca
            $series = $request->user()->series()->with('entrenamiento')->findMany($datos['ids']);

            Serie::destroy($series->modelKeys());

            // Un entreno sin series no cuenta como entreno
            foreach ($series->pluck('entrenamiento')->unique('id') as $entreno) {
                if ($entreno->series()->doesntExist()) {
                    $entreno->delete();
                }
            }
        });

        return response()->noContent();
    }

    /**
     * Cuándo se hizo el cambio en el móvil, que puede ser mucho antes de que llegue.
     * Si el reloj del móvil va adelantado, vale la hora del servidor.
     */
    public static function horaDelCambio(string $hora): Carbon
    {
        return Carbon::parse($hora)->utc()->min(now());
    }

    /**
     * Los últimos entrenos en los que se hizo ese ejercicio.
     */
    public function registro(Request $request, Ejercicio $ejercicio)
    {
        $entrenos = $request->user()->entrenamientos()
            ->whereHas('series', fn ($consulta) => $consulta->where('ejercicio_id', $ejercicio->id))
            ->with(['series' => fn ($consulta) => $consulta->where('ejercicio_id', $ejercicio->id)])
            ->orderByDesc('fecha')
            ->limit(5)
            ->get();

        return response()->json($entrenos);
    }
}
