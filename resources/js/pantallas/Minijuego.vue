<script setup>
import { computed, onMounted, onUnmounted, reactive, ref, watch } from 'vue';
import { api, mensajeDe } from '../api';
import { abrirAudio, soltarAudio } from '../audio';
import { conexion } from '../conexion';
import Carga from '../componentes/Carga.vue';
import Marcador from '../componentes/Marcador.vue';
import Puestos from '../componentes/Puestos.vue';
import TarjetaUsuario from '../componentes/TarjetaUsuario.vue';
import Volver from '../componentes/Volver.vue';
import { fechaCorta, fechaDeHoy } from '../fechas';
import { COLORES, imagenDivina, imagenLata } from '../minijuego/dibujos';
import { crearJuego } from '../minijuego/juego';
import { cargarSonidos, sonar } from '../minijuego/sonidos';
import { nombreCorto } from '../nombres';
import { ACENTO_POR_DEFECTO, sesion } from '../sesion';

const CLAVE = 'pique-minijuego';
const DURACIONES = [
    { segundos: 60, nombre: '1 minuto', nota: 'Cuenta para el ranking' },
    { segundos: 120, nombre: '2 minutos', nota: 'Por diversión' },
];
// Lo que se espera al servidor para empezar. Si no contesta, se juega sin guardar
const ESPERA_AL_EMPEZAR = 8000;

const ALTAVOZ = 'M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 0 1 0 7M19 6a9 9 0 0 1 0 12';
const MUDO = 'M4 9v6h4l5 4V5L8 9zM17 9.5l5 5M22 9.5l-5 5';

const espera = (ms) => new Promise((seguir) => setTimeout(seguir, ms));
const conPuntos = (numero) => numero.toLocaleString('es-ES', { useGrouping: 'always' });

// Lo que recuerda este navegador
const ajustes = reactive(leerAjustes());
watch(ajustes, () => {
    try {
        localStorage.setItem(CLAVE, JSON.stringify(ajustes));
    } catch {
        // Sin almacenamiento, valen hasta que se cierre la app
    }
});

function leerAjustes() {
    try {
        return { silencio: false, duracion: 60, ...JSON.parse(localStorage.getItem(CLAVE)) };
    } catch {
        return { silencio: false, duracion: 60 };
    }
}

// 'antes', 'cuenta', 'jugando' o 'despues'
const fase = ref('antes');
// 3, 2, 1 y, si el servidor aún no ha contestado, null
const cuenta = ref(3);
const estado = ref(null);
const mensaje = ref('');
const error = ref('');

// null = sin conexión. De Laravel: { records: { 60: 3450 }, divina: { tuya, vuelve }, puestos: [...] }
const resumen = ref(null);
const record = computed(() => resumen.value?.records[ajustes.duracion] ?? 0);

// La partida que se está jugando o que acaba de terminar. Sin id, se juega sin conexión y no se guarda
const partida = reactive({ id: null, cazada: false, recordAnterior: 0, guardado: 'no', ganada: false });

const marco = ref(null);
const lienzoLatas = ref(null);
const lienzoCielo = ref(null);
const dibujos = ref({});
const divina = ref('');

let juego = null;
// Cada partida lleva su número: si se deja a medias, lo que quede pendiente de ella ya no hace nada
let turno = 0;
let borrarMensaje = 0;

async function cargarResumen() {
    // Al terminar cada partida llega uno nuevo: solo hay que pedirlo al entrar
    try {
        resumen.value ??= await api('GET', `/minijuego?fecha=${fechaDeHoy()}`);
    } catch (fallo) {
        if (!fallo.sinConexion) {
            throw fallo;
        }
    }
}

// En cuanto vuelve la conexión, salen el récord y el ranking
watch(
    () => conexion.hay,
    (hay) => hay && cargarResumen().catch(() => {}),
);

// La hora de inicio la apunta Laravel, que además dice en qué segundo sale la lata divina, si le toca.
// Sin conexión se puede jugar igual, pero sin lata divina y sin guardar nada
async function pedirPartida() {
    try {
        return await api('POST', '/minijuego/partidas', { fecha: fechaDeHoy(), duracion: ajustes.duracion }, ESPERA_AL_EMPEZAR);
    } catch (fallo) {
        if (!fallo.sinConexion) {
            throw fallo;
        }

        return { id: null, divina: null };
    }
}

// El audio del móvil, abierto solo mientras se juega
watch([fase, () => ajustes.silencio], () => {
    const suena = ['cuenta', 'jugando'].includes(fase.value) && !ajustes.silencio;

    suena ? abrirAudio('minijuego') : soltarAudio('minijuego');
});

// --- Lo que avisa el juego ---

function avisar(nuevo) {
    if (nuevo.mensaje && nuevo.mensaje !== estado.value?.mensaje) {
        mensaje.value = nuevo.mensaje;
        clearTimeout(borrarMensaje);
        borrarMensaje = setTimeout(() => (mensaje.value = ''), 1400);
    }

    estado.value = nuevo;
}

function suceso(nombre) {
    if (!ajustes.silencio) {
        sonar(nombre);
    }

    if (nombre === 'divina') {
        partida.cazada = true;
    }

    if (nombre === 'fin') {
        terminar();
    }
}

// --- La partida ---

async function jugar() {
    const este = ++turno;

    error.value = '';
    mensaje.value = '';
    juego.preparar(ajustes.duracion);
    fase.value = 'cuenta';

    try {
        // Se pide durante la cuenta atrás, y no se empieza hasta que contesta
        const [nueva] = await Promise.all([pedirPartida(), contar(este)]);

        if (este === turno) {
            Object.assign(partida, { id: nueva.id, cazada: false, recordAnterior: record.value, guardado: 'no', ganada: false });
            fase.value = 'jugando';
            juego.empezar(nueva.divina);
        }
    } catch (fallo) {
        if (este === turno) {
            dejar();
            error.value = mensajeDe(fallo, 'No se ha podido empezar la partida. Inténtalo otra vez.');
        }
    }
}

async function contar(este) {
    for (const numero of [3, 2, 1, null]) {
        if (este !== turno) {
            return;
        }

        cuenta.value = numero;
        await espera(numero ? 700 : 0);
    }
}

async function terminar() {
    const este = turno;

    if (partida.id) {
        guardar();
    }

    // Un momento para ver la última explosión
    await espera(1300);

    if (este === turno) {
        juego.limpiar();
        fase.value = 'despues';
    }
}

async function guardar() {
    const este = turno;

    error.value = '';
    partida.guardado = 'guardando';

    try {
        const nuevo = await api('PUT', `/minijuego/partidas/${partida.id}`, { puntos: estado.value.puntos, divina: partida.cazada });

        resumen.value = nuevo;

        if (este === turno) {
            partida.guardado = 'si';
            partida.ganada = partida.cazada && nuevo.divina.tuya;
        }
    } catch (fallo) {
        if (este === turno) {
            partida.guardado = 'no';
            error.value = mensajeDe(fallo, 'No se ha podido guardar. Revisa la conexión.');
        }
    }
}

function dejar() {
    turno++;
    juego.limpiar();
    fase.value = 'antes';
}

function tocar(evento) {
    if (fase.value === 'jugando') {
        juego.tocar(evento.offsetX, evento.offsetY);
    }
}

// --- Al entrar y al salir de la pantalla ---

let medido = '';

function medir() {
    const { clientWidth, clientHeight } = lienzoLatas.value;
    const ahora = `${clientWidth}x${clientHeight}`;

    if (ahora !== medido) {
        medido = ahora;
        juego.medir();
    }
}

// Avisa cuando cambia de tamaño: al girar el móvil o al mover la ventana
const observador = new ResizeObserver(medir);

onMounted(async () => {
    juego = crearJuego({
        canvas: lienzoLatas.value,
        fondo: lienzoCielo.value,
        acento: sesion.usuario?.color_acento ?? ACENTO_POR_DEFECTO,
        avisar,
        suceso,
    });

    // Las letras de las latas son de esta fuente: hay que esperar a que llegue, pero no para siempre
    await Promise.race([document.fonts.load("italic 800 31px 'Barlow Condensed'", 'TPFI¡Ó').catch(() => {}), espera(2500)]);

    // Puede haberse ido mientras tanto
    if (!lienzoLatas.value) {
        return;
    }

    observador.observe(marco.value);
    dibujos.value = Object.fromEntries(COLORES.map(({ hex }) => [hex, imagenLata(hex, 2).toDataURL()]));
    divina.value = imagenDivina(1.6).toDataURL();

    cargarSonidos();
});

onUnmounted(() => {
    turno++;
    soltarAudio('minijuego');
    juego.limpiar();
    observador.disconnect();
    clearTimeout(borrarMensaje);
});
</script>

<template>
    <div class="pantalla-juego">
        <div ref="marco" class="marco">
            <canvas ref="lienzoCielo" aria-hidden="true" />
            <canvas ref="lienzoLatas" class="latas" role="img" aria-label="Latas de colores en movimiento" @pointerdown.prevent="tocar" />

            <template v-if="fase === 'cuenta' || fase === 'jugando'">
                <Marcador :estado="estado" :mensaje="mensaje" :dibujos="dibujos">
                    <button type="button" class="redondo" :aria-label="ajustes.silencio ? 'Poner el sonido' : 'Quitar el sonido'" @click="ajustes.silencio = !ajustes.silencio">
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true">
                            <path :d="ajustes.silencio ? MUDO : ALTAVOZ" />
                        </svg>
                    </button>
                    <button type="button" class="redondo" aria-label="Dejar la partida" @click="dejar">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true">
                            <path d="M5 5l14 14M19 5L5 19" />
                        </svg>
                    </button>
                </Marcador>

                <p v-if="fase === 'cuenta'" class="cuenta" :class="{ esperando: !cuenta }">{{ cuenta ?? 'Conectando…' }}</p>
            </template>

            <div v-else class="panel">
                <header>
                    <Volver a="/" />
                    <button type="button" class="redondo" :aria-label="ajustes.silencio ? 'Poner el sonido' : 'Quitar el sonido'" @click="ajustes.silencio = !ajustes.silencio">
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true">
                            <path :d="ajustes.silencio ? MUDO : ALTAVOZ" />
                        </svg>
                    </button>
                </header>

                <!-- Antes de jugar -->
                <template v-if="fase === 'antes'">
                    <div class="portada" aria-hidden="true">
                        <img v-for="{ hex } in COLORES.slice(1, 4)" :key="hex" :src="dibujos[hex]" alt="" />
                    </div>
                    <h1>Minijuego</h1>
                    <p class="reglas">
                        Toca solo las latas del color que se pide. Si aciertas rápido sube el combo y suman más; si tocas otra, se pierde. Cada 7 latas subes de nivel y van más deprisa.
                    </p>

                    <Carga :tareas="[cargarResumen]">
                        <div class="duraciones">
                            <button
                                v-for="{ segundos, nombre, nota } in DURACIONES"
                                :key="segundos"
                                type="button"
                                :aria-pressed="ajustes.duracion === segundos"
                                @click="ajustes.duracion = segundos"
                            >
                                {{ nombre }}<small>{{ nota }}</small>
                            </button>
                        </div>
                        <p v-if="record" class="ayuda centro">Tu récord: {{ conPuntos(record) }} puntos</p>

                        <!-- Cuando ya la ha cazado no vuelve a salir, así que no hay nada que anunciar -->
                        <section v-if="resumen && !resumen.divina.tuya" class="anuncio">
                            <img :src="divina" alt="" />
                            <div v-if="resumen.divina.vuelve">
                                <h2>La lata divina ya ha salido</h2>
                                <p>Se te escapó. Puede volver a partir del {{ fechaCorta(resumen.divina.vuelve) }}.</p>
                            </div>
                            <div v-else>
                                <h2>Puede salir la lata divina</h2>
                                <p>Cruza la pantalla una sola vez. Si la cazas, desbloqueas su tarjeta para el ranking. Si se te escapa, tendrás que esperar una semana.</p>
                            </div>
                        </section>

                        <p v-if="!conexion.hay" class="fuera" role="status">
                            Sin conexión con el servidor puedes jugar, pero no se guarda nada: ni récord, ni ranking, ni lata divina.
                        </p>
                        <p v-if="error" class="error centro" role="alert">{{ error }}</p>
                        <button type="button" class="boton" @click="jugar">Jugar</button>
                    </Carga>
                </template>

                <!-- Después de jugar -->
                <template v-else>
                    <h1 class="fin">Se acabó</h1>
                    <p class="total">{{ conPuntos(estado.puntos) }}</p>
                    <p v-if="!partida.id" class="fuera">Has jugado sin conexión: esta partida no se guarda ni cuenta para el ranking.</p>
                    <p v-else class="centro">
                        <strong v-if="estado.puntos > partida.recordAnterior">¡Nuevo récord!</strong>
                        <template v-else>Tu récord: {{ conPuntos(partida.recordAnterior) }}.</template>
                        {{ ajustes.duracion === 60 ? 'Cuenta para el ranking de esta semana.' : 'La de 2 minutos no cuenta para el ranking.' }}
                    </p>

                    <div v-if="error" class="fallo" role="alert">
                        <p class="error">{{ error }}</p>
                        <button type="button" class="boton secundario" @click="guardar">Guardar otra vez</button>
                    </div>
                    <p v-else-if="partida.guardado === 'guardando'" class="ayuda centro">Guardando…</p>

                    <section v-if="partida.ganada" class="premio">
                        <h2>¡Has cazado la lata divina!</h2>
                        <TarjetaUsuario
                            tarjeta="divina"
                            :puesto="1"
                            :nombre="nombreCorto(sesion.usuario?.name ?? '')"
                            :valor="conPuntos(estado.puntos)"
                            unidad="pts"
                            entera
                        />
                        <p>Su tarjeta es tuya para siempre. <RouterLink to="/tarjetas">Ponérmela</RouterLink></p>
                    </section>

                    <dl>
                        <div>
                            <dt>Latas</dt>
                            <dd>{{ estado.aciertos }}</dd>
                        </div>
                        <div>
                            <dt>Mejor combo</dt>
                            <dd>x{{ estado.mejorCombo }}</dd>
                        </div>
                        <div>
                            <dt>Nivel</dt>
                            <dd>{{ estado.nivel }}</dd>
                        </div>
                    </dl>

                    <button type="button" class="boton" :disabled="partida.guardado === 'guardando'" @click="jugar">Otra partida</button>
                    <button type="button" class="boton secundario" @click="dejar">Cambiar duración</button>
                </template>

                <section v-if="resumen" class="ranking">
                    <h2>Ranking de la semana</h2>
                    <Puestos v-if="resumen.puestos.length" :lista="resumen.puestos" :unidad="() => 'pts'" />
                    <p class="ayuda">
                        {{ resumen.puestos.length ? 'La mejor partida de 1 minuto de cada uno, de lunes a domingo.' : 'Esta semana no ha jugado nadie todavía. Estrénalo tú.' }}
                    </p>
                    <RouterLink v-if="resumen.puestos.length" to="/tarjetas">Cambiar mi tarjeta</RouterLink>
                </section>
            </div>
        </div>
    </div>
</template>

<style scoped>
.pantalla-juego {
    position: fixed;
    inset: 0;
    background: #060609;
}

.marco {
    position: relative;
    width: min(100%, 480px);
    height: 100%;
    margin: 0 auto;
    overflow: hidden;
    container-type: inline-size;
}

canvas {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
}

/* En el ordenador, con la forma de un móvil: si fuera más ancho, las latas no cabrían a lo alto */
@media (min-aspect-ratio: 3 / 4) {
    .marco {
        width: min(480px, 54vh);
    }
}

/* Sin esto, el móvil podría tomar un toque rápido por un zoom o por un gesto de desplazar */
.latas {
    touch-action: none;
    user-select: none;
    -webkit-user-select: none;
    -webkit-tap-highlight-color: transparent;
}

button {
    cursor: pointer;
    touch-action: manipulation;
}

.redondo {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 44px;
    height: 44px;
    border-radius: 50%;
    background: rgb(8 5 18 / 80%);
}

.cuenta {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: var(--fuente-titulos);
    font-size: 52cqw;
    font-style: italic;
    font-weight: 800;
    line-height: 1;
    text-shadow:
        0 0 30px var(--acento),
        0 6px 0 #0b0b0c;
    pointer-events: none;
}

.esperando {
    font-size: 12cqw;
}

/* --- Antes y después de jugar --- */
.panel {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    gap: 14px;
    padding: 14px 16px 24px;
    overflow-y: auto;
    background: linear-gradient(rgb(6 4 15 / 25%), rgb(6 4 15 / 72%) 34%, rgb(6 4 15 / 90%));
}

.panel > * {
    flex: none;
}

header {
    display: flex;
    align-items: center;
    justify-content: space-between;
}

.portada {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 132px;
}

.portada img {
    width: auto;
    height: 158px;
    margin: 0 -11px;
}

.portada img:first-child {
    transform: rotate(-16deg) translateY(8px);
}

.portada img:last-child {
    transform: rotate(16deg) translateY(8px);
}

h1 {
    font-size: 46px;
    font-style: italic;
    font-weight: 800;
    line-height: 1;
    text-align: center;
}

h2 {
    font-family: var(--fuente-titulos);
    font-size: 19px;
    font-weight: 700;
    line-height: 1.1;
    text-transform: uppercase;
}

.reglas,
.centro {
    font-size: 14px;
    line-height: 1.5;
    text-align: center;
}

.fuera {
    padding: 12px 14px;
    border-radius: 12px;
    background: rgb(38 36 50 / 92%);
    font-size: 14px;
    line-height: 1.45;
    text-align: center;
}

.reglas {
    max-width: 40ch;
    margin: 0 auto;
}

.duraciones {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
}

.duraciones button {
    min-height: 56px;
    padding: 6px 4px;
    border: 2px solid transparent;
    border-radius: 12px;
    background: rgb(38 36 50 / 92%);
    font-family: var(--fuente-titulos);
    font-size: 19px;
    font-weight: 700;
    line-height: 1.1;
}

.duraciones small {
    display: block;
    margin-top: 3px;
    font-family: var(--font-sans);
    font-size: 12px;
    font-weight: 400;
    color: #c9c7d4;
}

.duraciones [aria-pressed='true'] {
    border-color: var(--acento);
    background: color-mix(in srgb, var(--acento) 16%, #0b0a12);
}

.anuncio {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 12px 14px 12px 4px;
    border: 2px solid #ffc93c;
    border-radius: 16px;
    background: rgb(40 28 6 / 88%);
}

.anuncio img {
    flex: none;
    width: 104px;
    margin: -14px -4px;
}

.anuncio h2,
.premio h2 {
    color: #ffd84d;
}

.anuncio p {
    margin-top: 4px;
    font-size: 13px;
    line-height: 1.45;
}

.fin {
    font-size: 34px;
}

.total {
    font-family: var(--fuente-titulos);
    font-size: 92px;
    font-style: italic;
    font-weight: 800;
    line-height: 0.9;
    text-align: center;
    text-shadow: 0 0 26px var(--acento);
}

.fallo,
.premio {
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.fallo p,
.premio h2,
.premio p {
    font-size: 14px;
    text-align: center;
}

.premio h2 {
    font-size: 22px;
}

dl {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 8px;
}

dl div {
    display: flex;
    flex-direction: column-reverse;
    padding: 10px 4px;
    border-radius: 14px;
    background: rgb(22 20 32 / 92%);
    text-align: center;
}

dt {
    font-size: 12px;
    color: #c9c7d4;
}

dd {
    font-family: var(--fuente-titulos);
    font-size: 30px;
    font-weight: 800;
    line-height: 1;
}

.ranking {
    padding-top: 14px;
    border-top: 1px solid rgb(255 255 255 / 14%);
}

a {
    font-weight: 600;
    color: var(--acento);
}

.ranking a {
    display: inline-block;
    padding: 12px 0;
    font-size: 13px;
}
</style>
