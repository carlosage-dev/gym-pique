import { computed, reactive } from 'vue';
import { api } from './api';
import { sesion } from './sesion';

/*
 * La cola de cambios del entreno y de la rutina. Un cambio se ve al momento en pantalla, se apunta aquí
 * y se manda a Laravel. Si no hay conexión se queda en la cola, guardado en el móvil, hasta que vuelva.
 *
 * Siempre se hace así, también con conexión: un solo camino, y si se corta a mitad no se pierde nada.
 * Todos los cambios se pueden mandar dos veces sin que pase nada, porque a veces llega
 * la petición pero no la respuesta, y el móvil no puede saber si se guardó.
 */

// Nombre con el que se guarda en el navegador
const CLAVE_COLA = 'pique-pendientes';

function leer() {
    try {
        return JSON.parse(localStorage.getItem(CLAVE_COLA)) ?? [];
    } catch {
        return [];
    }
}

// cambios: [{ id, usuario, tipo, datos }], en el orden en que se hicieron
// rechazado: Laravel no ha aceptado alguno, y no tiene sentido volver a mandarlo
export const cola = reactive({ cambios: leer(), rechazado: false });

// Puede haber varias pestañas abiertas: si otra toca la cola, se vuelve a leer
window.addEventListener('storage', ({ key }) => {
    if (key === CLAVE_COLA) {
        cola.cambios = leer();
    }
});

function guardar(cambios) {
    cola.cambios = cambios;

    try {
        localStorage.setItem(CLAVE_COLA, JSON.stringify(cambios));
    } catch {
        // Sin almacenamiento (modo privado, por ejemplo) dura hasta que se cierre la app
    }
}

// Solo los suyos: en el mismo móvil puede haber entrado otra persona
export const pendientes = computed(() => cola.cambios.filter(({ usuario }) => usuario === sesion.usuario?.id));

/*
 * Qué sabe hacer la cola. Lo rellenan entreno.js y rutina.js con registrar():
 *
 *   metodo, ruta: cómo se manda a Laravel
 *   aplicar: cambia lo que se ve en pantalla. Tiene que poder repetirse, igual que la petición
 *   sustituye: si deja sin efecto a otro cambio anterior que aún no se ha mandado (opcional)
 *   alLlegar: qué hacer con la respuesta (opcional)
 */
const TIPOS = {};

export function registrar(tipos) {
    Object.assign(TIPOS, tipos);
}

// Sube cada vez que se hace un cambio y cada vez que llega uno. Le sirve a traer(), más abajo
let movimientos = 0;

export function cambiar(tipo, datos) {
    const cambio = {
        id: crypto.randomUUID(),
        usuario: sesion.usuario.id,
        tipo,
        // Cuándo se ha hecho, que puede ser horas antes de que llegue
        datos: { ...datos, hora: new Date().toISOString() },
    };
    const siguen = cola.cambios.filter((otro) => otro.usuario !== cambio.usuario || otro.tipo !== tipo || !TIPOS[tipo].sustituye?.(otro.datos, datos));

    movimientos++;
    TIPOS[tipo].aplicar(cambio.datos);
    guardar([...siguen, cambio]);
    enviar();
}

// Los que aún no han llegado, otra vez encima de unos datos que acaban de venir de Laravel
export function aplicarPendientes(tipos, sirve = () => true) {
    for (const { tipo, datos } of pendientes.value) {
        if (tipo in tipos && sirve(datos)) {
            tipos[tipo].aplicar(datos);
        }
    }
}

// Sin conexión, sesión caducada, límite de peticiones o fallo del servidor: más tarde puede ir bien.
// Lo demás (un 422, por ejemplo) daría siempre el mismo error
function vaAMejor({ estado }) {
    return !estado || estado === 401 || estado === 429 || estado >= 500;
}

async function vaciarCola() {
    // De uno en uno y en orden: no se puede borrar una serie antes de guardarla
    while (pendientes.value.length) {
        const [{ id, tipo, datos }] = pendientes.value;
        const { metodo, ruta, alLlegar } = TIPOS[tipo];
        let respuesta = null;
        let aceptado = true;

        try {
            respuesta = await api(metodo, typeof ruta === 'function' ? ruta(datos) : ruta, datos);
        } catch (error) {
            if (vaAMejor(error)) {
                return;
            }

            aceptado = false;
            cola.rechazado = true;
        }

        movimientos++;
        guardar(cola.cambios.filter((cambio) => cambio.id !== id));

        if (aceptado) {
            alLlegar?.(respuesta);
        }
    }
}

let enviando = null;

// Si ya se está enviando, se espera a ese mismo envío. Nunca da error: lo que no llega sigue en la cola
export function enviar() {
    enviando ??= vaciarCola().finally(() => {
        enviando = null;
    });

    return enviando;
}

export function olvidarPendientes() {
    guardar(cola.cambios.filter(({ usuario }) => usuario !== sesion.usuario?.id));
}

// Pide datos que la cola puede cambiar. Antes manda lo pendiente, y si mientras contestaba
// se ha hecho otro cambio, la respuesta puede venir sin él: se pide otra vez
export async function traer(ruta) {
    let antes;
    let datos;

    await enviar();

    do {
        antes = movimientos;
        datos = await api('GET', ruta);
    } while (antes !== movimientos);

    return datos;
}
