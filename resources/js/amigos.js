import { reactive } from 'vue';
import { api } from './api';
import { fechaDeHoy } from './fechas';

function estadoInicial() {
    return {
        // { id, nombre, racha }
        lista: [],
        // Solicitudes sin contestar: { id, nombre, email }
        recibidas: [],
        enviadas: [],
        // Con quién se está comparando. undefined = aún no ha elegido; null = con nadie
        elegido: undefined,
    };
}

export const amigos = reactive(estadoInicial());

export function vaciarAmigos() {
    Object.assign(amigos, estadoInicial());
}

// Se piden cada vez que se abre Pique: mientras tanto, los demás entrenan y contestan
export async function cargarAmigos() {
    const datos = await api('GET', `/amigos?fecha=${fechaDeHoy()}`);

    amigos.lista = datos.amigos;
    amigos.recibidas = datos.recibidas;
    amigos.enviadas = datos.enviadas;
}

// Solo las solicitudes, para el punto de la pestaña Pique
export async function cargarSolicitudes() {
    amigos.recibidas = await api('GET', '/amigos/solicitudes');
}

// Si no ha elegido a nadie, o ya no es su amigo, el primero de la lista
export function amigoElegido() {
    if (amigos.elegido === null) {
        return null;
    }

    return amigos.lista.find(({ id }) => id === amigos.elegido) ?? amigos.lista[0] ?? null;
}

export async function pedirAmistad(email) {
    await api('POST', '/amigos', { email });
    await cargarAmigos();
}

export async function aceptarAmistad(id) {
    await api('PUT', `/amigos/${id}`);
    await cargarAmigos();
}

// Rechazar, cancelar la que has enviado o dejar de ser amigos: en los tres casos se borra
export async function borrarAmistad(id) {
    await api('DELETE', `/amigos/${id}`);
    await cargarAmigos();
}
