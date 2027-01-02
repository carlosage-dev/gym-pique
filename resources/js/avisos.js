import { ref } from 'vue';
import { abrirAudio, soltarAudio } from './audio';
import { puedeAvisar, pwa, suscribir } from './pwa';

/*
 * Los avisos del cronómetro y de los descansos: sonido, vibración y notificación.
 * El sonido se genera con la Web Audio API del navegador, así que no hay ningún archivo de audio.
 */

// El do de la sexta octava, en hercios
const NOTA = 1046.5;

// Un triángulo no da una sola nota: suenan varias a la vez, y las más agudas se apagan antes.
// Cada una: [cuántas veces la nota, volumen, segundos que tarda en apagarse]
const PARCIALES = [
    [1, 0.52, 2],
    // Casi igual que la primera: al sonar juntas, el sonido tiembla un poco, como el de verdad
    [1.003, 0.18, 1.8],
    [2.76, 0.2, 1],
    [5.4, 0.05, 0.4],
];

const VOLUMEN = 0.62;

// Entre un toque y el siguiente, en segundos
const SEPARACION = 0.34;

// Lo que vibra según los toques, a la vez que suenan: [vibra, para, vibra...], en milisegundos
const VIBRACIONES = { 1: [200], 3: [200, 140, 200, 140, 400] };

// sonar(3): tres toques de triángulo
export async function sonar(toques) {
    // Cada vez es un uso distinto del audio, por si empieza otra antes de que acabe esta
    const uso = Symbol('campana');

    navigator.vibrate?.(VIBRACIONES[toques]);

    const audio = await abrirAudio(uso);

    if (!audio) {
        soltarAudio(uso);

        return;
    }

    const salida = audio.createGain();

    salida.gain.value = VOLUMEN;
    salida.connect(audio.destination);

    for (let toque = 0; toque < toques; toque++) {
        for (const [veces, volumen, duracion] of PARCIALES) {
            const inicio = audio.currentTime + toque * SEPARACION;
            const oscilador = audio.createOscillator();
            const ganancia = audio.createGain();

            oscilador.frequency.value = NOTA * veces;

            // Sube casi de golpe, como al darle con la varilla, y se va apagando poco a poco
            ganancia.gain.setValueAtTime(0, inicio);
            ganancia.gain.linearRampToValueAtTime(volumen, inicio + 0.003);
            ganancia.gain.exponentialRampToValueAtTime(0.0001, inicio + duracion);

            oscilador.connect(ganancia).connect(salida);
            oscilador.start(inicio);
            oscilador.stop(inicio + duracion);
        }
    }

    // Lo que tarda en apagarse el último toque, con un poco de margen
    setTimeout(() => soltarAudio(uso), ((toques - 1) * SEPARACION + PARCIALES[0][2] + 0.2) * 1000);
}

// --- Notificaciones ---

// Lo que ha contestado al pedirle permiso: 'default' (aún nada), 'granted' o 'denied'
export const permiso = ref(window.Notification?.permission ?? 'denied');

// El servidor no admite más (AvisoController). El descanso más largo son 10 minutos
const MAXIMO_SERVIDOR = 15 * 60;

// Si el servidor tiene un aviso encargado, y la última petición, para que no se adelanten unas a otras
let enServidor = false;
let peticion = Promise.resolve();

function pedir(metodo, datos) {
    const envio = {
        method: metodo,
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ endpoint: pwa.suscripcion.endpoint, ...datos }),
        // Que acabe de enviarse aunque el móvil pare la app en este momento
        keepalive: true,
    };

    // No usa api(): si falla no hay nada que decir, queda el aviso del propio móvil
    peticion = peticion.then(() => fetch('/api/aviso', envio)).catch(() => {});
}

/*
 * Encarga una notificación para esa hora a dos a la vez: a public/sw.js, que no necesita conexión, y al servidor,
 * que avisa aunque el móvil haya parado la app. Si llegan las dos, la segunda no suena.
 *
 * La página no puede: en el móvil no la dejan, y Chrome la congela un minuto después de cambiar de app.
 * Si ya había otra encargada, la sustituye. Devuelve false si no se puede.
 */
export function notificar(hora, titulo, texto) {
    const trabajador = pwa.registro?.active;

    if (!trabajador || window.Notification?.permission !== 'granted') {
        return false;
    }

    trabajador.postMessage({ tipo: 'avisar', hora, titulo, texto });

    const segundos = Math.ceil((hora - Date.now()) / 1000);

    if (pwa.suscripcion && segundos > 0 && segundos <= MAXIMO_SERVIDOR) {
        enServidor = true;
        pedir('PUT', { segundos });
    }

    return true;
}

// Quita la que esté encargada y las que se vean
export function callarNotificaciones() {
    pwa.registro?.active?.postMessage({ tipo: 'callar' });

    if (enServidor) {
        enServidor = false;
        pedir('DELETE');
    }
}

// Pide permiso y manda una de prueba. Devuelve el motivo por el que no se puede, o '' si todo va bien
export async function activarNotificaciones() {
    if (!puedeAvisar || !pwa.registro) {
        return 'Este navegador no puede recibir notificaciones. Te avisará la alarma.';
    }

    permiso.value = await Notification.requestPermission();

    if (permiso.value !== 'granted') {
        return 'No has dado permiso para las notificaciones. Se cambia en los ajustes de la página, en el navegador.';
    }

    await navigator.serviceWorker.ready;
    // Si falla, quedan los avisos del propio móvil
    await suscribir().catch(() => {});
    notificar(Date.now(), 'TuPiqueFit', 'Así te avisaré cuando acabe el tiempo.');

    return '';
}
