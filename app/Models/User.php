<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasManyThrough;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Carbon;

#[Fillable(['name',
'email',
'password',
'fecha_nacimiento',
'peso',
'altura',
'color_acento',
'objetivo_kcal',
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

    /**
     * Entrenos seguidos, hasta el día anterior a la fecha, sin saltarse ninguno de la rutina.
     * Los días de descanso ni suman ni cortan, pero una semana entera sin entrenar sí corta.
     */
    public function racha(string $fecha): int
    {
        $entrenados = $this->entrenamientos()->where('fecha', '<', $fecha)->pluck('id', 'fecha');
        $diasRutina = $this->rutinas()->where('activa', true)->first()?->dias->pluck('dia_semana') ?? collect();

        $racha = 0;
        $descansos = 0;
        $dia = Carbon::parse($fecha)->subDay();

        while ($descansos < 7) {
            if ($entrenados->has($dia->toDateString())) {
                $racha++;
                $descansos = 0;
            } elseif ($diasRutina->contains($dia->dayOfWeekIso)) {
                break;
            } else {
                $descansos++;
            }

            $dia->subDay();
        }

        return $racha;
    }
}
