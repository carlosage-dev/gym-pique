<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use App\Services\Constancia;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasManyThrough;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Collection;

#[Fillable(['name',
'email',
'password',
'fecha_nacimiento',
'peso',
'altura',
'color_acento',
'objetivo_kcal',
'tarjeta',
])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'fecha_nacimiento' => 'date:Y-m-d',
            'peso' => 'float',
        ];
    }

    public function rutinas(): HasMany
    {
        return $this->hasMany(Rutina::class, 'usuario_id');
    }

    public function entrenamientos(): HasMany
    {
        return $this->hasMany(Entrenamiento::class, 'usuario_id');
    }

    // Todas sus series, pasando por la tabla entrenamientos
    public function series(): HasManyThrough
    {
        return $this->hasManyThrough(Serie::class, Entrenamiento::class, 'usuario_id');
    }

    public function logros(): HasMany
    {
        return $this->hasMany(Logro::class, 'usuario_id');
    }

    public function comidas(): HasMany
    {
        return $this->hasMany(Comida::class, 'usuario_id');
    }

    /**
     * Los ids de sus amigos. La amistad es una sola fila, así que de cada una
     * hay que coger la columna en la que está la otra persona.
     */
    public function idsAmigos(): Collection
    {
        return Amistad::where('estado', 'aceptada')
            ->where(fn ($consulta) => $consulta->where('usuario_id', $this->id)->orWhere('amigo_id', $this->id))
            ->selectRaw('CASE WHEN usuario_id = ? THEN amigo_id ELSE usuario_id END AS otro', [$this->id])
            ->toBase()
            ->pluck('otro');
    }

    /**
     * Entrenos seguidos, hasta el día anterior a la fecha, sin saltarse ninguno de la rutina.
     */
    public function racha(string $fecha): int
    {
        return $this->constancia($fecha)['racha'];
    }

    /**
     * Devuelve ['racha' => 6, 'dias' => 14, 'descanso' => null].
     */
    public function constancia(string $fecha): array
    {
        return (new Constancia)->calcular($this, $fecha);
    }
}
