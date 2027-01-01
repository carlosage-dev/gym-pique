import { ref } from 'vue';
import { pwa } from './pwa';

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

let audio = null;

// Los navegadores no dejan sonar nada hasta que se toca la página: se prepara con cada toque.
// Se repite porque el móvil puede volver a cortarlo al bloquearse
export async function prepararSonido() {
    audio ??= new AudioContext();

    if (audio.state !== 'running') {
        await audio.resume().catch(() => {});
    }
}

// El audio, si ya puede sonar. Lo comparte el minijuego, que tiene sus propios sonidos
export function audioListo() {
    return audio?.state === 'running' ? audio : null;
}

// sonar(3): tres toques de triángulo
export function sonar(toques) {
    navigator.vibrate?.(VIBRACIONES[toques]);

    // Con el audio cortado, las notas se quedarían en cola y sonarían más tarde, sin venir a cuento
    if (audio?.state !== 'running') {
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
}

// --- Notificaciones ---

// Lo que ha contestado al pedirle permiso: 'default' (aún nada), 'granted' o 'denied'
export const permiso = ref(window.Notification?.permission ?? 'denied');

/*
 * Le encarga a public/sw.js una notificación para esa hora. No la manda la página porque en el móvil no la dejan
 * y porque Chrome la congela un minuto después de cambiar de app; al service worker, no.
 * Si ya había otra encargada, la sustituye. Devuelve false si no se puede.
 */
export function notificar(hora, titulo, texto) {
    const trabajador = pwa.registro?.active;

    if (!trabajador || window.Notification?.permission !== 'granted') {
        return false;
    }

    trabajador.postMessage({ tipo: 'avisar', hora, titulo, texto });

    return true;
}

// Quita la que esté encargada y las que se vean
export function callarNotificaciones() {
    pwa.registro?.active?.postMessage({ tipo: 'callar' });
}

// Pide permiso y manda una de prueba. Devuelve el motivo por el que no se puede, o '' si todo va bien
export async function activarNotificaciones() {
    if (!window.Notification || !pwa.registro) {
        return 'Este navegador no puede recibir notificaciones. Te avisará la alarma.';
    }

    permiso.value = await Notification.requestPermission();

    if (permiso.value !== 'granted') {
        return 'No has dado permiso para las notificaciones. Se cambia en los ajustes de la página, en el navegador.';
    }

    // La primera vez, el service worker puede estar todavía instalándose
    await navigator.serviceWorker.ready;
    notificar(Date.now(), 'TuPiqueFit', 'Así te avisaré cuando acabe el tiempo.');

    return '';
}
