import { amigos } from './amigos';
import { api } from './api';
import { catalogo, ponerCatalogo } from './catalogo';
import { ponerEntreno } from './entreno';
import { fechaDeHoy } from './fechas';
import { ponerRutina } from './rutina';
import { sesion } from './sesion';
import { constancia, revisarLogros } from './tarjetas';

// Todo lo que hace falta para empezar, en una sola petición. Las pantallas siguen pidiendo
// lo que necesitan con cargarRutina(), cargarEntreno()..., pero ya lo encuentran puesto
async function cargarInicio() {
    const hoy = fechaDeHoy();
    const datos = await api('GET', `/inicio?fecha=${hoy}&catalogo=${catalogo.version}`);

    // El usuario, lo primero: ponerEntreno mira de quién son los cambios guardados en el navegador
    sesion.usuario = datos.usuario;
    ponerCatalogo(datos.catalogo);
    ponerRutina(datos.rutina);
    ponerEntreno(datos.entreno);
    amigos.recibidas = datos.solicitudes;
    constancia.revisada = hoy;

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

    try {
        await cargarInicio();
        sesion.comprobada = true;
    } catch (error) {
        // 401 = no ha iniciado sesión: también es una respuesta. Otro fallo se reintenta en la siguiente pantalla
        sesion.comprobada = error.estado === 401;
    }
}
