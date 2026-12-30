<?php

namespace App\Http\Controllers;

use App\Models\Alimento;
use App\Models\Comida;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ComidaController extends Controller
{
    private const REGLAS = [
        'nombre' => ['nullable', 'string', 'max:40'],
        'alimentos' => ['required', 'array', 'max:40'],
        'alimentos.*.id' => ['required', 'integer', 'distinct', 'exists:alimentos,id'],
        'alimentos.*.gramos' => ['required', 'integer', 'between:1,5000'],
    ];

    /**
     * Las comidas de un día. El total lo suma Vue, que es quien lo va enseñando mientras escribes.
     */
    public function index(Request $request)
    {
        $fecha = $request->validate(['fecha' => EntrenoController::FECHA])['fecha'];

        $comidas = $request->user()->comidas()
            ->where('fecha', $fecha)
            ->with('alimentos')
            ->orderBy('id')
            ->get();

        return response()->json([
            'fecha' => $fecha,
            'comidas' => $comidas->map(fn (Comida $comida) => $this->datos($comida)),
        ]);
    }

    public function crear(Request $request)
    {
        $datos = $request->validate(['fecha' => EntrenoController::FECHA, ...self::REGLAS]);

        // Es un contador del día, no un registro: al guardar una comida se borran las de días pasados,
        // las de todos. Las de ayer se dejan porque en otros husos horarios todavía es ayer
        Comida::where('fecha', '<', today()->subDay()->toDateString())->delete();

        $comida = DB::transaction(function () use ($request, $datos) {
            $comida = $request->user()->comidas()->create($datos);
            $this->ponerAlimentos($comida, $datos['alimentos']);

            return $comida;
        });

        return response()->json($this->datos($comida), 201);
    }

    /**
     * Lo que llega sustituye a lo que había.
     */
    public function cambiar(Request $request, int $id)
    {
        // Se busca entre las suyas: la de otra persona da 404
        $comida = $request->user()->comidas()->findOrFail($id);
        $datos = $request->validate(self::REGLAS);

        DB::transaction(function () use ($comida, $datos) {
            $comida->update(['nombre' => $datos['nombre'] ?? null]);
            $this->ponerAlimentos($comida, $datos['alimentos']);
        });

        return response()->json($this->datos($comida));
    }

    public function borrar(Request $request, int $id)
    {
        $request->user()->comidas()->findOrFail($id)->delete();

        return response()->noContent();
    }

    private function ponerAlimentos(Comida $comida, array $alimentos): void
    {
        // [id del alimento => columnas de comida_alimento]
        $filas = [];

        foreach ($alimentos as $posicion => $alimento) {
            $filas[$alimento['id']] = ['orden' => $posicion + 1, 'gramos' => $alimento['gramos']];
        }

        $comida->alimentos()->sync($filas);
    }

    private function datos(Comida $comida): array
    {
        return [
            'id' => $comida->id,
            'nombre' => $comida->nombre,
            'alimentos' => $comida->alimentos->map(fn (Alimento $alimento) => [
                ...$alimento->toArray(),
                'gramos' => $alimento->pivot->gramos,
            ]),
        ];
    }
}
