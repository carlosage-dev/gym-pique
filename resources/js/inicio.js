import { watch } from 'vue';
import { amigos } from './amigos';
import { catalogo, ponerCatalogo } from './catalogo';
import { cola, pendientes, traer } from './cola';
import { conexion } from './conexion';
import { recuperarCopia } from './copia';
import { entreno, ponerEntreno } from './entreno';
import { fechaDeHoy } from './fechas';
import { ponerRutina } from './rutina';
import { sesion } from './sesion';
import { revisarLogros } from './tarjetas';

// Con una copia guardada, lo que se espera a Laravel al abrir la app antes de enseñarla
const ESPERA_AL_ABRIR = 2500;

// Al volver a la app, si ha pasado este tiempo se piden otra vez los datos: puede haberlos cambiado en otro móvil
const DATOS_VIEJOS = 5 * 60000;

// Mientras falta conexión o queda algo por enviar, cada cuánto se prueba
const REINTENTO = 15000;

let ultimaCarga = 0;

// Todo lo que hace falta para empezar, en una sola petición. Las pantallas siguen pidiendo
// lo que necesitan con cargarRutina(), cargarEntreno()..., pero ya lo encuentran puesto
async function cargarInicio() {
    const quien = sesion.usuario?.id;
    const datos = await traer(`/inicio?fecha=${fechaDeHoy()}&catalogo=${catalogo.version}`);

    // Ha cerrado sesión mientras contestaba
    if (quien && !sesion.usuario) {
        return;
    }

    // El usuario, lo primero: ponerEntreno mira de quién son los cambios guardados en el navegador
    sesion.usuario = datos.usuario;
    ponerCatalogo(datos.catalogo);
    ponerRutina(datos.rutina);
    ponerEntreno(datos.entreno);
    amigos.recibidas = datos.solicitudes;
    ultimaCarga = Date.now();

    // Solo si ha ganado algo hace falta otra petición, para guardarlo y celebrarlo
    if (datos.logros.length) {
        revisarLogros().catch(() => {});
    }
}

// La llama el router antes de enseñar cada pantalla, pero solo hace algo al abrir la app y al entrar
export async function comprobarSesion() {
    if (sesion.comprobada) {
        return;
    }

    const conCopia = !sesion.usuario && recuperarCopia();
    // 401 = no ha iniciado sesión: también es una respuesta. Otro fallo se reintenta en la siguiente pantalla
    const carga = cargarInicio().then(
        () => true,
        (error) => error.estado === 401,
    );

    if (conCopia) {
        // Si el servidor tarda o no hay conexión, se abre con la copia y lo nuevo se pone cuando llegue
        await Promise.race([carga, new Promise((seguir) => setTimeout(seguir, ESPERA_AL_ABRIR))]);
        sesion.comprobada = true;
    } else {
        sesion.comprobada = await carga;
    }
}

let poniendo = null;

// Manda lo pendiente y trae lo último de Laravel
function ponerAlDia() {
    if (sesion.usuario) {
        poniendo ??= cargarInicio()
            // Si no se puede, se queda lo que había
            .catch(() => {})
            .finally(() => {
                poniendo = null;
            });
    }
}

function faltaAlgo() {
    return !conexion.hay || pendientes.value.length > 0;
}

window.addEventListener('online', ponerAlDia);

document.addEventListener('visibilitychange', () => {
    const viejos = Date.now() - ultimaCarga > DATOS_VIEJOS || entreno.fecha !== fechaDeHoy();

    if (!document.hidden && (faltaAlgo() || viejos)) {
        ponerAlDia();
    }
});

setInterval(() => {
    if (!document.hidden && faltaAlgo()) {
        ponerAlDia();
    }
}, REINTENTO);

// Si Laravel no acepta un cambio, en pantalla se ve algo que él no tiene: manda lo suyo
watch(
    () => cola.rechazado,
    (rechazado) => rechazado && ponerAlDia(),
);
