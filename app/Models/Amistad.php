<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['usuario_id', 'amigo_id', 'estado'])]
class Amistad extends Model
{
    protected $table = 'amistades';

    // La clave son dos columnas, y Eloquent solo entiende claves de una:
    // aquí las filas se cambian y se borran siempre con un where
    protected $primaryKey = null;

    public $incrementing = false;

    public $timestamps = false;

    /**
     * Amistad::entre($a, $b): la fila que une a esas dos personas, la pidiera quien la pidiera.
     */
    #[Scope]
    protected function entre(Builder $consulta, int $uno, int $otro): void
    {
        $consulta->whereIn('usuario_id', [$uno, $otro])->whereIn('amigo_id', [$uno, $otro]);
    }
}
