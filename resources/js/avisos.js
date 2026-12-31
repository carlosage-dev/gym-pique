/*
 * Los avisos del cronómetro y de los descansos: sonido, vibración y notificación.
 * El sonido se genera con la Web Audio API del navegador, así que no hay ningún archivo de audio.
 */

// Cada nota: [cuándo empieza, en segundos; frecuencia, en hercios; cuánto dura]
const SONIDOS = {
    fin: [
        [0, 880, 0.18],
        [0.28, 880, 0.18],
        [0.56, 1175, 0.45],
    ],
    trabajo: [[0, 1047, 0.35]],
    descanso: [[0, 523, 0.35]],
};

const VIBRACIONES = {
    fin: [200, 100, 200, 100, 400],
    trabajo: [200],
    descanso: [100],
};

let audio = null;

// Los navegadores no dejan sonar nada hasta que se toca la página: se prepara con cada toque.
// Se repite porque el móvil puede volver a cortarlo al bloquearse
export function prepararSonido() {
    audio ??= new AudioContext();

    if (audio.state !== 'running') {
        audio.resume().catch(() => {});
    }
}

export function sonar(tipo) {
    navigator.vibrate?.(VIBRACIONES[tipo]);

    // Con el audio cortado, las notas se quedarían en cola y sonarían más tarde, sin venir a cuento
    if (audio?.state !== 'running') {
        return;
    }

    for (const [retraso, frecuencia, duracion] of SONIDOS[tipo]) {
        const inicio = audio.currentTime + retraso;
        const oscilador = audio.createOscillator();
        const volumen = audio.createGain();

        // La onda cuadrada se oye mejor que la normal entre el ruido del gimnasio
        oscilador.type = 'square';
        oscilador.frequency.value = frecuencia;

        // Sube y baja el volumen poco a poco: de golpe se oiría un chasquido
        volumen.gain.setValueAtTime(0, inicio);
        volumen.gain.linearRampToValueAtTime(0.35, inicio + 0.01);
        volumen.gain.setValueAtTime(0.35, inicio + duracion - 0.05);
        volumen.gain.linearRampToValueAtTime(0, inicio + duracion);

        oscilador.connect(volumen).connect(audio.destination);
        oscilador.start(inicio);
        oscilador.stop(inicio + duracion);
    }
}

// Devuelve false si el navegador no deja. En casi todos los móviles, new Notification() da un error:
// ahí las notificaciones solo las puede mandar un service worker, que llegará con la PWA
export function notificar(titulo, texto) {
    try {
        // Con el mismo tag, cada una sustituye a la anterior en vez de acumularse
        const notificacion = new Notification(titulo, { body: texto, tag: 'pique' });

        notificacion.onclick = () => {
            window.focus();
            notificacion.close();
        };

        return Notification.permission === 'granted';
    } catch {
        return false;
    }
}

// Pide permiso y manda una de prueba. Devuelve el motivo por el que no se puede, o '' si todo va bien
export async function activarNotificaciones() {
    const noPuede = 'Este navegador todavía no puede recibir notificaciones de Pique. Te avisará la alarma.';

    if (!('Notification' in window)) {
        return noPuede;
    }

    // Sin permiso no enseña nada, pero sirve para saber si da error antes de preguntar
    try {
        new Notification('Pique').close();
    } catch {
        return noPuede;
    }

    if ((await Notification.requestPermission()) !== 'granted') {
        return 'No has dado permiso para las notificaciones. Se cambia en los ajustes de la página, en el navegador.';
    }

    return notificar('Pique', 'Así te avisaré cuando acabe el tiempo.') ? '' : noPuede;
}
