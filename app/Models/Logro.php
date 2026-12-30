<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Logro extends Model
{
    protected $table = 'logros';

    // Clave de dos columnas, como en Amistad
    protected $primaryKey = null;

    public $incrementing = false;

    public $timestamps = false;
}
