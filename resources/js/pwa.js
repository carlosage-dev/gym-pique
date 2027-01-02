import { shallowReactive } from 'vue';

/*
 * Lo que convierte la web en una app instalable: el service worker (public/sw.js), las versiones y el botón Instalar.
 */

// shallowReactive y no reactive: solo vigila las propiedades, sin envolver lo que hay dentro.
// Son objetos del navegador, y envueltos no funcionan
export const pwa = shallowReactive({
    // null si el navegador no lo admite, o con Vite en marcha
    registro: null,
    // Dónde se le mandan avisos a este móvil desde el servidor. null si no ha dado permiso o no se puede
    suscripcion: null,
    // Hay otra versión guardada, y esta página todavía es la anterior
    nueva: false,
    // El permiso de Chrome para enseñar su aviso de instalar. En iPhone no existe
    invitacion: null,
    instalada: window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true,
});

// Los iPad dicen que son un Mac, pero un Mac no tiene pantalla táctil
export const esApple =
    /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.userAgent.includes('Macintosh') && navigator.maxTouchPoints > 1);

// La pone Laravel en la página (app.blade.php)
const clavePush = document.querySelector('meta[name="clave-push"]')?.content;

// En iPhone, las notificaciones solo existen con la app instalada, desde iOS 16.4, y solo si las manda el servidor
export const puedeAvisar = Boolean(window.Notification) && (!esApple || Boolean(clavePush));

window.addEventListener('beforeinstallprompt', (evento) => {
    // Chrome enseñaría su propio aviso: se guarda para cuando se pulse el botón
    evento.preventDefault();
    pwa.invitacion = evento;
});

window.addEventListener('appinstalled', () => {
    pwa.instalada = true;
    pwa.invitacion = null;
});

export async function instalar() {
    const { invitacion } = pwa;

    // Solo vale una vez. Si dice que no, Chrome manda otra más adelante
    pwa.invitacion = null;
    await invitacion.prompt();
}

export function buscarVersion() {
    const enUso = document.querySelector('script[type="module"][src]')?.getAttribute('src');

    if (enUso) {
        pwa.registro?.active?.postMessage({ tipo: 'version', enUso });
    }
}

// Le pide al navegador una dirección para mandar avisos a este móvil. Si ya la tenía, devuelve la misma
export async function suscribir() {
    if (!clavePush || !pwa.registro?.pushManager || window.Notification?.permission !== 'granted') {
        return;
    }

    // La primera vez, el service worker puede estar todavía instalándose
    const { pushManager } = await navigator.serviceWorker.ready;
    const opciones = { userVisibleOnly: true, applicationServerKey: clavePush };

    try {
        pwa.suscripcion = await pushManager.subscribe(opciones);
    } catch (error) {
        // Se apuntó con otra clave, de cuando el servidor tenía una distinta
        if (error.name !== 'InvalidStateError') {
            throw error;
        }

        await (await pushManager.getSubscription())?.unsubscribe();
        pwa.suscripcion = await pushManager.subscribe(opciones);
    }
}

export async function prepararPwa() {
    if (!('serviceWorker' in navigator)) {
        return;
    }

    // Mientras se programa no se guarda nada: se vería siempre la versión anterior
    if (import.meta.env.DEV) {
        for (const registro of await navigator.serviceWorker.getRegistrations()) {
            registro.unregister();
        }

        return;
    }

    navigator.serviceWorker.addEventListener('message', ({ data }) => {
        if (data.tipo === 'version') {
            pwa.nueva = data.nueva;
        }
    });

    pwa.registro = await navigator.serviceWorker.register('/sw.js');
    // Si ha recargado la página a mitad de un descanso, el aviso que hubiera encargado ya no vale
    pwa.registro.active?.postMessage({ tipo: 'callar' });
    buscarVersion();

    // Sin conexión no puede apuntarse: se intentará al abrir la app otra vez
    suscribir().catch(() => {});

    // La app puede pasar días abierta en segundo plano
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden) {
            buscarVersion();
        }
    });

    // Que el navegador no borre lo guardado cuando falte sitio. A una app instalada le dice que sí sin preguntar
    if (pwa.instalada) {
        navigator.storage?.persist?.();
    }
}
