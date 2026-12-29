import { reactive } from 'vue';
import { api } from './api';

export const sesion = reactive({
    usuario: null,
    comprobada: false,
});

export async function comprobarSesion() {
    if (sesion.comprobada) {
        return;
    }

    try {
        sesion.usuario = await api('GET', '/yo');
        sesion.comprobada = true;
    } catch (error) {
        sesion.comprobada = error.estado === 401;
    }
}

export async function login(datos) {
    sesion.usuario = await api('POST', '/login', {
        ...datos,
        email: datos.email.toLowerCase(),
    });
}

export async function registro(datos) {
    sesion.usuario = await api('POST', '/registro', {
        ...datos,
        email: datos.email.toLowerCase(),
    });
}

export async function logout() {
    try {
        await api('POST', '/logout');
    } catch (error) {
        if (error.estado !== 401) {
            throw error;
        }
    }

    sesion.usuario = null;
}