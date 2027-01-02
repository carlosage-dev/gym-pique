import { computed, reactive, watch } from 'vue';
import { abrirAudio, soltarAudio } from './audio';
import { callarNotificaciones, notificar, sonar } from './avisos';
import { entreno } from './entreno';
import { empezar, nuevaCuenta, parar, reloj } from './reloj';

// Nombre con el que se guardan las preferencias en el navegador
const CLAVE_CRONO = 'pique-crono';

export const MODOS = { hiit: 'HIIT', libre: 'Libre' };

const PREFERENCIAS = {
    modo: 'hiit',
    // Cómo avisa el HIIT al terminar: 'alarma' o 'notificacion'
    aviso: 'alarma',
    // La campana de Entreno: si avisa al acabar el descanso
    alarmaDescanso: true,
    // Ha dicho que no quiere notificaciones: no se le vuelve a preguntar
    sinNotificaciones: false,
    // En segundos. 20 y 10 durante 8 rondas es el protocolo Tabata
    trabajo: 20,
    descanso: 10,
    rondas: 8,
};

function preferenciasGuardadas() {
    try {
        const guardadas = { ...PREFERENCIAS, ...JSON.parse(localStorage.getItem(CLAVE_CRONO)) };

        // Quien usó la versión anterior puede tener guardado el modo Descanso, que ya no está
        return guardadas.modo in MODOS ? guardadas : { ...guardadas, modo: PREFERENCIAS.modo };
    } catch {
        return { ...PREFERENCIAS };
    }
}

export const preferencias = reactive(preferenciasGuardadas());

watch(preferencias, () => {
    try {
        localStorage.setItem(CLAVE_CRONO, JSON.stringify(preferencias));
    } catch {
        // Sin almacenamiento (modo privado, por ejemplo) solo duran hasta recargar
    }
});

function estadoInicial() {
    return {
        // fase: null (sin empezar), 'trabajo', 'descanso' o 'fin'
        hiit: { fase: null, ronda: 1, cuenta: nuevaCuenta() },
        // desde: cuándo se puso en marcha. acumulado: lo que llevaba antes de la última pausa
        libre: { desde: null, acumulado: 0 },
    };
}

// El descanso entre series no está aquí: es del entreno (entreno.descanso)
export const crono = reactive(estadoInicial());

export function vaciarCrono() {
    Object.assign(crono, estadoInicial());
}

// --- HIIT ---

export function empezarHiit() {
    Object.assign(crono.hiit, { fase: 'trabajo', ronda: 1 });
    empezar(crono.hiit.cuenta, preferencias.trabajo);
}

// Trabajo -> descanso -> trabajo de la ronda siguiente... Después de la última ronda no hay descanso
export function pasarFase() {
    const { hiit } = crono;

    if (hiit.fase === 'trabajo' && hiit.ronda >= preferencias.rondas) {
        hiit.fase = 'fin';
        parar(hiit.cuenta);

        return;
    }

    if (hiit.fase === 'trabajo') {
        hiit.fase = 'descanso';
    } else {
        hiit.fase = 'trabajo';
        hiit.ronda++;
    }

    empezar(hiit.cuenta, preferencias[hiit.fase]);
}

// Lo que queda de esta fase, más lo que falta de las siguientes
function finDelHiit() {
    const { fase, ronda, cuenta } = crono.hiit;
    const { trabajo, descanso, rondas } = preferencias;
    const faltan = (rondas - ronda) * (trabajo + descanso) - (fase === 'descanso' ? descanso : 0);

    return cuenta.fin + faltan * 1000;
}

// --- Libre ---

export function tiempoLibre() {
    const { desde, acumulado } = crono.libre;

    return acumulado + (desde === null ? 0 : Math.max(0, reloj.ahora - desde));
}

export function alternarLibre() {
    reloj.ahora = Date.now();

    crono.libre =
        crono.libre.desde === null
            ? { ...crono.libre, desde: reloj.ahora }
            : { desde: null, acumulado: tiempoLibre() };
}

export function reiniciarLibre() {
    reloj.ahora = Date.now();
    crono.libre = { desde: crono.libre.desde === null ? null : reloj.ahora, acumulado: 0 };
}

// --- Avisos ---

// Si ya habías vuelto a la app y acabó hace rato, no suena a destiempo
function llegaTarde(fin) {
    return !document.hidden && reloj.ahora - fin > 3000;
}

// 'descanso' o 'hiit': de qué se ha encargado una notificación al salir de la app. null = de nada
let encargado = null;

function avisarDelHiit(hora) {
    return notificar(hora, '¡HIIT terminado!', `${preferencias.rondas} rondas completadas`);
}

// Al cambiar de app, el móvil acaba parando la página: el aviso queda en manos del service worker y del servidor
function encargarAviso() {
    const { fin, titulo } = entreno.descanso;

    if (fin !== null && preferencias.alarmaDescanso) {
        const texto = titulo === 'Entre ejercicios' ? 'A por el siguiente ejercicio.' : 'A por la siguiente serie.';

        encargado = notificar(fin, '¡Descanso terminado!', texto) ? 'descanso' : null;
    } else if (crono.hiit.cuenta.fin !== null && preferencias.aviso === 'notificacion') {
        encargado = avisarDelHiit(finDelHiit()) ? 'hiit' : null;
    }
}

function revisarDescanso() {
    const { fin } = entreno.descanso;

    if (fin === null || fin > reloj.ahora) {
        return;
    }

    parar(entreno.descanso);

    // Ha acabado sin que lo viera: al volver, la barra lo dice
    if (document.hidden || llegaTarde(fin)) {
        entreno.descanso.acabado = fin;
    }

    if (preferencias.alarmaDescanso && !llegaTarde(fin) && encargado !== 'descanso') {
        sonar(1);
    }
}

function revisarHiit() {
    const { hiit } = crono;
    let fin = null;

    // Es un while porque, si la página ha estado dormida, pueden haber pasado varias fases
    while (hiit.cuenta.fin !== null && hiit.cuenta.fin <= reloj.ahora) {
        fin = hiit.cuenta.fin;
        pasarFase();

        // La fase nueva empieza cuando acabó la anterior, no ahora: así no se va acumulando retraso
        if (hiit.cuenta.fin !== null) {
            hiit.cuenta.fin = fin + hiit.cuenta.duracion;
        }
    }

    if (fin === null || llegaTarde(fin)) {
        return;
    }

    // El cambio de fase siempre suena, porque marca el ritmo. El tipo de aviso es para el final
    if (hiit.fase !== 'fin') {
        sonar(1);
    } else if (encargado !== 'hiit' && (preferencias.aviso !== 'notificacion' || !avisarDelHiit(Date.now()))) {
        sonar(3);
    }
}

function avanzar() {
    reloj.ahora = Date.now();
    revisarDescanso();
    revisarHiit();
}

// --- El reloj ---

export const enMarcha = computed(
    () => entreno.descanso.fin !== null || crono.hiit.cuenta.fin !== null || crono.libre.desde !== null,
);

// Si hay algo que tiene que avisar al acabar
const hayQueAvisar = computed(
    () => (entreno.descanso.fin !== null && preferencias.alarmaDescanso) || crono.hiit.cuenta.fin !== null,
);

let intervalo = null;

// Solo corre cuando hace falta
watch(enMarcha, (corre) => {
    clearInterval(intervalo);
    intervalo = corre ? setInterval(avanzar, 200) : null;
});

// En el HIIT suena cada pocos segundos: se deja abierto todo el rato, para no andar cambiando el volumen de la música
watch(
    () => crono.hiit.cuenta.fin !== null,
    (corre) => (corre ? abrirAudio('hiit') : soltarAudio('hiit')),
);

let bloqueo = null;
let pidiendo = false;

// Con la pantalla apagada la página se duerme y no podría avisar:
// mientras haya que avisar de algo, se le pide al móvil que no la apague
async function mantenerPantalla() {
    if (hayQueAvisar.value && !document.hidden && !bloqueo && !pidiendo) {
        pidiendo = true;

        try {
            bloqueo = await navigator.wakeLock.request('screen');
            // El navegador lo quita solo al cambiar de aplicación
            bloqueo.addEventListener('release', () => {
                bloqueo = null;
            });
        } catch {
            // No lo admite, o va con ahorro de batería: la pantalla se apagará como siempre
        } finally {
            pidiendo = false;
        }
    }

    // Puede haberse parado mientras se pedía
    if (!hayQueAvisar.value) {
        bloqueo?.release();
    }
}

watch(hayQueAvisar, mantenerPantalla);

document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        encargarAviso();

        return;
    }

    callarNotificaciones();
    avanzar();
    encargado = null;
    mantenerPantalla();
});
