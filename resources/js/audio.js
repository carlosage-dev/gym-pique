import { esApple } from './pwa';

/*
 * El audio del móvil, para lo que genera la app: la campana y el minijuego.
 *
 * Se abre cuando algo va a sonar y se suelta al acabar. Mientras está abierto, aunque no suene nada, algunos
 * móviles cambian cómo se oye lo demás: en un Huawei, la música que tuvieras puesta subía de volumen.
 */
let audio = null;

// Quién lo está usando. Hasta que no quede nadie, no se suelta
const usos = new Set();

// El audio, si ya puede sonar
export function audioListo() {
    return audio?.state === 'running' ? audio : null;
}

// uso: lo que sea que sirva para reconocerlo después, en soltarAudio()
export async function abrirAudio(uso) {
    usos.add(uso);
    audio ??= new AudioContext();

    if (audio.state !== 'running') {
        // Hasta que no se toca la página, el navegador no deja sonar nada y se quedaría esperando:
        // pasado un segundo se da por perdido, para que no suene más tarde sin venir a cuento
        await Promise.race([audio.resume().catch(() => {}), new Promise((seguir) => setTimeout(seguir, 1000))]);
    }

    return audioListo();
}

export function soltarAudio(uso) {
    usos.delete(uso);

    // En iPhone se deja abierto: allí solo se puede volver a abrir justo al tocar la pantalla
    if (usos.size || esApple) {
        return;
    }

    audio?.close();
    audio = null;
}

// Por eso mismo, en iPhone se abre al tocar. Se repite porque el móvil puede cortarlo al bloquearse
if (esApple) {
    document.addEventListener('click', () => abrirAudio('iphone'));
}
