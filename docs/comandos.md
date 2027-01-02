# Comandos para probar TuPiqueFit

Guía para probar cosas en local sin esperar semanas: desbloquear tarjetas, simular entrenos, crear amigos, llenar el día de kcal...

> **Solo en local.** En la web los datos son de verdad y no hay botón de deshacer. Antes de probar algo
> que borre, haz una [copia de seguridad](#10-copia-de-seguridad).

## 1. Dónde se escriben

**Las consultas SQL**, en Adminer: http://localhost:8080 → sistema **PostgreSQL**, servidor `db`, y usuario,
contraseña y base de datos de tu `.env`. Después, **Comando SQL**.

Cambia siempre `tu@email.com` por el email de tu cuenta. Al terminar, recarga la app.

**Los demás comandos**, en PowerShell, dentro de la carpeta del proyecto y con los contenedores arrancados.

## 2. Tarjetas

| Logro | Días sin fallar | Tarjetas |
|---|---|---|
| (gratis) | 0 | Las otras 14 |
| `2_semanas` | 14 | Burbujas, Meteoro, Casino, Aura |
| `4_semanas` | 28 | Volcán, Runas, Tajo, Ninja |
| `3_meses` | 90 | Militar |
| `6_meses` | 180 | Rey |
| `1_ano` | 365 | Dios |
| `lata_divina` | Cazar la lata divina en el minijuego | Lata divina |

### Desbloquear todas

```sql
INSERT INTO logros
SELECT id, logro, CURRENT_DATE
FROM users, unnest(ARRAY['2_semanas', '4_semanas', '3_meses', '6_meses', '1_ano', 'lata_divina']) AS logro
WHERE email = 'tu@email.com'
ON CONFLICT DO NOTHING;
```

### Desbloquear solo un grupo

```sql
INSERT INTO logros
SELECT id, '3_meses', CURRENT_DATE FROM users WHERE email = 'tu@email.com'
ON CONFLICT DO NOTHING;
```

### Ver cuáles tienes

```sql
SELECT logro, logros.fecha
FROM logros JOIN users ON users.id = logros.usuario_id
WHERE email = 'tu@email.com';
```

### Bloquear solo un grupo

```sql
DELETE FROM logros
WHERE logro = '3_meses' AND usuario_id = (SELECT id FROM users WHERE email = 'tu@email.com');
```

### Bloquear todas

Lleva dos partes. La segunda te pone la de Discos: si no, seguirías llevando una tarjeta bloqueada.

```sql
DELETE FROM logros WHERE usuario_id = (SELECT id FROM users WHERE email = 'tu@email.com');
UPDATE users SET tarjeta = 'discos' WHERE email = 'tu@email.com';
```

Si de verdad cumples los días, la app te las vuelve a dar al recargar.

## 3. Constancia y racha

### Simular que llevas tiempo entrenando

Crea entrenos vacíos en los días que tocan según tu rutina, así que necesitas tener una. Sirve para ver el
aviso de tarjeta ganada, si ese logro no lo tenías ya. Pon algún día más de los que pide el logro: 20 para las 2 semanas,
35 para las 4, 95 para los 3 meses, 185 para los 6 y 370 para el año.

```sql
INSERT INTO entrenamientos (usuario_id, fecha)
SELECT users.id, CURRENT_DATE - n
FROM users
JOIN rutinas ON rutinas.usuario_id = users.id AND rutinas.activa
JOIN dias_rutina ON dias_rutina.rutina_id = rutinas.id
JOIN generate_series(1, 35) AS n ON EXTRACT(ISODOW FROM CURRENT_DATE - n) = dias_rutina.dia_semana
WHERE email = 'tu@email.com'
ON CONFLICT DO NOTHING;
```

### Probar la semana de descanso

Primero simula los 35 días de arriba. Esto quita los entrenos vacíos de hace entre 8 y 14 días, como si te hubieras
ido de vacaciones. En **Mi tarjeta** la cuenta baja un poco, pero no vuelve a cero, y pone que la has gastado.

```sql
DELETE FROM entrenamientos
WHERE usuario_id = (SELECT id FROM users WHERE email = 'tu@email.com')
  AND fecha BETWEEN CURRENT_DATE - 14 AND CURRENT_DATE - 8
  AND NOT EXISTS (SELECT 1 FROM series WHERE entrenamiento_id = entrenamientos.id);
```

Para ver cómo se rompe, cambia `CURRENT_DATE - 14` por `CURRENT_DATE - 21`: son dos semanas y solo se perdona una.

### Deshacer la simulación

Borra los entrenos que no tienen ninguna serie. Los tuyos de verdad no los toca.

```sql
DELETE FROM entrenamientos
WHERE usuario_id = (SELECT id FROM users WHERE email = 'tu@email.com')
  AND fecha < CURRENT_DATE
  AND NOT EXISTS (SELECT 1 FROM series WHERE entrenamiento_id = entrenamientos.id);
```

## 4. Amigos y ranking

### Crear tres amigos de prueba

Ya aceptados, cada uno con su tarjeta y su color, y con marca en press banca. Con estas cuentas no se puede
iniciar sesión.

```sql
INSERT INTO users (name, email, password, peso, tarjeta, color_acento) VALUES
    ('Dani', 'dani@prueba.local', 'x', 82, 'rey', '#18C8FF'),
    ('Sergio', 'sergio@prueba.local', 'x', 90, 'ninja', '#B26BFF'),
    ('Álex', 'alex@prueba.local', 'x', 74, 'volcan', '#FF6A13');

INSERT INTO amistades (usuario_id, amigo_id, estado)
SELECT yo.id, amigo.id, 'aceptada'
FROM users AS yo, users AS amigo
WHERE yo.email = 'tu@email.com' AND amigo.email LIKE '%@prueba.local';

INSERT INTO entrenamientos (usuario_id, fecha)
SELECT id, CURRENT_DATE - 1 FROM users WHERE email LIKE '%@prueba.local';

INSERT INTO series (entrenamiento_id, ejercicio_id, numero, peso_kg, repeticiones)
SELECT entrenamientos.id, ejercicios.id, 1, users.peso, 8
FROM users
JOIN entrenamientos ON entrenamientos.usuario_id = users.id
JOIN ejercicios ON ejercicios.nombre = 'Press banca'
WHERE users.email LIKE '%@prueba.local';
```

### Cambiarles la tarjeta

Las claves están en `app/Services/Tarjetas.php`: `lata`, `barra_doblada`, `mesa_mezclas`, `militar`, `dios`...

```sql
UPDATE users SET tarjeta = 'dios' WHERE email = 'dani@prueba.local';
```

### Borrarlos

Con ellos se borran sus entrenos, sus series y las amistades (`ON DELETE CASCADE`).

```sql
DELETE FROM users WHERE email LIKE '%@prueba.local';
```

### Probar las solicitudes

Mejor con dos cuentas de verdad: una en la ventana normal y otra en una de incógnito.

## 5. Series y progreso

### Llenar la gráfica de un ejercicio

Ocho entrenos de press banca, uno por semana, subiendo 2,5 kg cada vez.

```sql
INSERT INTO entrenamientos (usuario_id, fecha)
SELECT id, CURRENT_DATE - 7 * n FROM users, generate_series(1, 8) AS n
WHERE email = 'tu@email.com'
ON CONFLICT DO NOTHING;

INSERT INTO series (entrenamiento_id, ejercicio_id, numero, peso_kg, repeticiones)
SELECT entrenamientos.id, ejercicios.id, 100 + serie, 80 - 2.5 * (CURRENT_DATE - fecha) / 7, 8
FROM entrenamientos
JOIN users ON users.id = entrenamientos.usuario_id
JOIN ejercicios ON ejercicios.nombre = 'Press banca'
CROSS JOIN generate_series(1, 3) AS serie
WHERE email = 'tu@email.com'
  AND fecha < CURRENT_DATE AND fecha >= CURRENT_DATE - 56 AND (CURRENT_DATE - fecha) % 7 = 0;
```

Llevan el número 101, 102 y 103 para no mezclarse con las tuyas. Para borrarlas:

```sql
DELETE FROM series
WHERE numero > 100
  AND entrenamiento_id IN (
      SELECT entrenamientos.id FROM entrenamientos
      JOIN users ON users.id = entrenamientos.usuario_id WHERE email = 'tu@email.com'
  );
```

Después, [deshaz la simulación](#deshacer-la-simulación) para quitar los días que se han quedado vacíos.

### Que salga la sugerencia de subir peso

Sale si en todas las series de la última vez llegaste a 12 repeticiones. Esto pone 12 en las últimas que hiciste:

```sql
UPDATE series SET repeticiones = 12
WHERE entrenamiento_id = (
    SELECT entrenamientos.id FROM entrenamientos
    JOIN users ON users.id = entrenamientos.usuario_id
    JOIN series AS hechas ON hechas.entrenamiento_id = entrenamientos.id
    WHERE email = 'tu@email.com' AND fecha < CURRENT_DATE
    ORDER BY fecha DESC LIMIT 1
);
```

Esta cambia series tuyas y no se puede deshacer.

### Empezar el entreno de hoy de cero

```sql
DELETE FROM entrenamientos
WHERE fecha = CURRENT_DATE AND usuario_id = (SELECT id FROM users WHERE email = 'tu@email.com');
```

`CURRENT_DATE` va con la hora de Docker, que es UTC: entre las 00:00 y las 02:00 todavía es el día anterior.

## 6. Kcal y comidas

### Cargar los productos de supermercado

Baja todos los productos de Open Food Facts y guarda los de España. La descarga es de casi 1 GB, así que tarda
un rato. Se puede repetir cada varios meses para ponerlos al día: no se duplican.

**En local:**

```powershell
docker compose exec app php artisan productos:cargar
```

**En la web.** Se hace desde tu ordenador, pero guardando en Neon. La primera línea te pide la conexión: es la misma
`DB_URL` que tienes en Render. No la pegues en ningún otro sitio.

```powershell
$neon = Read-Host "Pega la conexión de Neon"
docker compose exec -e "DB_URL=$neon" app php artisan productos:cargar
Remove-Variable neon
```

La primera línea que escribe el comando dice en qué base de datos los va a cargar: `db` es la local y la que acaba en
`neon.tech`, la de la web. La descarga se queda en el contenedor una semana, así que la segunda vez no hay que esperar. Para borrarla:

```powershell
docker compose exec app rm /tmp/open-food-facts.csv.gz
```

### Ver lo que llevas hoy

Una fila por alimento, con lo que suma cada uno.

```sql
SELECT comidas.id AS comida, alimentos.nombre, preparacion, marca, gramos, round(kcal * gramos / 100) AS kcal
FROM comidas
JOIN users ON users.id = comidas.usuario_id
JOIN comida_alimento ON comida_alimento.comida_id = comidas.id
JOIN alimentos ON alimentos.id = comida_alimento.alimento_id
WHERE email = 'tu@email.com' AND fecha = CURRENT_DATE
ORDER BY comidas.id, orden;
```

### Que salga el aviso de que te has pasado

Añade una comida de 2.659 kcal: 500 g de pasta en seco y 100 ml de aceite de oliva (que son 91 g).

```sql
WITH comida AS (
    INSERT INTO comidas (usuario_id, nombre, fecha)
    SELECT id, 'De prueba', CURRENT_DATE FROM users WHERE email = 'tu@email.com'
    RETURNING id
)
INSERT INTO comida_alimento (comida_id, alimento_id, orden, gramos)
SELECT comida.id, alimentos.id, 1, CASE nombre WHEN 'Pasta' THEN 500 ELSE 91 END
FROM comida, alimentos
WHERE nombre = 'Aceite de oliva' OR (nombre = 'Pasta' AND preparacion = 'en seco');
```

Bórrala desde la app, o todas las de hoy con la consulta de abajo.

### Empezar el día de cero

```sql
DELETE FROM comidas
WHERE fecha = CURRENT_DATE AND usuario_id = (SELECT id FROM users WHERE email = 'tu@email.com');
```

### Comprobar que las comidas son solo del día

Pasa las de hoy a hace tres días: al recargar la app no salen. Cuando guardes otra comida, se borran de la base de datos.

```sql
UPDATE comidas SET fecha = CURRENT_DATE - 3
WHERE fecha = CURRENT_DATE AND usuario_id = (SELECT id FROM users WHERE email = 'tu@email.com');

SELECT fecha, count(*) FROM comidas GROUP BY fecha;
```

### Buscar en la tabla de alimentos

`usda` son los comunes y `open_food_facts`, los productos de supermercado.

```sql
SELECT nombre, preparacion, marca, kcal, proteinas, hidratos, grasas
FROM alimentos WHERE nombre ILIKE '%pollo%' ORDER BY nombre LIMIT 50;

SELECT origen, count(*) FROM alimentos GROUP BY origen;

SELECT pg_size_pretty(pg_total_relation_size('alimentos')) AS ocupa;
```

### Olvidar las búsquedas guardadas

Lo que se busca con el botón «Buscar más en Open Food Facts» se recuerda 24 horas. Para que vuelva a preguntar:

```sql
DELETE FROM cache WHERE key LIKE '%open-food-facts:%';
```

### Si Open Food Facts no responde

Esto hace la búsqueda del botón desde PowerShell. Si falla, enseña el motivo:

```powershell
docker compose exec app php artisan tinker --execute="dump((new App\Services\OpenFoodFacts)->buscar('yogur danone'))"
```

## 7. Ruleta y cronómetro

### Que la ruleta salga con pesos

Los pesos son los de la última vez que hiciste cada ejercicio. Esto apunta 3 series de 10 con 40 kg, hace diez días, en
todos los que llevan peso. Lo que hayas hecho después sigue mandando.

```sql
INSERT INTO entrenamientos (usuario_id, fecha)
SELECT id, CURRENT_DATE - 10 FROM users WHERE email = 'tu@email.com'
ON CONFLICT DO NOTHING;

INSERT INTO series (entrenamiento_id, ejercicio_id, numero, peso_kg, repeticiones)
SELECT entrenamientos.id, ejercicios.id, 200 + row_number() OVER (), 40, 10
FROM entrenamientos
JOIN users ON users.id = entrenamientos.usuario_id
CROSS JOIN ejercicios
CROSS JOIN generate_series(1, 3)
WHERE email = 'tu@email.com' AND fecha = CURRENT_DATE - 10 AND material <> 'sin_maquina';
```

Llevan números a partir del 201. Para borrarlas:

```sql
DELETE FROM series
WHERE numero > 200
  AND entrenamiento_id IN (
      SELECT entrenamientos.id FROM entrenamientos
      JOIN users ON users.id = entrenamientos.usuario_id WHERE email = 'tu@email.com'
  );
```

Después, [deshaz la simulación](#deshacer-la-simulación).

### Ver las series del combo de hoy

En el dropset, la última lleva menos peso. En cada superserie, los números de los dos ejercicios se alternan.

```sql
SELECT numero, nombre, peso_kg, repeticiones
FROM series
JOIN entrenamientos ON entrenamientos.id = series.entrenamiento_id
JOIN users ON users.id = entrenamientos.usuario_id
JOIN ejercicios ON ejercicios.id = series.ejercicio_id
WHERE email = 'tu@email.com' AND fecha = CURRENT_DATE
ORDER BY numero;
```

### Oír la alarma sin esperar

- *Un toque:* en Entreno, desmarca la campana y vuelve a marcarla.
- *Tres toques:* en Cronómetro → HIIT, pon 5 s de trabajo y 1 ronda.

### Olvidar el combo, la campana y las preferencias del cronómetro

No están en la base de datos, sino en el navegador. En la consola (F12), y después recarga. La primera línea quita también
los demás cambios de hoy (ejercicios añadidos o quitados); las series apuntadas se quedan:

```js
localStorage.removeItem('pique-ajustes');
localStorage.removeItem('pique-crono');
```

## 8. Minijuego

### Que salga la lata divina en la próxima partida

Deja preparada una partida sin empezar en la que sale en el segundo 12. Al pulsar **Jugar**, la app aprovecha esa. Si ya
tenías la tarjeta, te la quita, porque a quien la tiene no le vuelve a salir.

```sql
DELETE FROM logros
WHERE logro = 'lata_divina' AND usuario_id = (SELECT id FROM users WHERE email = 'tu@email.com');

DELETE FROM partidas_latas
WHERE puntos IS NULL AND usuario_id = (SELECT id FROM users WHERE email = 'tu@email.com');

INSERT INTO partidas_latas (usuario_id, fecha, inicio, duracion, divina_segundo)
SELECT id, CURRENT_DATE, now() + interval '1 day', 60, 12 FROM users WHERE email = 'tu@email.com';
```

La hora de inicio está puesta en el futuro para que la app no crea que ya ha pasado la lata. Al empezar pone la de verdad.
Si llevabas puesta la tarjeta, cámbiala antes en **Mi tarjeta**.

### Ver tus partidas

`puntos` vacío es una partida sin terminar. `divina_segundo` dice cuándo sale la lata divina; vacío, que no le tocó.

```sql
SELECT fecha, inicio, duracion, puntos, divina_segundo
FROM partidas_latas JOIN users ON users.id = partidas_latas.usuario_id
WHERE email = 'tu@email.com'
ORDER BY partidas_latas.id DESC LIMIT 20;
```

### No esperar los siete días

Si se te ha escapado, esto pasa a hace ocho días las partidas en las que salió:

```sql
UPDATE partidas_latas SET fecha = CURRENT_DATE - 8
WHERE divina_segundo IS NOT NULL AND puntos IS NOT NULL
  AND usuario_id = (SELECT id FROM users WHERE email = 'tu@email.com');
```

### Llenar el ranking de la semana

Con los [tres amigos de prueba](#crear-tres-amigos-de-prueba) ya creados:

```sql
INSERT INTO partidas_latas (usuario_id, fecha, inicio, duracion, puntos)
SELECT id, CURRENT_DATE, now(), 60, 10 * floor(100 + random() * 400)
FROM users WHERE email LIKE '%@prueba.local';
```

### Comprobar que es semanal

Pasa las partidas a la semana pasada: al volver a entrar en el minijuego, el ranking sale vacío y tu récord sigue.

```sql
UPDATE partidas_latas SET fecha = fecha - 7;
```

### Intentar hacer trampas

Con la app abierta, en la consola del navegador (F12). Pide una partida y manda puntos inventados sin jugar. Tiene que contestar
que la partida todavía no ha terminado:

```js
const pedir = async (metodo, ruta, datos) => (await fetch('/api/minijuego' + ruta, {
    method: metodo,
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(datos),
})).json();

const partida = await pedir('POST', '/partidas', { fecha: new Date().toISOString().slice(0, 10), duracion: 60 });
await pedir('PUT', `/partidas/${partida.id}`, { puntos: 5000, divina: false });
```

Si esperas un minuto y repites la última línea, la guarda: contra eso no hay defensa, porque el juego está en el navegador.
Con `puntos: 50000` no cuela ni esperando.

### Olvidar el silencio y la duración elegida

```js
localStorage.removeItem('pique-minijuego');
```

## 9. Comandos del proyecto

| Para qué | Comando |
|---|---|
| Arrancar | `docker compose up -d` |
| Parar | `docker compose down` (nunca con `-v`: borra la base de datos) |
| Ver si todo está en marcha | `docker compose ps` |
| Crear las tablas nuevas | `docker compose exec app php artisan migrate` |
| Crear las tablas y poner al día los ejercicios y los alimentos | `docker compose exec app php artisan migrate --seed` |
| Qué migraciones están hechas | `docker compose exec app php artisan migrate:status` |
| Deshacer la última tanda de migraciones | `docker compose exec app php artisan migrate:rollback` |
| Ver todas las rutas de la API | `docker compose exec app php artisan route:list --path=api` |
| Probar código PHP suelto | `docker compose exec app php artisan tinker` |
| Ver los errores de Laravel | `docker compose exec app tail -n 50 storage/logs/laravel.log` |
| Ver los errores de Vite | `docker compose logs --tail 50 node` |
| No se ven los cambios de Vue | `docker compose restart node` y Ctrl+F5 |
| Error de permisos (`tempnam()`) | `docker compose exec app chmod -R a+rwX storage bootstrap/cache` |

`docker compose exec app php artisan migrate:fresh --seed` **borra todo**, usuarios incluidos, y deja la base de datos como nueva.

### Cuántas peticiones hace la app al abrirse

En el navegador, F12 → **Red** → **Fetch/XHR**, y recarga la página. En Hoy tiene que salir una sola: `inicio`.

### Borrar una cuenta a mano

Lo normal es que cada uno borre la suya en **Perfil → Borrar mi cuenta**, con su contraseña. Si alguien no la recuerda,
se puede borrar con SQL. Con el usuario se va todo lo suyo (`ON DELETE CASCADE`), menos las sesiones, que no tienen clave ajena:

```sql
DELETE FROM sessions WHERE user_id = (SELECT id FROM users WHERE email = 'tu@email.com');
DELETE FROM users WHERE email = 'tu@email.com';
```

### En tinker

`$yo->constancia(...)` dice la racha, los días que llevas y desde cuándo tendrás otra semana de descanso
(`null` si la tienes ya). Para salir, `exit`.

```php
$yo = App\Models\User::firstWhere('email', 'tu@email.com');
$yo->constancia(today()->toDateString());
$yo->logros;
```

Para ver las consultas SQL que hace un trozo de código:

```php
DB::enableQueryLog();
app(App\Services\EntrenoDelDia::class)->datos($yo, today()->toDateString());
DB::getQueryLog();
```

## 10. Copia de seguridad

Los contenedores tienen que estar en marcha. Cambia `pique` si en tu `.env` el usuario o la base de datos se llaman de otra forma.

**Guardar** (crea `copia.sql` en la carpeta del proyecto; está en `.gitignore`, porque lleva datos de usuarios):

```powershell
docker compose exec db pg_dump -U pique -d pique --clean --if-exists -f /tmp/copia.sql
docker compose cp db:/tmp/copia.sql copia.sql
```

**Recuperar** (sustituye lo que haya por lo de la copia):

```powershell
docker compose cp copia.sql db:/tmp/copia.sql
docker compose exec db psql -U pique -d pique -f /tmp/copia.sql
```

## 11. Sin conexión y en el móvil

Con Vite en marcha (lo normal al programar) la app **no** se guarda en el navegador ni manda notificaciones, porque se vería siempre
la versión anterior. Para probarlo hace falta la app compilada, como en la web.

### Compilar la app en local

```powershell
docker compose up -d
docker compose exec app php artisan migrate
docker compose stop node
docker compose run --rm node npm run build
Remove-Item public\hot -ErrorAction SilentlyContinue
```

La última línea borra el aviso que deja Vite de que está en marcha. Si se queda, la página sale en blanco. Después de cada cambio en Vue hay
que repetir el `npm run build`.

**Para volver a programar:** `docker compose up -d node`. Si en el PC sigue saliendo la versión compilada, recarga un par de veces.

### Sin conexión, en el PC

En http://localhost:8000, F12 → **Application** → **Service workers** → casilla **Offline**. Recarga: la app tiene que abrir igual.
Lo pendiente está en **Application** → **Local storage** → `pique-pendientes`. En la consola:

```js
JSON.parse(localStorage.getItem('pique-pendientes'));
```

### En un móvil Android, con el cable

Nada sale de tu ordenador: el móvil ve tu `localhost` a través del cable. Y al desenchufarlo se queda sin conexión, que es justo lo que se quiere probar.

1. *Móvil:* Ajustes → Acerca del teléfono → pulsa siete veces **Número de compilación**. Después, busca **Depuración USB** en Ajustes y actívala.
2. *Móvil:* conéctalo con un cable de datos, elige **Transferir archivos** y acepta el aviso de depuración.
3. *PC:* en Chrome, abre `chrome://inspect/#devices` → **Port forwarding...** → `8000` y `localhost:8000` → marca **Enable port forwarding** → **Done**.
4. *Móvil:* en Chrome, abre `localhost:8000`.

Al terminar, quita la depuración USB. La app instalada así solo sirve para probar: bórrala cuando instales la de la web.

### En un iPhone, o si el cable no va

Esto crea una dirección temporal `https://....trycloudflare.com` que lleva a tu ordenador. Sale en el recuadro que escribe el comando:

```powershell
docker run --rm cloudflare/cloudflared:latest tunnel --no-autoupdate --url http://host.docker.internal:8000
```

Mientras está abierto, **cualquiera que tenga la dirección entra en tu app local**, así que no la compartas, usa una cuenta de prueba y ciérralo
con Ctrl+C al acabar. Cada vez da una dirección distinta. Para quedarte sin conexión, el modo avión.

### Huawei: que llegue el aviso del descanso

Algunos móviles cierran Chrome para ahorrar batería. Si no llega la notificación: Ajustes → busca **Inicio de aplicaciones** → Chrome →
quita **Gestionar automáticamente** y deja marcado **Ejecutar en segundo plano**.

### Ver qué cambio de la rutina gana

`cambios` guarda la hora a la que se cambió cada día por última vez (1 = lunes), en hora UTC. Si llega un cambio con una hora anterior, no se aplica.

```sql
SELECT cambios FROM rutinas JOIN users ON users.id = rutinas.usuario_id
WHERE email = 'tu@email.com' AND activa;
```

### Mandar dos veces la misma serie

En la consola del navegador (F12), con la sesión iniciada. Las dos veces contesta 204, y en la base de datos hay una sola:

```js
const envio = {
    fecha: new Date().toLocaleDateString('sv'),
    hora: new Date().toISOString(),
    ejercicio_id: 1,
    series: [{ id: crypto.randomUUID(), peso_kg: 40, repeticiones: 10 }],
};
const mandar = () => fetch('/api/series', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(envio),
});

(await mandar()).status;
(await mandar()).status;
```

Recarga para verla. Se borra desde la app.

### Empezar de cero en un navegador

F12 → **Application** → **Storage** → **Clear site data**. Borra la app guardada, la copia y lo pendiente. Lo que ya está en la base de datos no se toca.

## 12. Aviso del descanso desde el servidor

Cuando sales de la app con un descanso en marcha, el servidor apunta un trabajo en la tabla `jobs` con la hora a la que toca. El contenedor
`avisos` mira esa tabla cada segundo y lo manda. En Render va dentro del mismo contenedor que la web.

### Poner la clave

Hace falta una en cada sitio. El comando escribe una línea que empieza por `PUSH_CLAVE=`:

```powershell
docker compose exec app php artisan push:clave
```

- *En local:* pega la línea entera en tu `.env` y después `docker compose up -d --force-recreate avisos`.
- *En la web:* ejecuta el comando otra vez para tener una distinta. En Render, **Environment** → **Add Environment Variable**: en **Key**, `PUSH_CLAVE`; en **Value**, lo que va detrás del primer `=`.

Es secreta: no la subas al repo. Si la cambias, cada móvil se vuelve a apuntar solo al abrir la app. Sin clave todo funciona igual, pero
solo avisa el propio móvil.

### Ver si funciona

Abre la app, mira el código de la página (Ctrl+U) y busca `clave-push`. Si no sale, la clave falta o está mal copiada.

```powershell
docker compose logs -f avisos
```

Al salir de la app con un descanso en marcha y pasar el tiempo, tiene que salir `App\Jobs\AvisarDescanso ... DONE`. Si Google o Apple no lo
aceptan, el motivo queda en el registro:

```powershell
docker compose exec app tail -n 20 storage/logs/laravel.log
```

Con la app compilada y abierta por `https` o `localhost`, como en el [apartado 11](#11-sin-conexión-y-en-el-móvil).

### Ver los que están esperando

```sql
SELECT id, to_timestamp(available_at) AS a_las, attempts FROM jobs ORDER BY available_at;
```

Si vuelves a la app antes, el trabajo sigue en la lista pero no hace nada cuando le toca: se reconoce por un código que ya no está.
