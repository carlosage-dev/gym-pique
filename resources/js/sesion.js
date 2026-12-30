import { computed, reactive } from 'vue';
import { api } from './api';
import { inicialesDe } from './nombres';

export const sesion = reactive({
    usuario: null,
    comprobada: false,
});

export const ACENTO_POR_DEFECTO = '#E4FF1A';

export const iniciales = computed(() => inicialesDe(sesion.usuario?.name ?? ''));

// Cambia la variable CSS --acento en toda la página
export function aplicarAcento(color) {
    document.documentElement.style.setProperty('--acento', color ?? ACENTO_POR_DEFECTO);
}

// El aviso lo lanza api.js cuando Laravel responde 401
window.addEventListener('sesion-caducada', () => {
    sesion.usuario = null;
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

export async function guardarPerfil(datos) {
    sesion.usuario = await api('PUT', '/perfil', datos);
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
