<?php

/*
 * Catálogo de ejercicios, agrupado por su grupo muscular principal.
 * Lo carga CatalogoSeeder. Para añadir un vídeo a un ejercicio:
 *     'video' => 'https://www.youtube.com/watch?v=...',
 *
 * Ojo: el nombre identifica al ejercicio. Si lo cambias aquí, se crea uno nuevo.
 *
 * 'referencia' es el RM de nivel avanzado en veces el peso corporal, y sirve para
 * el hexágono de fuerza. Está calculado con las tablas para hombres de strengthlevel.com
 * (hombre medio de unos 82 kg). En los de mancuernas, es el peso de cada una.
 * Los ejercicios sin referencia tienen gráfica, pero no cuentan para el hexágono.
 */

return [
    'Pecho' => [
        'Press banca' => [
            'material' => 'barra',
            'referencia' => 1.55,
            'secundarios' => ['Tríceps', 'Hombros'],
            'tecnica' => [
                'Ojos bajo la barra y pies firmes en el suelo.',
                'Agarre algo más abierto que los hombros.',
                'Baja controlando hasta rozar el pecho.',
                'Empuja sin despegar los glúteos del banco.',
            ],
        ],
        'Press inclinado con barra' => [
            'material' => 'barra',
            'referencia' => 1.40,
            'secundarios' => ['Hombros', 'Tríceps'],
            'tecnica' => [
                'Inclina el banco unos 30 grados.',
                'Junta las escápulas y apoya bien los pies.',
                'Baja la barra a la parte alta del pecho.',
                'Empuja hacia arriba sin bloquear de golpe los codos.',
            ],
        ],
        'Press banca con mancuernas' => [
            'material' => 'mancuernas',
            'referencia' => 0.65,
            'secundarios' => ['Tríceps', 'Hombros'],
            'tecnica' => [
                'Sube las mancuernas ayudándote con los muslos.',
                'Junta las escápulas contra el banco.',
                'Baja hasta la altura del pecho con los codos algo cerrados.',
                'Empuja arriba sin chocar las mancuernas.',
            ],
        ],
        'Press inclinado con mancuernas' => [
            'material' => 'mancuernas',
            'referencia' => 0.60,
            'secundarios' => ['Hombros', 'Tríceps'],
            'tecnica' => [
                'Inclina el banco unos 30 grados.',
                'Empieza con las mancuernas sobre los hombros.',
                'Baja despacio hasta notar que se estira el pecho.',
                'Sube juntando un poco las manos arriba.',
            ],
        ],
        'Aperturas con mancuernas' => [
            'material' => 'mancuernas',
            'secundarios' => ['Hombros'],
            'tecnica' => [
                'Túmbate con los brazos arriba y los codos algo doblados.',
                'Abre los brazos en arco, sin cambiar el ángulo del codo.',
                'Para a la altura del pecho, sin forzar el hombro.',
                'Cierra como si abrazaras un árbol.',
            ],
        ],
        'Flexiones' => [
            'material' => 'sin_maquina',
            'secundarios' => ['Tríceps', 'Hombros', 'Abdomen'],
            'tecnica' => [
                'Manos algo más abiertas que los hombros.',
                'Cuerpo recto de la cabeza a los talones.',
                'Baja hasta que el pecho casi toque el suelo.',
                'Sube sin dejar caer la cadera.',
            ],
        ],
        'Cruces en polea' => [
            'material' => 'polea',
            'secundarios' => ['Hombros'],
            'tecnica' => [
                'Poleas altas y un pie adelantado.',
                'Inclina un poco el tronco y dobla algo los codos.',
                'Junta las manos delante del pecho.',
                'Vuelve despacio sin que los brazos pasen de los hombros.',
            ],
        ],
        'Press en máquina de carril' => [
            'material' => 'guiada',
            'secundarios' => ['Tríceps', 'Hombros'],
            'tecnica' => [
                'Coloca el banco para que la barra baje al pecho.',
                'Desbloquea la barra girando las muñecas.',
                'Baja controlando hasta rozar el pecho.',
                'Empuja y engancha la barra al terminar.',
            ],
        ],
        'Contractora' => [
            'material' => 'guiada',
            'secundarios' => ['Hombros'],
            'tecnica' => [
                'Ajusta el asiento: las manos a la altura del pecho.',
                'Espalda pegada al respaldo.',
                'Junta los brazos y aprieta el pecho un segundo.',
                'Vuelve despacio sin dejar caer el peso.',
            ],
        ],
        'Press de pecho en máquina de discos' => [
            'material' => 'discos',
            'referencia' => 1.50,
            'secundarios' => ['Tríceps', 'Hombros'],
            'tecnica' => [
                'Ajusta el asiento: las asas a la altura del pecho.',
                'Junta las escápulas contra el respaldo.',
                'Empuja hacia delante sin levantar los hombros.',
                'Vuelve despacio hasta notar el estiramiento.',
            ],
        ],
    ],

    'Espalda alta' => [
        'Dominadas' => [
            'material' => 'sin_maquina',
            'referencia' => 1.65,
            'peso_corporal' => true,
            'secundarios' => ['Bíceps', 'Antebrazo'],
            'tecnica' => [
                'Cuélgate con las manos algo más abiertas que los hombros.',
                'Baja los hombros antes de empezar a subir.',
                'Sube llevando los codos hacia las costillas.',
                'Baja despacio hasta estirar los brazos.',
            ],
        ],
        'Remo con barra' => [
            'material' => 'barra',
            'referencia' => 1.40,
            'secundarios' => ['Bíceps', 'Espalda baja'],
            'tecnica' => [
                'Inclina el tronco con la espalda recta y las rodillas algo dobladas.',
                'Aprieta el abdomen para proteger la zona lumbar.',
                'Lleva la barra hacia el ombligo.',
                'Baja despacio sin redondear la espalda.',
            ],
        ],
        'Remo con mancuerna' => [
            'material' => 'mancuernas',
            'referencia' => 0.70,
            'secundarios' => ['Bíceps', 'Antebrazo'],
            'tecnica' => [
                'Apoya una rodilla y una mano en el banco.',
                'Espalda recta, paralela al suelo.',
                'Lleva el codo hacia la cadera.',
                'Baja hasta estirar el brazo sin girar el tronco.',
            ],
        ],
        'Jalón al pecho' => [
            'material' => 'polea',
            'referencia' => 1.30,
            'secundarios' => ['Bíceps'],
            'tecnica' => [
                'Sujeta bien los muslos bajo el rodillo.',
                'Agarre algo más abierto que los hombros.',
                'Lleva la barra a la parte alta del pecho.',
                'Sube despacio hasta estirar los brazos.',
            ],
        ],
        'Remo en polea baja' => [
            'material' => 'polea',
            'referencia' => 1.35,
            'secundarios' => ['Bíceps'],
            'tecnica' => [
                'Siéntate con la espalda recta y las rodillas algo dobladas.',
                'Lleva el agarre hacia el abdomen.',
                'Junta las escápulas un segundo.',
                'Estira los brazos sin echar el tronco adelante.',
            ],
        ],
        'Pullover en polea' => [
            'material' => 'polea',
            'referencia' => 0.95,
            'secundarios' => ['Tríceps'],
            'tecnica' => [
                'De pie frente a la polea alta, tronco algo inclinado.',
                'Brazos casi rectos durante todo el recorrido.',
                'Lleva la barra hasta los muslos.',
                'Sube despacio hasta la altura de los ojos.',
            ],
        ],
        'Encogimientos con mancuernas' => [
            'material' => 'mancuernas',
            'secundarios' => ['Antebrazo'],
            'tecnica' => [
                'De pie, con una mancuerna en cada mano.',
                'Sube los hombros hacia las orejas, en línea recta.',
                'Aguanta un segundo arriba.',
                'Baja despacio, sin girar los hombros.',
            ],
        ],
        'Remo en máquina de discos' => [
            'material' => 'discos',
            'referencia' => 1.70,
            'secundarios' => ['Bíceps'],
            'tecnica' => [
                'Apoya el pecho en el respaldo.',
                'Coge las asas con los brazos estirados.',
                'Tira llevando los codos hacia atrás.',
                'Vuelve despacio sin despegar el pecho.',
            ],
        ],
    ],

    'Espalda baja' => [
        'Peso muerto' => [
            'material' => 'barra',
            'referencia' => 2.45,
            'secundarios' => ['Glúteo', 'Femoral', 'Espalda alta', 'Antebrazo'],
            'tecnica' => [
                'Pies bajo la barra, separados como la cadera.',
                'Espalda recta y abdomen apretado antes de tirar.',
                'Empuja el suelo con las piernas y sube la barra pegada al cuerpo.',
                'Baja llevando la cadera atrás, sin redondear la espalda.',
            ],
        ],
        'Buenos días' => [
            'material' => 'barra',
            'secundarios' => ['Femoral', 'Glúteo'],
            'tecnica' => [
                'Empieza con poco peso y la barra sobre los trapecios.',
                'Rodillas algo dobladas y abdomen apretado.',
                'Lleva la cadera atrás hasta notar los femorales.',
                'Sube empujando la cadera hacia delante.',
            ],
        ],
        'Superman' => [
            'material' => 'sin_maquina',
            'secundarios' => ['Glúteo'],
            'tecnica' => [
                'Túmbate boca abajo con los brazos estirados delante.',
                'Levanta a la vez brazos y piernas.',
                'Aguanta dos segundos mirando al suelo.',
                'Baja despacio y repite.',
            ],
        ],
        'Hiperextensiones en máquina' => [
            'material' => 'guiada',
            'secundarios' => ['Glúteo', 'Femoral'],
            'tecnica' => [
                'Ajusta el apoyo justo por debajo de la cadera.',
                'Baja el tronco con la espalda recta.',
                'Sube hasta quedar alineado con las piernas.',
                'No te eches hacia atrás al llegar arriba.',
            ],
        ],
    ],

    'Tríceps' => [
        'Fondos' => [
            'material' => 'sin_maquina',
            'referencia' => 1.95,
            'peso_corporal' => true,
            'secundarios' => ['Pecho', 'Hombros'],
            'tecnica' => [
                'Sujétate en las paralelas con los brazos estirados.',
                'Tronco recto y codos hacia atrás.',
                'Baja hasta que el codo forme un ángulo recto.',
                'Sube sin encoger los hombros.',
            ],
        ],
        'Press francés' => [
            'material' => 'barra',
            'referencia' => 0.70,
            'secundarios' => [],
            'tecnica' => [
                'Túmbate con la barra sobre el pecho y los brazos estirados.',
                'Dobla los codos y baja la barra hacia la frente.',
                'Mantén los codos quietos y cerrados.',
                'Estira los brazos sin mover los hombros.',
            ],
        ],
        'Press cerrado' => [
            'material' => 'barra',
            'referencia' => 1.50,
            'secundarios' => ['Pecho', 'Hombros'],
            'tecnica' => [
                'Túmbate como en el press banca.',
                'Agarra la barra a la anchura de los hombros.',
                'Baja con los codos pegados al cuerpo.',
                'Empuja hasta estirar los brazos.',
            ],
        ],
        'Extensión tras nuca' => [
            'material' => 'mancuernas',
            'secundarios' => [],
            'tecnica' => [
                'Coge una mancuerna con las dos manos sobre la cabeza.',
                'Baja por detrás de la nuca doblando los codos.',
                'Codos apuntando al techo y abdomen apretado.',
                'Sube hasta estirar los brazos.',
            ],
        ],
        'Patada de tríceps' => [
            'material' => 'mancuernas',
            'secundarios' => [],
            'tecnica' => [
                'Inclina el tronco con la espalda recta.',
                'Pega el codo al costado, a la altura de la espalda.',
                'Estira el brazo hacia atrás.',
                'Vuelve despacio sin bajar el codo.',
            ],
        ],
        'Extensión en polea' => [
            'material' => 'polea',
            'referencia' => 0.95,
            'secundarios' => [],
            'tecnica' => [
                'De pie frente a la polea alta.',
                'Codos pegados al cuerpo.',
                'Empuja hacia abajo hasta estirar los brazos.',
                'Sube despacio hasta el ángulo recto.',
            ],
        ],
    ],

    'Bíceps' => [
        'Curl con barra' => [
            'material' => 'barra',
            'referencia' => 0.80,
            'secundarios' => ['Antebrazo'],
            'tecnica' => [
                'De pie, con agarre a la anchura de los hombros.',
                'Codos pegados al cuerpo.',
                'Sube la barra sin balancear el tronco.',
                'Baja despacio hasta casi estirar los brazos.',
            ],
        ],
        'Curl con mancuernas' => [
            'material' => 'mancuernas',
            'referencia' => 0.40,
            'secundarios' => ['Antebrazo'],
            'tecnica' => [
                'De pie o sentado, con los brazos a los lados.',
                'Gira la palma hacia arriba mientras subes.',
                'Aprieta un segundo arriba.',
                'Baja despacio sin mover el codo.',
            ],
        ],
        'Curl martillo' => [
            'material' => 'mancuernas',
            'referencia' => 0.40,
            'secundarios' => ['Antebrazo'],
            'tecnica' => [
                'Coge las mancuernas con las palmas enfrentadas.',
                'Codos quietos junto al cuerpo.',
                'Sube sin girar la muñeca.',
                'Baja despacio y controlando.',
            ],
        ],
        'Curl concentrado' => [
            'material' => 'mancuernas',
            'secundarios' => [],
            'tecnica' => [
                'Sentado, apoya el codo en la cara interna del muslo.',
                'Empieza con el brazo estirado.',
                'Sube la mancuerna hacia el hombro.',
                'Baja despacio sin despegar el codo.',
            ],
        ],
        'Curl en polea' => [
            'material' => 'polea',
            'referencia' => 0.85,
            'secundarios' => ['Antebrazo'],
            'tecnica' => [
                'Polea baja y un paso atrás.',
                'Codos pegados al cuerpo.',
                'Sube la barra hasta el pecho.',
                'Baja despacio, manteniendo la tensión.',
            ],
        ],
        'Curl en máquina' => [
            'material' => 'guiada',
            'referencia' => 0.95,
            'secundarios' => [],
            'tecnica' => [
                'Ajusta el asiento para apoyar bien los brazos.',
                'Alinea el codo con el eje de la máquina.',
                'Sube hasta apretar el bíceps.',
                'Baja sin dejar caer el peso.',
            ],
        ],
    ],

    'Antebrazo' => [
        'Curl de muñeca' => [
            'material' => 'mancuernas',
            'secundarios' => [],
            'tecnica' => [
                'Sentado, apoya los antebrazos en los muslos.',
                'Palmas hacia arriba y muñecas por fuera de las rodillas.',
                'Sube solo con la muñeca.',
                'Baja despacio hasta estirar.',
            ],
        ],
        'Curl inverso con barra' => [
            'material' => 'barra',
            'secundarios' => ['Bíceps'],
            'tecnica' => [
                'Agarra la barra con las palmas hacia abajo.',
                'Codos pegados al cuerpo y muñecas rectas.',
                'Sube hasta la altura del pecho.',
                'Baja despacio.',
            ],
        ],
        'Paseo del granjero' => [
            'material' => 'mancuernas',
            'secundarios' => ['Espalda alta', 'Abdomen'],
            'tecnica' => [
                'Coge una mancuerna pesada en cada mano.',
                'Hombros atrás y abdomen apretado.',
                'Camina con pasos cortos y firmes.',
                'Déjalas en el suelo doblando las piernas.',
            ],
        ],
    ],

    'Hombros' => [
        'Press militar' => [
            'material' => 'barra',
            'referencia' => 1.00,
            'secundarios' => ['Tríceps', 'Abdomen'],
            'tecnica' => [
                'De pie, con la barra a la altura de las clavículas.',
                'Aprieta glúteos y abdomen.',
                'Empuja la barra por encima de la cabeza.',
                'Baja controlando sin arquear la espalda.',
            ],
        ],
        'Press de hombro con mancuernas' => [
            'material' => 'mancuernas',
            'referencia' => 0.50,
            'secundarios' => ['Tríceps'],
            'tecnica' => [
                'Sentado, con la espalda apoyada en el respaldo.',
                'Mancuernas a la altura de las orejas.',
                'Empuja hacia arriba sin chocarlas.',
                'Baja despacio hasta la posición inicial.',
            ],
        ],
        'Elevaciones laterales' => [
            'material' => 'mancuernas',
            'referencia' => 0.30,
            'secundarios' => [],
            'tecnica' => [
                'De pie, con los codos algo doblados.',
                'Sube los brazos hacia los lados.',
                'Para a la altura de los hombros.',
                'Baja despacio sin balancearte.',
            ],
        ],
        'Elevaciones frontales' => [
            'material' => 'mancuernas',
            'secundarios' => ['Pecho'],
            'tecnica' => [
                'De pie, con las mancuernas delante de los muslos.',
                'Sube un brazo al frente hasta la altura del hombro.',
                'Tronco quieto y abdomen apretado.',
                'Baja despacio y cambia de brazo.',
            ],
        ],
        'Pájaros con mancuernas' => [
            'material' => 'mancuernas',
            'secundarios' => ['Espalda alta'],
            'tecnica' => [
                'Inclina el tronco con la espalda recta.',
                'Brazos colgando y codos algo doblados.',
                'Abre los brazos hacia los lados.',
                'Baja despacio sin tirar con impulso.',
            ],
        ],
        'Face pull' => [
            'material' => 'polea',
            'secundarios' => ['Espalda alta'],
            'tecnica' => [
                'Pon la cuerda en la polea, a la altura de la cara.',
                'Da un paso atrás con los brazos estirados.',
                'Tira hacia la cara separando las manos.',
                'Vuelve despacio sin adelantar los hombros.',
            ],
        ],
        'Flexiones en pica' => [
            'material' => 'sin_maquina',
            'secundarios' => ['Tríceps'],
            'tecnica' => [
                'Manos en el suelo y cadera arriba, en forma de V invertida.',
                'Mira hacia los pies.',
                'Baja la cabeza hacia el suelo, por delante de las manos.',
                'Empuja hasta estirar los brazos.',
            ],
        ],
        'Press de hombro en máquina' => [
            'material' => 'guiada',
            'referencia' => 1.30,
            'secundarios' => ['Tríceps'],
            'tecnica' => [
                'Ajusta el asiento: las asas a la altura de los hombros.',
                'Espalda pegada al respaldo.',
                'Empuja hacia arriba sin encoger los hombros.',
                'Baja despacio y controlando.',
            ],
        ],
    ],

    'Abdomen' => [
        'Plancha' => [
            'material' => 'sin_maquina',
            'secundarios' => ['Hombros', 'Glúteo'],
            'tecnica' => [
                'Apoya los antebrazos, con los codos bajo los hombros.',
                'Cuerpo recto de la cabeza a los talones.',
                'Aprieta abdomen y glúteos.',
                'Aguanta respirando sin hundir la cadera.',
            ],
        ],
        'Plancha lateral' => [
            'material' => 'sin_maquina',
            'secundarios' => ['Glúteo', 'Hombros'],
            'tecnica' => [
                'Túmbate de lado, con el codo bajo el hombro.',
                'Sube la cadera hasta alinear el cuerpo.',
                'Aguanta sin dejar caer la cadera.',
                'Cambia de lado.',
            ],
        ],
        'Crunch' => [
            'material' => 'sin_maquina',
            'secundarios' => [],
            'tecnica' => [
                'Túmbate boca arriba con las rodillas dobladas.',
                'Manos en las sienes, sin tirar del cuello.',
                'Despega los hombros del suelo.',
                'Baja despacio sin apoyar del todo.',
            ],
        ],
        'Elevación de piernas' => [
            'material' => 'sin_maquina',
            'secundarios' => [],
            'tecnica' => [
                'Túmbate boca arriba con las manos bajo los glúteos.',
                'Pega la zona lumbar al suelo.',
                'Sube las piernas juntas hasta la vertical.',
                'Baja despacio sin tocar el suelo.',
            ],
        ],
        'Giros rusos' => [
            'material' => 'sin_maquina',
            'secundarios' => [],
            'tecnica' => [
                'Sentado, con las rodillas dobladas y el tronco algo atrás.',
                'Espalda recta y abdomen apretado.',
                'Gira el tronco de un lado a otro.',
                'Mueve los hombros, no solo los brazos.',
            ],
        ],
        'Crunch en polea' => [
            'material' => 'polea',
            'secundarios' => [],
            'tecnica' => [
                'De rodillas frente a la polea alta, con la cuerda junto a la cabeza.',
                'Deja la cadera quieta.',
                'Enrolla el tronco llevando los codos a los muslos.',
                'Sube despacio sin tirar con los brazos.',
            ],
        ],
    ],

    'Cuádriceps' => [
        'Sentadilla con barra' => [
            'material' => 'barra',
            'referencia' => 2.10,
            'secundarios' => ['Glúteo', 'Femoral', 'Espalda baja'],
            'tecnica' => [
                'Barra sobre los trapecios y pies a la anchura de los hombros.',
                'Aprieta el abdomen antes de bajar.',
                'Baja con las rodillas en la dirección de los pies.',
                'Sube empujando con todo el pie, sin redondear la espalda.',
            ],
        ],
        'Sentadilla' => [
            'material' => 'sin_maquina',
            'secundarios' => ['Glúteo'],
            'tecnica' => [
                'Pies a la anchura de los hombros.',
                'Lleva la cadera atrás, como si te sentaras.',
                'Baja hasta que los muslos queden paralelos al suelo.',
                'Sube sin que las rodillas se vayan hacia dentro.',
            ],
        ],
        'Sentadilla goblet' => [
            'material' => 'mancuernas',
            'secundarios' => ['Glúteo', 'Abdomen'],
            'tecnica' => [
                'Sujeta una mancuerna en vertical pegada al pecho.',
                'Pies algo más abiertos que los hombros.',
                'Baja con los codos por dentro de las rodillas.',
                'Sube con el tronco recto.',
            ],
        ],
        'Zancadas con mancuernas' => [
            'material' => 'mancuernas',
            'secundarios' => ['Glúteo', 'Femoral'],
            'tecnica' => [
                'De pie, con una mancuerna en cada mano.',
                'Da un paso largo hacia delante.',
                'Baja hasta que la rodilla de atrás casi toque el suelo.',
                'Empuja con el pie de delante para volver.',
            ],
        ],
        'Sentadilla búlgara' => [
            'material' => 'mancuernas',
            'secundarios' => ['Glúteo', 'Femoral'],
            'tecnica' => [
                'Apoya el empeine del pie de atrás en un banco.',
                'Reparte el peso sobre la pierna de delante.',
                'Baja recto hasta que el muslo quede paralelo al suelo.',
                'Sube empujando con el talón.',
            ],
        ],
        'Prensa' => [
            'material' => 'discos',
            'referencia' => 3.85,
            'secundarios' => ['Glúteo', 'Femoral'],
            'tecnica' => [
                'Pies a la anchura de los hombros en la plataforma.',
                'Espalda y cadera pegadas al respaldo.',
                'Baja hasta el ángulo recto sin despegar la cadera.',
                'Empuja sin bloquear las rodillas arriba.',
            ],
        ],
        'Sentadilla hack' => [
            'material' => 'discos',
            'secundarios' => ['Glúteo'],
            'tecnica' => [
                'Apoya la espalda y los hombros en la máquina.',
                'Pies a la anchura de los hombros.',
                'Baja controlando hasta que los muslos queden paralelos a la plataforma.',
                'Sube sin bloquear las rodillas.',
            ],
        ],
        'Extensión de cuádriceps' => [
            'material' => 'guiada',
            'referencia' => 1.65,
            'secundarios' => [],
            'tecnica' => [
                'Alinea la rodilla con el eje de la máquina.',
                'Rodillo sobre los tobillos.',
                'Estira las piernas y aprieta un segundo.',
                'Baja despacio sin dejar caer el peso.',
            ],
        ],
    ],

    'Glúteo' => [
        'Hip thrust' => [
            'material' => 'barra',
            'referencia' => 2.55,
            'secundarios' => ['Femoral'],
            'tecnica' => [
                'Apoya las escápulas en el banco y la barra en la cadera.',
                'Pies a la anchura de la cadera, con las tibias verticales arriba.',
                'Sube la cadera hasta alinear tronco y muslos.',
                'Aprieta el glúteo un segundo y baja despacio.',
            ],
        ],
        'Puente de glúteo' => [
            'material' => 'sin_maquina',
            'secundarios' => ['Femoral'],
            'tecnica' => [
                'Túmbate boca arriba con las rodillas dobladas.',
                'Empuja con los talones y sube la cadera.',
                'Aprieta el glúteo arriba sin arquear la espalda.',
                'Baja despacio sin apoyar del todo.',
            ],
        ],
        'Subida al cajón con mancuernas' => [
            'material' => 'mancuernas',
            'secundarios' => ['Cuádriceps', 'Femoral'],
            'tecnica' => [
                'Apoya todo el pie en un cajón estable.',
                'Inclina un poco el tronco hacia delante.',
                'Sube empujando con la pierna de arriba.',
                'Baja despacio sin dejarte caer.',
            ],
        ],
        'Patada en polea' => [
            'material' => 'polea',
            'secundarios' => ['Femoral'],
            'tecnica' => [
                'Engancha la tobillera a la polea baja.',
                'Sujétate e inclina un poco el tronco.',
                'Lleva la pierna atrás sin arquear la espalda.',
                'Vuelve despacio, manteniendo la tensión.',
            ],
        ],
        'Abducción en máquina' => [
            'material' => 'guiada',
            'secundarios' => [],
            'tecnica' => [
                'Siéntate con la espalda apoyada.',
                'Rodillas contra las almohadillas.',
                'Abre las piernas y aguanta un segundo.',
                'Cierra despacio sin que choquen las placas.',
            ],
        ],
    ],

    'Femoral' => [
        'Peso muerto rumano' => [
            'material' => 'barra',
            'referencia' => 2.00,
            'secundarios' => ['Glúteo', 'Espalda baja'],
            'tecnica' => [
                'De pie, con la barra pegada a los muslos.',
                'Rodillas algo dobladas y quietas.',
                'Lleva la cadera atrás y baja con la espalda recta.',
                'Sube cuando notes el estiramiento de los femorales.',
            ],
        ],
        'Peso muerto rumano con mancuernas' => [
            'material' => 'mancuernas',
            'secundarios' => ['Glúteo', 'Espalda baja'],
            'tecnica' => [
                'De pie, con las mancuernas delante de los muslos.',
                'Lleva la cadera atrás con la espalda recta.',
                'Baja las mancuernas pegadas a las piernas.',
                'Sube apretando el glúteo.',
            ],
        ],
        'Curl nórdico' => [
            'material' => 'sin_maquina',
            'secundarios' => ['Gemelos'],
            'tecnica' => [
                'De rodillas, con los tobillos bien sujetos.',
                'Cuerpo recto de las rodillas a la cabeza.',
                'Déjate caer hacia delante lo más despacio que puedas.',
                'Frena con las manos y ayúdate para subir.',
            ],
        ],
        'Curl femoral tumbado' => [
            'material' => 'guiada',
            'referencia' => 1.10,
            'secundarios' => ['Gemelos'],
            'tecnica' => [
                'Túmbate boca abajo, con las rodillas fuera del banco.',
                'Rodillo justo por encima de los talones.',
                'Lleva los talones hacia el glúteo.',
                'Baja despacio sin levantar la cadera.',
            ],
        ],
        'Curl femoral sentado' => [
            'material' => 'guiada',
            'referencia' => 1.35,
            'secundarios' => ['Gemelos'],
            'tecnica' => [
                'Alinea la rodilla con el eje de la máquina.',
                'Sujeta bien los muslos con la almohadilla.',
                'Lleva los talones hacia abajo y atrás.',
                'Vuelve despacio hasta casi estirar.',
            ],
        ],
    ],

    'Gemelos' => [
        'Elevación de talones' => [
            'material' => 'sin_maquina',
            'secundarios' => [],
            'tecnica' => [
                'Apoya la punta de los pies en un escalón.',
                'Sube los talones todo lo que puedas.',
                'Aguanta un segundo arriba.',
                'Baja hasta notar el estiramiento.',
            ],
        ],
        'Talones con mancuerna' => [
            'material' => 'mancuernas',
            'secundarios' => [],
            'tecnica' => [
                'Mancuerna en una mano y la otra apoyada en la pared.',
                'Punta del pie en un escalón.',
                'Sube el talón y aguanta un segundo.',
                'Baja despacio y cambia de pierna.',
            ],
        ],
        'Gemelo en máquina' => [
            'material' => 'guiada',
            'secundarios' => [],
            'tecnica' => [
                'Hombros bajo las almohadillas y punta de los pies apoyada.',
                'Rodillas casi estiradas, sin bloquear.',
                'Sube los talones todo lo que puedas.',
                'Baja despacio hasta estirar.',
            ],
        ],
        'Gemelo sentado' => [
            'material' => 'discos',
            'secundarios' => [],
            'tecnica' => [
                'Siéntate con la almohadilla sobre los muslos.',
                'Apoya la punta de los pies en la plataforma.',
                'Quita el seguro y baja los talones.',
                'Sube apretando un segundo arriba.',
            ],
        ],
        'Gemelo en prensa' => [
            'material' => 'discos',
            'secundarios' => [],
            'tecnica' => [
                'Apoya solo la punta de los pies en la plataforma.',
                'Piernas casi estiradas y seguros de la máquina puestos.',
                'Empuja la plataforma con la punta.',
                'Vuelve despacio hasta notar el estiramiento.',
            ],
        ],
    ],
];
