<?php

namespace App\Services;

use App\Models\Ejercicio;
use App\Models\GrupoMuscular;
use Illuminate\Support\Facades\DB;

/**
 * Los ejercicios y sus grupos musculares. Casi nunca cambian, así que el móvil guarda una copia
 * con su versión y solo se le vuelven a enviar cuando la versión es otra.
 */
class Catalogo
{
    public function datos(): array
    {
        return [
            'version' => $this->version(),
            'grupos' => GrupoMuscular::orderBy('id')->get(),
            'ejercicios' => Ejercicio::with('grupos')->orderBy('id')->get(),
        ];
    }

    /**
     * Una huella de las tres tablas: si cambia una sola letra, sale otra distinta.
     *
     * e::text convierte la fila entera en texto, string_agg las junta todas y md5 lo resume en 32 caracteres.
     */
    public function version(): string
    {
        return DB::scalar(<<<'SQL'
            SELECT md5(concat(
                (SELECT string_agg(g::text, '|' ORDER BY id) FROM grupos_musculares g),
                (SELECT string_agg(e::text, '|' ORDER BY id) FROM ejercicios e),
                (SELECT string_agg(r::text, '|' ORDER BY ejercicio_id, grupo_id) FROM ejercicio_grupo r)
            ))
            SQL);
    }
}
