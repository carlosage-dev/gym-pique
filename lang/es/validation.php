<?php

return [
    'required' => 'Falta rellenar :attribute.',
    'email' => 'El email no es válido.',
    'lowercase' => 'Escribe :attribute en minúsculas.',
    'unique' => 'Ya hay una cuenta con ese email.',
    'confirmed' => 'Las contraseñas no coinciden.',
    'current_password' => 'La contraseña no es correcta.',
    'min' => [
        'string' => 'Usa al menos :min caracteres.',
    ],
    'max' => [
        'string' => 'Usa como máximo :max caracteres.',
        'array' => 'Como máximo puede haber :max.',
    ],

    'numeric' => 'Escribe un número.',
    'integer' => 'Escribe un número sin decimales.',
    'between' => [
        'numeric' => 'Tiene que estar entre :min y :max.',
    ],
    'date_format' => 'La fecha no es válida.',
    'after' => 'La fecha no es válida.',
    'before' => 'La fecha tiene que ser anterior a hoy.',
    'in' => 'Esa opción no es válida.',
    'exists' => 'Ese dato ya no existe.',
    'boolean' => 'Esa opción no es válida.',
    'multiple_of' => 'Tiene que ser múltiplo de :value.',
    'distinct' => 'Hay algo repetido en la lista.',
    'decimal' => 'Usa como máximo dos decimales.',
    'after_or_equal' => 'La fecha no es válida.',
    'before_or_equal' => 'La fecha no es válida.',

    'attributes' => [
        'name' => 'el nombre',
        'email' => 'el email',
        'password' => 'la contraseña',
        'peso_kg' => 'el peso',
        'repeticiones' => 'las repeticiones',
        'series.*.peso_kg' => 'el peso',
        'series.*.repeticiones' => 'las repeticiones',
        'ejercicios.*.series_objetivo' => 'las series',
        'ejercicios.*.repeticiones_objetivo' => 'las repeticiones',
        'ejercicios.*.peso_objetivo' => 'el peso',
        'ejercicios.*.descanso_objetivo' => 'el descanso',
        'descanso_ejercicios' => 'el descanso entre ejercicios',
        'alimentos' => 'los alimentos',
        'alimentos.*.gramos' => 'los gramos',
        'buscar' => 'lo que buscas',
        'puntos' => 'los puntos',
        'duracion' => 'la duración',
    ],
];
