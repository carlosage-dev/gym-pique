# De dónde salen los cálculos de Pique

Aquí está el origen de cada fórmula y cada número que usa la app. Separa lo que tiene una
fuente detrás de lo que es una decisión nuestra, para no confundir una cosa con otra.

Las webs se consultaron el 30 de diciembre de 2026.

## Resumen

| Qué | De dónde sale | Dónde está en el código |
|---|---|---|
| RM estimado | Fórmula de Epley | `app/Services/Fuerza.php`, constante `RM` |
| Contar 12 repeticiones como máximo | Decisión nuestra, apoyada en estudios | `app/Services/Fuerza.php`, constante `RM` |
| Nivel avanzado de cada ejercicio (100 %) | Tablas de Strength Level | `database/catalogo/ejercicios.php`, campo `referencia` |
| Sugerir subir el peso | Recomendación del ACSM, adaptada | `entreno.js`, `pesoRecomendado` y `salto` |
| Zonas del hexágono, racha y duración | Decisiones nuestras | `app/Services/Fuerza.php`, `app/Services/Constancia.php`, `rutina.js` |
| Comparación y ranking con amigos | Decisiones nuestras | `app/Services/Fuerza.php`, `FuerzaZonas.vue`, `AmigoController` |
| Tarjetas y logros de constancia | Decisiones nuestras | `app/Services/Tarjetas.php`, `app/Services/Constancia.php`, `resources/js/tarjetas/` |
| Técnica de los ejercicios | Sin fuente: redactada para la app | `database/catalogo/ejercicios.php` |

## 1. RM estimado (repetición máxima)

El RM es el peso que podrías levantar una sola vez. Se estima con la **fórmula de Epley**:

```
RM = carga × (1 + repeticiones / 30)
```

Ejemplo: 70 kg × 10 repeticiones → 70 × (1 + 10/30) = **93,3 kg**.

**Origen.** La publicó Boyd Epley en 1985. No nació de un estudio científico, sino de una tabla
de pesos de un manual de entrenamiento de la Universidad de Nebraska. Aun así, es una de las más usadas [1].

**Cuánto acierta.**

- Reynolds, Gordon y Robergs (2006) concluyen que no se deben usar más de 10 repeticiones para estimar el RM. Lo que mejor lo predice son series de 5 [2].
- Mayhew y otros (2008) vieron, en press banca y con mujeres, que estas fórmulas aciertan más con menos de 10 repeticiones [3].
- En algunos casos, la diferencia con el RM real llega al 10 % o más [4].

**Cómo lo aplicamos.**

- *Con una repetición no se estima nada*: el RM es la propia carga.
- *Por encima de 12 repeticiones se cuentan 12.* Es una **decisión nuestra**: los estudios ponen el límite en 10, pero mucha gente entrena a 12. Así esas series cuentan sin inflar el resultado.
- *En dominadas y fondos la carga incluye tu peso corporal*, porque también lo levantas.
- *No se usan la estatura, la edad ni el sexo.* En el estudio de Reynolds, añadirlos no mejoraba la estimación [2].

## 2. Hexágono de fuerza

```
porcentaje = RM / (peso corporal × referencia) × 100
```

La **referencia** es el RM de nivel avanzado, en veces el peso corporal. Ejemplo: con 80 kg de peso
y un RM de 93,3 kg en press banca → 93,3 / (80 × 1,55) = **75 %**.

Cada zona se queda con el ejercicio de mayor porcentaje de los últimos 90 días.

**Fuente de las referencias.** Las tablas de [Strength Level](https://strengthlevel.com), hechas con las
marcas que apuntan sus usuarios (el press inclinado, por ejemplo, con más de dos millones). Usamos la columna *Advanced*.

**Cómo se calculó cada una.** Se divide la marca avanzada entre el peso corporal y se redondea a 0,05:

- **Entre 80 kg** cuando la web da la tabla por peso corporal.
- **Entre 82 kg** cuando solo da la media general. Esos 82 kg son una deducción nuestra: en press banca la media general es 127 kg, que cae entre los 124 kg de quien pesa 80 y los 130 de quien pesa 85.

| Zona | Ejercicio en Pique | En Strength Level | Cálculo | Referencia |
|---|---|---|---|---|
| Pecho | Press banca | [Bench Press](https://strengthlevel.com/strength-standards/male/kg) | 124 ÷ 80 = 1,55 | **1,55** |
| Pecho | Press inclinado con barra | [Incline Bench Press](https://strengthlevel.com/strength-standards/incline-bench-press/kg) | 114 ÷ 82 = 1,39 | **1,40** |
| Pecho | Press banca con mancuernas | [Dumbbell Bench Press](https://strengthlevel.com/strength-standards/dumbbell-bench-press/kg) | 53 ÷ 82 = 0,65 | **0,65** |
| Pecho | Press inclinado con mancuernas | [Incline Dumbbell Bench Press](https://strengthlevel.com/strength-standards/shoulder-press-vs-incline-dumbbell-bench-press/kg) | 50 ÷ 82 = 0,61 | **0,60** |
| Pecho | Press de pecho en máquina de discos | [Chest Press](https://strengthlevel.com/strength-standards/chest-press/kg) | 121 ÷ 82 = 1,48 | **1,50** |
| Espalda | Dominadas | [Pull Ups](https://strengthlevel.com/strength-standards/pull-ups/kg) | (82 + 52) ÷ 82 = 1,63 | **1,65** |
| Espalda | Remo con barra | [Bent Over Row](https://strengthlevel.com/strength-standards/male/kg) | 114 ÷ 80 = 1,43 | **1,40** |
| Espalda | Remo con mancuerna | [Dumbbell Row](https://strengthlevel.com/strength-standards/hammer-curl-vs-dumbbell-row/kg) | 59 ÷ 82 = 0,72 | **0,70** |
| Espalda | Jalón al pecho | [Lat Pulldown](https://strengthlevel.com/strength-standards/lat-pulldown/kg) | 107 ÷ 82 = 1,30 | **1,30** |
| Espalda | Remo en polea baja | [Seated Cable Row](https://strengthlevel.com/strength-standards/seated-cable-row/kg) | 112 ÷ 82 = 1,37 | **1,35** |
| Espalda | Pullover en polea | [Straight Arm Pulldown](https://strengthlevel.com/strength-standards/seated-cable-row-vs-straight-arm-pulldown/kg) | 77 ÷ 82 = 0,94 | **0,95** |
| Espalda | Remo en máquina de discos | [Machine Row](https://strengthlevel.com/strength-standards/machine-bicep-curl-vs-machine-row/kg) | 141 ÷ 82 = 1,72 | **1,70** |
| Espalda | Peso muerto | [Deadlift](https://strengthlevel.com/strength-standards/male/kg) | 196 ÷ 80 = 2,45 | **2,45** |
| Hombro | Press militar | [Shoulder Press](https://strengthlevel.com/strength-standards/male/kg) | 81 ÷ 80 = 1,01 | **1,00** |
| Hombro | Press de hombro con mancuernas | [Dumbbell Shoulder Press](https://strengthlevel.com/strength-standards/dumbbell-shoulder-press/kg) | 42 ÷ 82 = 0,51 | **0,50** |
| Hombro | Elevaciones laterales | [Dumbbell Lateral Raise](https://strengthlevel.com/strength-standards/dumbbell-shoulder-press-vs-dumbbell-lateral-raise/kg) | 24 ÷ 82 = 0,29 | **0,30** |
| Hombro | Press de hombro en máquina | [Machine Shoulder Press](https://strengthlevel.com/strength-standards/machine-shoulder-press-vs-shoulder-press/kg) | 108 ÷ 82 = 1,32 | **1,30** |
| Bíceps | Curl con barra | [Barbell Curl](https://strengthlevel.com/strength-standards/male/kg) | 63 ÷ 80 = 0,79 | **0,80** |
| Bíceps | Curl con mancuernas | [Dumbbell Curl](https://strengthlevel.com/strength-standards/hammer-curl-vs-dumbbell-curl/kg) | 31 ÷ 82 = 0,38 | **0,40** |
| Bíceps | Curl martillo | [Hammer Curl](https://strengthlevel.com/strength-standards/hammer-curl/kg) | 32 ÷ 82 = 0,39 | **0,40** |
| Bíceps | Curl en polea | [Cable Bicep Curl](https://strengthlevel.com/strength-standards/cable-bicep-curl/kg) | 71 ÷ 82 = 0,87 | **0,85** |
| Bíceps | Curl en máquina | [Machine Bicep Curl](https://strengthlevel.com/strength-standards/machine-bicep-curl/kg) | 78 ÷ 82 = 0,95 | **0,95** |
| Tríceps | Fondos | [Dips](https://strengthlevel.com/strength-standards/dips/kg) | (82 + 78) ÷ 82 = 1,95 | **1,95** |
| Tríceps | Press francés | [Lying Tricep Extension](https://strengthlevel.com/strength-standards/lying-tricep-extension/kg) | 59 ÷ 82 = 0,72 | **0,70** |
| Tríceps | Press cerrado | [Close Grip Bench Press](https://strengthlevel.com/strength-standards/close-grip-bench-press-vs-tricep-extension/kg) | 123 ÷ 82 = 1,50 | **1,50** |
| Tríceps | Extensión en polea | [Tricep Pushdown](https://strengthlevel.com/strength-standards/tricep-pushdown/kg) | 79 ÷ 82 = 0,96 | **0,95** |
| Pierna | Sentadilla con barra | [Squat](https://strengthlevel.com/strength-standards/male/kg) | 168 ÷ 80 = 2,10 | **2,10** |
| Pierna | Prensa | [Sled Leg Press](https://strengthlevel.com/strength-standards/sled-leg-press/kg) | 316 ÷ 82 = 3,85 | **3,85** |
| Pierna | Extensión de cuádriceps | [Leg Extension](https://strengthlevel.com/strength-standards/leg-extension/kg) | 137 ÷ 82 = 1,67 | **1,65** |
| Pierna | Hip thrust | [Hip Thrust](https://strengthlevel.com/strength-standards/hip-thrust-vs-sled-leg-press/kg) | 208 ÷ 82 = 2,54 | **2,55** |
| Pierna | Peso muerto rumano | [Romanian Deadlift](https://strengthlevel.com/strength-standards/romanian-deadlift/kg) | 164 ÷ 82 = 2,00 | **2,00** |
| Pierna | Curl femoral tumbado | [Lying Leg Curl](https://strengthlevel.com/strength-standards/lying-leg-curl/kg) | 89 ÷ 82 = 1,09 | **1,10** |
| Pierna | Curl femoral sentado | [Seated Leg Curl](https://strengthlevel.com/strength-standards/seated-leg-curl/kg) | 110 ÷ 82 = 1,34 | **1,35** |

**Qué hay que saber al leerlo.**

- **La escala es la misma para todos.** Las tablas elegidas son las de hombres y Pique no pregunta el sexo. Es una decisión de Carlos: el peso es el peso, y así cualquiera se puede picar con cualquiera.
- Son marcas que apuntan los propios usuarios de la web, no un estudio con pruebas controladas.
- La web actualiza las tablas, así que los números pueden variar un poco con el tiempo.
- En los ejercicios con mancuernas, el peso es el de **cada** mancuerna.
- Las máquinas de cada gimnasio son distintas. En ellas, el porcentaje es más orientativo.
- Los otros 41 ejercicios no tienen referencia: tienen gráfica, pero no cuentan en el hexágono.

## 3. Sugerencia de subir peso

**Fuente.** El Colegio Americano de Medicina del Deporte (ACSM) recomienda subir la carga entre un
**2 y un 10 %** cuando puedes hacer una o dos repeticiones más de las que buscabas [5].

**Cómo lo aplicamos.** La app lo sugiere si en **todas** las series de la última vez llegaste a 12
repeticiones, o a tu objetivo si es mayor. Las 12 salen del prototipo de Carlos.

**Cuánto sube.** Es una **decisión nuestra**, según los pesos que suele haber en un gimnasio:

| Material | Subida |
|---|---|
| Mancuernas de menos de 10 kg | 1 kg |
| Mancuernas de 10 kg o más | 2 kg, o 2,5 kg si el peso no es par |
| Máquina de discos | 5 kg, y 10 kg a partir de 100 kg |
| Barra, poleas y máquinas guiadas | 2,5 kg, y 5 kg a partir de 40 kg |

Con pesos pequeños la subida pasa del 10 % (de 8 a 9 kg es un 13 %), porque no hay mancuernas intermedias.

## 4. Decisiones nuestras, sin fuente

- **Zonas del hexágono.** Espalda junta la alta y la baja. Pierna junta cuádriceps, glúteo y femoral; los gemelos no cuentan. Tampoco antebrazo ni abdomen.
- **Racha.** Entrenos seguidos sin saltarte un día de tu rutina actual. Los descansos no la cortan; siete días sin entrenar, sí. La semana de descanso también la salva.
- **Semana de descanso.** Una cada 90 días. Se gasta sola con el primer fallo y perdona los de los siete días siguientes. Los días que faltas no suman para las tarjetas: la cuenta se para, no vuelve a cero.
- **«Vas ganando 4 a 2».** Se cuenta en cuántas zonas tiene cada uno el porcentaje más alto. Una zona sin datos vale 0 y los empates no suman a nadie.
- **Ranking por ejercicio.** La mejor marca de cada uno en 90 días, según el ejercicio:
  - *Con pesas*: el RM estimado en kilos, sin mirar lo que pesa cada uno.
  - *Dominadas y fondos*: el RM dividido entre el peso corporal. Con 80 kg de peso y 8 dominadas sin lastre → 80 × (1 + 8/30) = 101,3 kg; 101,3 / 80 = **1,27 veces su peso**. En kilos ganaría casi siempre quien más pesa, porque su cuerpo ya cuenta como carga.
  - *Si nadie ha usado peso* (flexiones, por ejemplo): las repeticiones de la mejor serie.
- **Qué ve un amigo de ti.** Tu nombre, tu racha, el porcentaje de cada zona y tu mejor marca en cada ejercicio. Tu peso, tu estatura y tu fecha de nacimiento no se envían. Ojo con el peso: quien haga la cuenta puede calcularlo aproximado, porque ve tus kilos y tu porcentaje (95 kg de RM en press banca y un 70 % en pecho → 95 / (0,70 × 1,55) = 88 kg). El email solo aparece en la solicitud que envías, para que sepan quién eres.
- **Logros de constancia.** Días desde el primer entreno de la racha actual, sin saltarse ningún día de la rutina: 14 (2 semanas), 28 (4 semanas), 90 (3 meses), 180 (6 meses) y 365 (1 año). Quien empieza un lunes cumple las 2 semanas el lunes 14 días después. Un logro conseguido se guarda y ya no se pierde.
- **Tarjetas del ranking.** 25 dibujos originales, hechos para la app: no copian personajes, marcas ni personas reales. 14 son gratis, 4 se ganan con 2 semanas, 4 con 4 semanas y las tres últimas con 3 meses, 6 meses y 1 año. El martillo de *Runas* sigue la forma de los amuletos vikingos y las letras son del alfabeto rúnico antiguo; la fórmula de *Molécula* es la de la creatina (C₄H₉N₃O₂).
- **Entreno en curso.** El de anoche sigue abierto si la última serie es de hace menos de 3 horas.
- **Duración aproximada del día.** 40 segundos por serie, más los descansos planificados.
- **Valores al añadir un ejercicio.** 3 series de 10, con 1:30 entre series y 2:00 entre ejercicios.
- **Técnica y músculos secundarios de los 74 ejercicios.** Los redactó Claude con conocimientos generales, sin copiar de ninguna web y sin revisión de un profesional. Conviene que los revise alguien que sepa.

## 5. Otros recursos

- **Tipografías**: [Barlow Condensed](https://fonts.bunny.net/family/barlow-condensed) e Inter, con licencia libre OFL 1.1, descargadas de Bunny Fonts.
- **Render**: [render.yaml](https://render.com/docs/blueprint-spec), [plan gratis](https://render.com/docs/faq) e [IP real del visitante](https://render.com/articles/host-pocketbase-on-render), que se usa para limitar los intentos de login.
- **Neon**: [conexión con Laravel](https://neon.com/docs/guides/laravel) y [conexión directa para las migraciones](https://neon.com/docs/connect/connection-pooling).

## Referencias

1. Marzagao, T. *A Weight-Dependent 1RM Prediction Equation Optimized on 303,494 Near-Failure Sets Across 388 Exercises*. Prepublicación, sin revisar por otros científicos. [arXiv 2603.17495](https://arxiv.org/pdf/2603.17495v1.pdf). Explica el origen de la fórmula de Epley.
2. Reynolds, J. M., Gordon, T. J. y Robergs, R. A. (2006). *Prediction of One Repetition Maximum Strength from Multiple Repetition Maximum Testing and Anthropometry*. Journal of Strength and Conditioning Research, 20(3), 584-592. [PDF](https://www.unm.edu/~rrobergs/478RMStrengthPrediction.pdf)
3. Mayhew, J. L. y otros (2008). *Accuracy of Prediction Equations for Determining One Repetition Maximum Bench Press in Women Before and After Resistance Training*. Journal of Strength and Conditioning Research, 22(5), 1570-1577. [PubMed](https://pubmed.ncbi.nlm.nih.gov/18714230/)
4. *One-repetition maximum*. [Wikipedia](https://www.wikipedia.org/wiki/1RM)
5. American College of Sports Medicine (2009). *Progression Models in Resistance Training for Healthy Adults*. Medicine & Science in Sports & Exercise, 41(3), 687-708. [PubMed](https://pubmed.ncbi.nlm.nih.gov/19204579/)
