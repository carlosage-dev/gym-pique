<?php

namespace App\Http\Controllers;

use App\Models\Amistad;
use App\Models\User;
use App\Services\Fuerza;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class AmigoController extends Controller
{
    public function index(Request $request)
    {
        $fecha = $request->validate(['fecha' => ['required', 'date_format:Y-m-d']])['fecha'];
        $usuario = $request->user();

        return response()->json([
            // De un amigo solo se envían el nombre y la racha, no el usuario entero
            'amigos' => User::whereIn('id', $usuario->idsAmigos())->orderBy('name')->get()
                ->map(fn (User $amigo) => [
                    'id' => $amigo->id,
                    'nombre' => $amigo->name,
                    'racha' => $amigo->racha($fecha) + (int) $amigo->entrenamientos()->where('fecha', $fecha)->exists(),
                ]),
            'recibidas' => $this->pendientes('usuario_id', 'amigo_id', $usuario),
            'enviadas' => $this->pendientes('amigo_id', 'usuario_id', $usuario),
        ]);
    }

    /**
     * Pide amistad a la cuenta que tenga ese email.
     */
    public function pedir(Request $request)
    {
        $email = $request->validate(['email' => ['required', 'string', 'email']])['email'];

        $usuario = $request->user();
        $otro = User::where('email', mb_strtolower($email))->first();

        if (! $otro) {
            $this->fallo('No hay ninguna cuenta con ese email. Dile que se registre en Pique.');
        }

        if ($otro->is($usuario)) {
            $this->fallo('Ese es tu propio email.');
        }

        $amistad = Amistad::entre($usuario->id, $otro->id)->first();

        if ($amistad?->estado === 'aceptada') {
            $this->fallo("Ya eres amigo de {$otro->name}.");
        }

        if ($amistad?->usuario_id === $usuario->id) {
            $this->fallo("Ya se lo has pedido a {$otro->name}. Falta que acepte.");
        }

        // La otra persona se lo había pedido antes: es que sí
        if ($amistad) {
            return $this->aceptar($request, $otro);
        }

        try {
            Amistad::create(['usuario_id' => $usuario->id, 'amigo_id' => $otro->id]);
        } catch (UniqueConstraintViolationException) {
            // Se lo han pedido los dos en el mismo instante y ha llegado antes la otra petición
            return $this->aceptar($request, $otro);
        }

        return response()->noContent();
    }

    /**
     * Solo puede aceptar quien la recibió.
     */
    public function aceptar(Request $request, User $otro)
    {
        $aceptadas = Amistad::where('usuario_id', $otro->id)
            ->where('amigo_id', $request->user()->id)
            ->update(['estado' => 'aceptada']);

        abort_if($aceptadas === 0, 404);

        return response()->noContent();
    }

    /**
     * Sirve para rechazar, para retirar una solicitud y para dejar de ser amigos.
     */
    public function borrar(Request $request, User $otro)
    {
        Amistad::entre($request->user()->id, $otro->id)->delete();

        return response()->noContent();
    }

    /**
     * La fuerza por zonas de un amigo, solo en porcentajes.
     */
    public function progreso(Request $request, User $otro, Fuerza $fuerza)
    {
        abort_unless($request->user()->idsAmigos()->contains($otro->id), 404);

        return response()->json(array_map(
            fn (array $zona) => ['zona' => $zona['zona'], 'porcentaje' => $zona['porcentaje'], 'con_datos' => $zona['rm'] !== null],
            $fuerza->zonas($otro),
        ));
    }

    /**
     * Las solicitudes sin contestar. $deQuien es la columna de la otra persona y $mia, la del usuario.
     */
    private function pendientes(string $deQuien, string $mia, User $usuario)
    {
        return User::query()
            ->join('amistades', "amistades.{$deQuien}", '=', 'users.id')
            ->where("amistades.{$mia}", $usuario->id)
            ->where('amistades.estado', 'pendiente')
            ->orderBy('users.name')
            ->get(['users.id', 'users.name AS nombre', 'users.email']);
    }

    private function fallo(string $mensaje): never
    {
        throw ValidationException::withMessages(['email' => $mensaje]);
    }
}
