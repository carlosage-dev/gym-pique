# De dónde salen los cálculos de TuPiqueFit

Aquí está el origen de cada fórmula y cada número que usa la app. Separa lo que tiene una
fuente detrás de lo que es una decisión nuestra, para no confundir una cosa con otra.

Las webs se consultaron el 30 y el 31 de diciembre de 2026.

## Resumen

| Qué | De dónde sale | Dónde está en el código |
|---|---|---|
| RM estimado | Fórmula de Epley | `app/Services/Fuerza.php`, constante `RM` |
| Contar 12 repeticiones como máximo | Decisión nuestra, apoyada en estudios | `app/Services/Fuerza.php`, constante `RM` |
| Nivel avanzado de cada ejercicio (100 %) | Tablas de Strength Level | `database/catalogo/ejercicios.php`, campo `referencia` |
| Sugerir subir el peso | Recomendación del ACSM, adaptada | `entreno.js`, `pesoRecomendado` y `salto` |
| HIIT de 20 s, 10 s y 8 rondas | Protocolo Tabata | `crono.js`, constante `PREFERENCIAS` |
| Bajar un 20 % en el dropset | Lo habitual en los estudios, adaptado | `entreno.js`, `pesoDropset` |
| Ruleta y superseries | Decisiones nuestras | `ruleta.js`, `Entreno.vue` |
| Zonas del hexágono, racha y duración | Decisiones nuestras | `app/Services/Fuerza.php`, `app/Services/Constancia.php`, `rutina.js` |
| Comparación y ranking con amigos | Decisiones nuestras | `app/Services/Fuerza.php`, `FuerzaZonas.vue`, `AmigoController` |
| Minijuego de latas | Decisiones nuestras | `app/Services/Minijuego.php`, `app/Models/PartidaLatas.php`, `resources/js/minijuego/` |
| Entrenar sin conexión, avisos y actualizaciones | Decisiones nuestras, con los límites que ponen los navegadores | `public/sw.js`, `cola.js`, `copia.js`, `inicio.js` |
| Tarjetas y logros de constancia | Decisiones nuestras | `app/Services/Tarjetas.php`, `app/Services/Constancia.php`, `resources/js/tarjetas/` |
| Kcal, macros, vitaminas y minerales de los 277 alimentos comunes | Tablas del Departamento de Agricultura de Estados Unidos (USDA) | `database/catalogo/alimentos.php` |
| Productos de supermercado | Open Food Facts | `app/Services/OpenFoodFacts.php`, `app/Console/Commands/CargarProductos.php` |
| Objetivo de kcal | Lo pone cada usuario: la app no lo calcula | Perfil |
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

| Zona | Ejercicio en la app | En Strength Level | Cálculo | Referencia |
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

- **La escala es la misma para todos.** Las tablas elegidas son las de hombres y la app no pregunta el sexo. Es una decisión de Carlos: el peso es el peso, y así cualquiera se puede picar con cualquiera.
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

## 4. Alimentos y kcal

TuPiqueFit **solo suma**: no recomienda cuánto comer, ni qué, ni reparte los macros. El objetivo de kcal lo
decide cada uno en su perfil.

```
kcal = kcal por 100 g × gramos / 100
```

Ejemplo: 150 g de pechuga de pollo cruda (120), 100 g de arroz en seco (365) y 50 g de aguacate (160)
→ 180 + 365 + 80 = **625 kcal**. Los macros, las vitaminas y los minerales se suman igual.

### Alimentos comunes

**Fuente.** La *National Nutrient Database for Standard Reference*, versión 28 (2015), del Departamento de
Agricultura de Estados Unidos [6]. Reúne análisis de laboratorio y estimaciones del propio USDA, y es de
dominio público: se puede usar gratis y sin pedir permiso. Los números los sacó un script de sus archivos, sin copiar nada a mano. En
`alimentos.php` cada alimento lleva su número en esa base, para poder comprobarlo.

**Qué cambiamos.**

- *Hidratos sin fibra.* El USDA la incluye [7] y las etiquetas europeas no [8]. Restamos la fibra para que se puedan comparar con la etiqueta de un producto. Las kcal no se tocan.
- *Sal en vez de sodio.* Sal = sodio × 2,5, como en las etiquetas europeas [8].
- *Nombres en español.* Los pusimos nosotros. «A la plancha» es lo que allí llaman *broiled*, *grilled* o *dry heat* (en seco, sin aceite añadido).

**Qué hay que saber.**

- Son alimentos de Estados Unidos. Una pechuga o un arroz varían poco, pero en el pan, los embutidos y los quesos puede haber diferencias. Su pan, además, lleva hierro añadido.
- El jamón serrano, la merluza y otros alimentos de aquí no están. Se pueden buscar en los productos.
- En el archivo, `null` significa que no se sabe, no que sea cero. En ese caso, el total lleva un asterisco: es «como mínimo».

### Productos de supermercado

**Fuente.** [Open Food Facts](https://world.openfoodfacts.org), una base de datos abierta que rellena la
gente con las etiquetas. Es **gratis**, sin clave ni registro. El 30 de diciembre de 2026 tenía 364.574
productos de España.

**Cómo llegan a la app.** De dos formas:

- *Todos de una vez.* El comando `productos:cargar` baja su archivo completo [11] y guarda los de España. Es lo que piden ellos cuando se van a usar muchos datos. Las búsquedas normales miran aquí y no tienen límite.
- *De uno en uno.* El botón «Buscar más en Open Food Facts» les pregunta por los que no tenemos, y los guarda.

**Qué piden a cambio** [9]:

- Decir de dónde salen los datos: por eso aparece su nombre y el enlace debajo de los productos.
- Que cada app se identifique: mandamos `TuPiqueFit/1.0` y la dirección del repositorio.
- No pasar de 10 búsquedas por minuto ni buscar mientras se escribe. Con el botón, cada persona puede hacer 8 por minuto y la app se para en 9 entre todas. Las repetidas se guardan 24 horas.
- La licencia de los datos es la ODbL [12]: los productos que hay en nuestra tabla la conservan. Si alguien los pide, hay que dárselos o decirle cómo obtenerlos, y para eso basta con el comando, que está en el repositorio.

**Qué se descarta**, porque puede haber errores de quien lo escribió (son **decisiones nuestras**):

- Los que no tienen nombre, las kcal o alguno de los tres macros.
- Los que tienen más de 910 kcal (el aceite, que es lo que más, tiene unas 900) o más de 105 g de macros en 100 g.
- Los que tienen unas kcal que no cuadran con sus macros. Se calculan con los factores europeos, que son 4 kcal por gramo de proteína y de hidratos, 9 de grasa y 2 de fibra [10], y se admite un 15 % de diferencia, o 10 kcal en lo que tiene muy pocas. Si declara alcohol o polialcoholes no se comprueba, porque también aportan.

Ejemplo real: un yogur llamado «natural» decía 60 kcal con 2,64 g de proteína, 3,44 de hidratos y 2,64 de
grasa. Eso son 4 × 2,64 + 4 × 3,44 + 9 × 2,64 = 48 kcal, así que se descarta.

**Dos productos con el mismo nombre pueden tener kcal distintas**, y no es un error: el «Yogur natural» de Danone de
960 g tiene 3,3 g de grasa y 60 kcal, y el de 920 g, 7 g de grasa y 94 kcal. Para distinguirlos sale lo que pone en
el envase. Lo más seguro es escribir el código de barras.

Aun así puede quedar alguno mal: lo fiable es la etiqueta.

**En qué orden salen** (decisión nuestra). Primero los que empiezan como lo que has escrito y después los más
consultados en Open Food Facts. Los códigos de barras de España empiezan por 84 y cuentan diez veces más: la web es
francesa y, si no, saldrían antes productos con el nombre en francés.

### Qué se guarda

Las comidas son **solo del día**. Cuando alguien guarda una, se borran las de antes de ayer y anteriores, de todos
los usuarios. Las de ayer se quedan un día más, sin que se vean, porque en otros países todavía puede ser ayer.
Los productos sí se quedan en la tabla `alimentos`, sin relación con quién los buscó.

### Qué vitaminas y minerales salen

**Decisión nuestra**, para que la lista no sea interminable: potasio, calcio, hierro, magnesio, zinc y vitaminas
C, D y B12. Casi todos los alimentos comunes tienen el dato; en los productos falta a menudo, porque no es
obligatorio ponerlo en la etiqueta.

## 5. Cronómetro y ruleta

### HIIT: 20 segundos, 10 segundos, 8 rondas

**Fuente.** Es el protocolo Tabata. En el estudio de 1996 eran **siete u ocho** series de 20 segundos con 10 de
descanso, en bicicleta y a una intensidad de alrededor del 170 % del consumo máximo de oxígeno, hasta agotarse [13].

**Qué hay que saber.** Los números son solo con lo que empieza el cronómetro: se pueden cambiar. Lo que consiguieron en
el estudio depende de esa intensidad, no solo de los tiempos. La app no la mide ni promete esos resultados.

**Decisiones nuestras.** Los límites (de 5 a 120 segundos y de 1 a 30 rondas) salen del prototipo de Carlos. Después de
la última ronda no hay descanso: 8 rondas de 20 y 10 son 3:50, no 4:00.

### Dropset

**Fuente.** Un dropset es llegar al fallo, bajar el peso y seguir sin descansar. Una revisión de 2023 dice que lo normal es bajar
**entre un 20 y un 25 %**, y en la mayoría de los estudios que reúne se bajaba alrededor de un 20 %. Con dropsets se
ganó un músculo parecido que con series normales, en menos tiempo [14].

**Cómo lo aplicamos.** Son **decisiones nuestras**:

- *Una sola bajada*, en una serie de más al final del ejercicio.
- *Un 20 % menos*, redondeado a 2,5 kg (a 1 kg por debajo de 10). Ejemplo: 70 × 0,8 = 56 → **55 kg**. Con pesos pequeños el redondeo se nota más: de 10 kg pasa a 7,5. Se puede cambiar antes de apuntarla.
- *Los ejercicios sin máquina no llevan dropset*, porque no hay peso que bajar.
- *Se guarda como una serie normal.* Por eso, si en ella haces menos de 12 repeticiones, la próxima vez no saldrá la sugerencia de subir peso en ese ejercicio.

### Ruleta

Todo son **decisiones nuestras**:

- *Qué sale.* En cada tirada, ocho ejercicios al azar de la zona, repartidos por músculo, y uno de ellos se añade a la lista. No se repite ninguno que ya esté.
- *Glúteo y Cuádriceps* tienen cinco y ocho ejercicios propios. Cuando faltan para llenar la rueda, entran otros de pierna que los trabajan como músculo secundario, como la sentadilla para el glúteo.
- *Series, repeticiones y peso.* Los de tu rutina si el ejercicio está en ella. Si no, 3 series de 10 con el peso de la última vez.
- *Superseries.* Van por parejas, en el orden de la lista: el 1 con el 2, el 3 con el 4... Se hace una serie de cada uno sin parar y se descansa después del segundo. Si son impares, el último va solo.
- *Dropset.* En el último de la lista que lleve peso.

### Avisos

- *El sonido* imita un **triángulo** y no es un archivo: lo genera el navegador con la Web Audio API. Un triángulo es una barra de metal doblada, y una barra suelta no vibra a una sola frecuencia, sino a varias a la vez: 1, 2,756 y 5,404 veces la primera [16]. Usamos esas proporciones redondeadas (1, 2,76 y 5,4). Son las de una barra recta, así que es una aproximación.
- *La nota, el volumen y lo que tarda en apagarse* son decisión nuestra: do de 1.046,5 Hz. Carlos eligió este sonido, el «Suave», entre tres.
- *Cuántos toques.* Uno en cada cambio del HIIT, tres al terminarlo y uno al acabar el descanso, si la campana de Entreno está marcada.
- *Con otra app abierta* llega una notificación. La encargan dos a la vez y, si llegan las dos, solo suena la primera:
  - *El propio móvil*, con el *service worker* (`public/sw.js`), porque casi todos los navegadores de móvil dan error si la manda una página normal [15]. No necesita conexión, pero el sistema puede pararlo: Chrome congela las páginas un minuto después de salir de ellas [17] y a un *service worker* lo deja trabajar 5 minutos seguidos como mucho [18]. En el Huawei de Carlos, los descansos cortos llegaban y los largos no.
  - *El servidor* (`app/Services/Push.php`), con el protocolo Web Push. Al salir de la app, el móvil le dice cuántos segundos quedan; cuando pasan, el servidor le pide a Google, Apple o Mozilla que lo despierte. Necesita conexión al salir y al acabar, y puede llegar con uno o dos segundos de diferencia.
- *En iPhone* solo vale el del servidor, y hace falta iOS 16.4 o más nuevo y tener la app instalada [20].
- *Qué se manda a Google o a Apple.* Nada: el mensaje va vacío, que el protocolo lo permite [21]. El texto lo pone el móvil.
- *Urgencia alta y un minuto de vida.* Con urgencia normal, Android puede retrasar los avisos para ahorrar batería [22]. Si en un minuto no se puede entregar, se tira, porque ya no sirve.
- *Tope de 15 minutos.* El descanso más largo son 10. Render apaga el servidor gratis tras 15 minutos sin uso [23].
- *El audio se abre solo cuando suena algo.* Antes se quedaba abierto desde el primer toque, y en el Huawei de Carlos la música de otra app subía de volumen mientras tanto. Por qué lo hace el móvil no lo sabemos. En el HIIT y en el minijuego sí se queda abierto, porque suena cada pocos segundos.
- *Con la app en pantalla* suena la campana, como siempre. Mientras hay una cuenta atrás que tiene que avisar, la app pide que la pantalla no se apague.

## 6. Decisiones nuestras, sin fuente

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
- **Tarjetas del ranking.** 26 dibujos originales, hechos para la app: no copian personajes, marcas ni personas reales. 14 son gratis, 4 se ganan con 2 semanas, 4 con 4 semanas tres con 3 meses, 6 meses y 1 año, y la de la lata divina, en el minijuego. El martillo de *Runas* sigue la forma de los amuletos vikingos y las letras son del alfabeto rúnico antiguo; la fórmula de *Molécula* es la de la creatina (C₄H₉N₃O₂).
- **Animaciones de las tarjetas.** En *Mi tarjeta* solo se mueve la que llevas; al pulsar *Usar* en otra, empieza ella. En el ranking se mueven todas. Con un procesador cuatro veces más lento, mover todas las que se ven se quedaba entre 9 y 14 imágenes por segundo, y una sola suele pasar de 30.
- **Entreno en curso.** El de anoche sigue abierto si la última serie es de hace menos de 3 horas.
- **Título del día en la rutina.** Los dos grupos musculares con más ejercicios, si no le pones nombre. En pierna sale el músculo (cuádriceps, glúteo, femoral o gemelos).
- **Duración aproximada del día.** 40 segundos por serie, más los descansos planificados.
- **Valores al añadir un ejercicio.** 3 series de 10, con 1:30 entre series y 2:00 entre ejercicios.
- **Técnica y músculos secundarios de los 74 ejercicios.** Los redactó Claude con conocimientos generales, sin copiar de ninguna web y sin revisión de un profesional. Conviene que los revise alguien que sepa.

## 7. Minijuego de latas

Todo son **decisiones nuestras**, no hay ninguna fuente detrás.

**Puntos.** Cada lata vale 10 por el combo. El combo sube de uno en uno, hasta 9, si aciertas antes de 0,9 segundos desde la
anterior; si tardas más vuelve a 1, y si tocas otra lata, a 0.

```
puntos de una lata = 10 × combo
```

Ejemplo: cinco latas seguidas y rápidas → 10 + 20 + 30 + 40 + 50 = **150 puntos**.

**Niveles.** Son seis y se sube cada 7 latas acertadas. En el primero están quietas; en el último cruzan el ancho de la pantalla en
1,3 segundos. La explosión también cambia: bomba en el 1, misil del 2 al 5 y bomba atómica en el 6.

**Ranking.** La mejor partida de 1 minuto de cada uno, de lunes a domingo. Las de 2 minutos solo cuentan para tu récord.

**Lata divina.**

- *Cuándo sale:* cuando han pasado 7 días desde la última vez, en 1 de cada 5 partidas, entre los segundos 10 y 45.
- *Lo decide el servidor* al empezar, para que no se pueda hacer salir desde el navegador. Si dejas la partida a medias, la siguiente hereda lo que le tocó: así no sirve de nada empezar muchas veces.
- *Qué da:* su tarjeta para el ranking, y ningún punto. Con puntos, ganaría la semana quien tuviera suerte. A quien ya la tiene no le vuelve a salir.

**Trampas.** El juego se ejecuta en el navegador, así que alguien que sepa puede mandar un resultado inventado. El servidor
comprueba tres cosas:

- *El tiempo:* no acepta el resultado si no ha pasado el minuto (o los dos) desde que empezó.
- *Un resultado por partida:* si llega otro, no lo cambia.
- *Los puntos posibles:* como mucho, 3 latas por segundo sin fallar ninguna. En un minuto son 180 latas: 360 puntos las ocho primeras y 90 cada una de las otras 172, **15.840**. El 3 es a ojo, y a propósito es alto: es preferible que cuele alguno exagerado a rechazar uno de verdad.

Quien espere el minuto y mande una puntuación creíble, se la salta. Evitarlo del todo pediría que el juego corriera en el servidor.

**Dibujos y sonidos.** Las latas, las explosiones y el fondo se dibujan con código, no hay imágenes. El fondo imita la Vía Láctea, pero
no es un mapa: las estrellas están puestas al azar. Los sonidos también los genera el navegador; las explosiones imitan un efecto de
cámara lenta y Carlos eligió ese estilo entre tres. La lata es de la marca TPFit, inventada.

**Rendimiento.** Lo que más cuesta es el brillo, así que cada lata se dibuja una vez y se guarda como imagen. Si el móvil no llega a unas 50
imágenes por segundo, el juego baja la resolución de lo que se mueve hasta que llega.

## 8. Sin conexión

### Con fuente

- **Por qué los cambios se mandan con `PUT` y `DELETE`.** Son métodos *idempotentes*: mandarlos dos veces deja lo mismo que mandarlos una, y por eso se pueden repetir cuando no se sabe si llegaron. `POST` no lo es [19].
- **El identificador de cada serie** lo crea el móvil y es un UUID, un número de 128 bits casi todo al azar. No hace falta preguntar al servidor cuál toca, y en la práctica no se repiten.

### Decisiones nuestras

- **Qué funciona sin conexión.** Ver la rutina y el entreno, apuntar y borrar series, marcar ejercicios, cambiar la rutina, la ruleta, el crono, la técnica de los ejercicios y el minijuego sin guardar. Kcal, Pique y las tarjetas necesitan conexión.
- **Rutina cambiada en dos móviles.** Gana el cambio más reciente, según la hora a la que se hizo y no a la que llegó. Es por día: cambiar el lunes en uno y el martes en otro no choca. La hora la pone cada móvil; si va adelantado, el servidor usa la suya, para que un reloj mal puesto no gane siempre.
- **Series apuntadas en dos móviles.** No choca nada: se suman, porque cada una lleva su identificador.
- **30 días.** Lo pendiente se acepta hasta 30 días después. Tiene un precio: quien sepa usar la consola del navegador puede inventarse entrenos de esos días y ganar tarjetas de constancia. Sin conexión, el servidor tiene que fiarse de la fecha que dice el móvil.
- **2,5 segundos.** Al abrir la app, si el servidor no contesta en ese tiempo, se entra con la copia del móvil y lo nuevo se pone al llegar. Sirve también cuando el servidor gratis está dormido.
- **Sin el gesto de recargar.** Al deslizar hacia abajo, el navegador recargaba la página y se perdían el descanso y el crono en marcha.
- **Cada 15 segundos** se vuelve a probar, mientras falte conexión o quede algo por enviar. Al volver a la app después de 5 minutos se piden otra vez los datos.
- **«El servidor se está despertando».** Sale si contesta algo que no es la app o tarda más de 5 segundos, y no había contestado en los últimos 14 minutos: Render lo apaga a los 15 sin uso y tarda cerca de un minuto en volver [23]. Si pasan dos minutos, pone que no contesta.
- **La racha sin conexión es aproximada.** El móvil suma los entrenos, pero no sabe si te has saltado un día de la rutina. Se corrige al conectar.
- **Actualizaciones.** La versión nueva se baja en segundo plano y se pone al cambiar de pantalla, salvo que haya un cronómetro en marcha.
- **Qué se guarda en el móvil.** Tu perfil, tu rutina, tu entreno y lo pendiente. Al cerrar sesión se borra.

## 9. Otros recursos

- **Tipografías**: [Barlow Condensed](https://fonts.bunny.net/family/barlow-condensed) e Inter, con licencia libre OFL 1.1, descargadas de Bunny Fonts.
- **Render**: [render.yaml](https://render.com/docs/blueprint-spec), [plan gratis](https://render.com/docs/faq) e [IP real del visitante](https://render.com/articles/host-pocketbase-on-render), que se usa para limitar los intentos de login.
- **Neon**: [conexión con Laravel](https://neon.com/docs/guides/laravel) y [conexión directa para las migraciones](https://neon.com/docs/connect/connection-pooling).

## Referencias

1. Marzagao, T. *A Weight-Dependent 1RM Prediction Equation Optimized on 303,494 Near-Failure Sets Across 388 Exercises*. Prepublicación, sin revisar por otros científicos. [arXiv 2603.17495](https://arxiv.org/pdf/2603.17495v1.pdf). Explica el origen de la fórmula de Epley.
2. Reynolds, J. M., Gordon, T. J. y Robergs, R. A. (2006). *Prediction of One Repetition Maximum Strength from Multiple Repetition Maximum Testing and Anthropometry*. Journal of Strength and Conditioning Research, 20(3), 584-592. [PDF](https://www.unm.edu/~rrobergs/478RMStrengthPrediction.pdf)
3. Mayhew, J. L. y otros (2008). *Accuracy of Prediction Equations for Determining One Repetition Maximum Bench Press in Women Before and After Resistance Training*. Journal of Strength and Conditioning Research, 22(5), 1570-1577. [PubMed](https://pubmed.ncbi.nlm.nih.gov/18714230/)
4. *One-repetition maximum*. [Wikipedia](https://www.wikipedia.org/wiki/1RM)
5. American College of Sports Medicine (2009). *Progression Models in Resistance Training for Healthy Adults*. Medicine & Science in Sports & Exercise, 41(3), 687-708. [PubMed](https://pubmed.ncbi.nlm.nih.gov/19204579/)
6. US Department of Agriculture, Agricultural Research Service, Nutrient Data Laboratory. *USDA National Nutrient Database for Standard Reference, Release 28*. Septiembre de 2015, revisada en mayo de 2016. [Datos y manual](https://catalog.data.gov/dataset/composition-of-foods-raw-processed-prepared-usda-national-nutrient-database-for-standar-28). Hoy se consulta en [FoodData Central](https://fdc.nal.usda.gov/).
7. University of Minnesota, Nutrition Coordinating Center. *Nutrients, Nutrient Ratios and Other Food Components*. [Web](https://www.ncc.umn.edu/products/nutrients-nutrient-ratios-and-other-food-components). Explica que los hidratos «por diferencia», que son los que da el USDA, son lo que queda al quitar agua, proteína, grasa, cenizas y alcohol: por eso llevan dentro la fibra.
8. Reglamento (UE) 1169/2011, anexo I: definiciones de sal y de hidratos de carbono. [BOE](https://www.boe.es/doue/2011/304/L00018-00063.pdf)
9. Open Food Facts. [Condiciones de uso de la API](https://support.openfoodfacts.org/help/en-gb/12-api-data-reuse/94-are-there-conditions-to-use-the-api) y [documentación](https://openfoodfacts.github.io/openfoodfacts-server/api).
10. Reglamento (UE) 1169/2011, anexo XIV: factores de conversión para calcular la energía. [BOE](https://www.boe.es/doue/2011/304/L00018-00063.pdf)
11. Open Food Facts. [Descarga de todos los datos](https://world.openfoodfacts.org/data). Se actualiza cada noche.
12. Open Data Commons. [Open Database License (ODbL) 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
13. Tabata, I. y otros (1996). *Effects of moderate-intensity endurance and high-intensity intermittent training on anaerobic capacity and VO2max*. Medicine & Science in Sports & Exercise, 28(10), 1327-1330. [PubMed](https://pubmed.ncbi.nlm.nih.gov/8897392/)
14. Sødal, L. K., Kristiansen, E., Larsen, S. y van den Tillaar, R. (2023). *Effects of Drop Sets on Skeletal Muscle Hypertrophy: A Systematic Review and Meta-analysis*. Sports Medicine - Open, 9(1). [Artículo](https://pmc.ncbi.nlm.nih.gov/articles/PMC10390395/)
15. MDN. [Notification() constructor](https://developer.mozilla.org/en-US/docs/Web/API/Notification/Notification).
16. BenZvi, S. (2016). *PHY 103: Physics of Music. Bars and Bells*. University of Rochester. [PDF](https://www.pas.rochester.edu/~sybenzvi/courses/phy103/2016f/phy103_bars_and_bells.pdf)
17. Chromium (2025). *Web-Facing Change PSA: Faster background freezing on Android*. El tiempo pasa de 5 minutos a 1, desde Chrome 139. [Anuncio](https://groups.google.com/a/chromium.org/g/blink-dev/c/NXZ_aTNzR2w)
18. Chrome for Developers. *Longer extension service worker lifetimes*. Habla de las extensiones, pero explica los dos límites: 30 segundos sin hacer nada y 5 minutos con una misma tarea. [Artículo](https://developer.chrome.com/blog/longer-esw-lifetimes)
19. MDN. *Idempotent*. [Glosario](https://developer.mozilla.org/en-US/docs/Glossary/Idempotent)
20. WebKit (2023). *Web Push for Web Apps on iOS and iPadOS*. [Artículo](https://webkit.org/?p=13878)
21. Apple. *Sending web push notifications in web apps and browsers*. Explica las cabeceras, los errores y que el mensaje puede ir vacío. [Documentación](https://developer.apple.com/documentation/usernotifications/sending-web-push-notifications-in-web-apps-and-browsers)
22. Google. *Set and manage Android message priority*. [Documentación](https://firebase.google.com/docs/cloud-messaging/android/message-priority)
23. Render. *Do Render apps sleep or have cold starts?* [Artículo](https://render.com/articles/do-render-apps-sleep-or-have-cold-starts)
