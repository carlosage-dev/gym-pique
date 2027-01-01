/*
 * El service worker: un programa que el navegador guarda aparte de la página y que sigue ahí
 * aunque la app esté cerrada. Hace tres cosas:
 *
 *   1. Guarda la app en el móvil y la sirve desde ahí: abre al momento, también sin conexión.
 *   2. Mira si hay una versión nueva y la guarda para la próxima vez.
 *   3. Avisa cuando acaba el descanso, si estás en otra app.
 *
 * Los datos (/api) no pasan por aquí: de ellos se encargan copia.js y cola.js.
 */

// Nombre del almacén de archivos del navegador
const ALMACEN = 'tpfit';

const LISTA = '/build/manifest.json';

// Los que no salen en la lista de Vite, porque no los compila
const OTROS = ['/manifest.json', '/iconos/icono-192.png', '/iconos/aviso.png'];

// Al compilar, Vite deja una lista con todos los archivos de la app
async function archivosDe(respuesta) {
    const partes = Object.values(await respuesta.clone().json());

    return partes.flatMap(({ file, css = [], assets = [] }) => [file, ...css, ...assets]).map((archivo) => `/build/${archivo}`);
}

// --- 1 y 2: guardar la app ---

async function guardarApp() {
    const almacen = await caches.open(ALMACEN);
    // no-cache: que pregunte siempre al servidor, aunque el navegador tenga una copia
    const [pagina, lista, listaDeAntes] = await Promise.all([
        fetch('/', { cache: 'no-cache' }),
        fetch(LISTA, { cache: 'no-cache' }),
        almacen.match(LISTA),
    ]);

    // Mientras el servidor arranca puede contestar otra cosa que no es la app
    if (!pagina.ok || !lista.ok || !(await pagina.clone().text()).includes('id="app"')) {
        throw new Error('El servidor no ha devuelto la app');
    }

    const nuevos = await archivosDe(lista);
    const deAntes = listaDeAntes ? await archivosDe(listaDeAntes) : [];
    const guardados = (await almacen.keys()).map(({ url }) => new URL(url).pathname);

    // El nombre lleva un código que cambia con el contenido: los que ya están no se vuelven a bajar.
    // La página va al final: si algo falla a mitad, sigue la versión anterior entera
    await almacen.addAll([...nuevos, ...OTROS].filter((archivo) => !guardados.includes(archivo)));
    await almacen.put(LISTA, lista);
    await almacen.put('/', pagina);

    // Los de la versión anterior se quedan, porque puede haber una pestaña abierta usándolos. Los de más atrás, no
    const sirven = ['/', LISTA, ...OTROS, ...nuevos, ...deAntes];

    await Promise.all(guardados.filter((archivo) => !sirven.includes(archivo)).map((archivo) => almacen.delete(archivo)));
}

// La página dice qué archivo está usando. Si el de la versión guardada es otro, es que hay una nueva
async function hayVersionNueva(enUso) {
    // Sin conexión no se puede mirar, pero puede haber una guardada de antes
    await guardarApp().catch(() => {});

    const guardada = await caches.match('/');

    return guardada ? !(await guardada.text()).includes(enUso) : false;
}

self.addEventListener('install', (evento) => {
    // Si hay otro service worker más antiguo, no espera a que se cierre la app para sustituirlo
    self.skipWaiting();
    evento.waitUntil(guardarApp());
});

self.addEventListener('activate', (evento) => {
    // Empieza a encargarse también de las páginas que ya estaban abiertas
    evento.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (evento) => {
    const { request } = evento;
    const { origin, pathname } = new URL(request.url);

    if (request.method !== 'GET' || origin !== self.location.origin || pathname.startsWith('/api/')) {
        return;
    }

    // Todas las pantallas son la misma página: /rutina, /kcal... Después, Vue Router enseña la que toca
    const guardado = caches.match(request.mode === 'navigate' ? '/' : pathname);

    evento.respondWith(guardado.then((respuesta) => respuesta ?? fetch(request)));
});

// --- 3: avisar ---

let temporizador = null;
let acabar = null;

function callar() {
    clearTimeout(temporizador);
    acabar?.();
}

// Mientras la promesa no se cumpla, el navegador no apaga el service worker. Chrome da 5 minutos como mucho
function avisar({ hora, titulo, texto }) {
    callar();

    return new Promise((cumplir) => {
        acabar = cumplir;

        temporizador = setTimeout(async () => {
            await self.registration.showNotification(titulo, {
                body: texto,
                icon: '/iconos/icono-192.png',
                // El dibujo pequeño de la barra de estado de Android: solo se usa su silueta
                badge: '/iconos/aviso.png',
                vibrate: [200, 140, 200],
                // Con el mismo tag, cada una sustituye a la anterior en vez de acumularse
                tag: 'tpfit',
                renotify: true,
            });
            cumplir();
        }, hora - Date.now());
    });
}

// Al volver a la app, las que haya ya no hacen falta
async function quitarNotificaciones() {
    callar();

    for (const notificacion of await self.registration.getNotifications()) {
        notificacion.close();
    }
}

// Lo que pide la página, con postMessage()
self.addEventListener('message', (evento) => {
    const { tipo, ...datos } = evento.data;

    if (tipo === 'avisar') {
        evento.waitUntil(avisar(datos));
    } else if (tipo === 'callar') {
        evento.waitUntil(quitarNotificaciones());
    } else if (tipo === 'version') {
        evento.waitUntil(hayVersionNueva(datos.enUso).then((nueva) => evento.source?.postMessage({ tipo: 'version', nueva })));
    }
});

// Al tocar la notificación se vuelve a la app, o se abre si se había cerrado
self.addEventListener('notificationclick', (evento) => {
    evento.notification.close();
    evento.waitUntil(
        self.clients.matchAll({ type: 'window' }).then(([ventana]) => (ventana ? ventana.focus() : self.clients.openWindow('/entreno'))),
    );
});
