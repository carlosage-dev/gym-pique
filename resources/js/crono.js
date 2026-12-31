import { computed, reactive, watch } from 'vue';
import { notificar, sonar } from './avisos';
import { ejercicioActual, entreno, textoSerie } from './entreno';
import { empezar, nuevaCuenta, parar, reloj } from './reloj';

// Nombre con el que se guardan las preferencias en el navegador
const CLAVE_CRONO = 'pique-crono';

const PREFERENCIAS = {
    modo: 'descanso',
    aviso: 'alarma',
    // En segundos. 20 y 10 durante 8 rondas es el protocolo Tabata
    trabajo: 20,
    descanso: 10,
    rondas: 8,
    // El descanso entre series cuando no hay ningún ejercicio pendiente
    entreSeries: 90,
};

function preferenciasGuardadas() {
    try {
        return { ...PREFERENCIAS, ...JSON.parse(localStorage.getItem(CLAVE_CRONO)) };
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

// El descanso entre series no está aquí: es el mismo del entreno (entreno.descanso)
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

function avisarDelFin(titulo, texto) {
    if (preferencias.aviso !== 'notificacion' || !notificar(titulo, texto)) {
        sonar('fin');
    }
}

function revisarDescanso() {
    const { fin } = entreno.descanso;

    if (fin === null || fin > reloj.ahora) {
        return;
    }

    parar(entreno.descanso);

    if (!llegaTarde(fin)) {
        const actual = ejercicioActual();

        avisarDelFin('Se acabó el descanso', actual ? `Siguiente: ${textoSerie(actual)}` : 'A por la siguiente serie');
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
    if (hiit.fase === 'fin') {
        avisarDelFin('¡HIIT terminado!', `${preferencias.rondas} rondas completadas`);
    } else {
        sonar(hiit.fase);
    }
}

function avanzar() {
    reloj.ahora = Date.now();
    revisarDescanso();
    revisarHiit();
}

// --- El reloj ---

const hayCuentaAtras = computed(() => entreno.descanso.fin !== null || crono.hiit.cuenta.fin !== null);
const enMarcha = computed(() => hayCuentaAtras.value || crono.libre.desde !== null);

let intervalo = null;

// Solo corre cuando hace falta
watch(enMarcha, (corre) => {
    clearInterval(intervalo);
    intervalo = corre ? setInterval(avanzar, 200) : null;
});

let bloqueo = null;
let pidiendo = false;

// Con la pantalla apagada la página se duerme y no podría avisar:
// mientras hay una cuenta atrás, se le pide al móvil que no la apague
async function mantenerPantalla() {
    if (hayCuentaAtras.value && !document.hidden && !bloqueo && !pidiendo) {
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
    if (!hayCuentaAtras.value) {
        bloqueo?.release();
    }
}

watch(hayCuentaAtras, mantenerPantalla);

document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
        avanzar();
        mantenerPantalla();
    }
});
