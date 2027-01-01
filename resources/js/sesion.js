import { computed, reactive } from 'vue';
import { api } from './api';
import { inicialesDe } from './nombres';

export const sesion = reactive({
    usuario: null,
    // Si ya se sabe quién es, o que no hay nadie (lo mira inicio.js)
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

export async function login(datos) {
    entrar(await api('POST', '/login', { ...datos, email: datos.email.toLowerCase() }));
}

export async function registro(datos) {
    entrar(await api('POST', '/registro', { ...datos, email: datos.email.toLowerCase() }));
}

function entrar(usuario) {
    sesion.usuario = usuario;
    // Así, al cambiar de pantalla, comprobarSesion() carga sus datos
    sesion.comprobada = false;
}

export async function guardarPerfil(datos) {
    sesion.usuario = await api('PUT', '/perfil', datos);
}

// alSalir: lo que haya que hacer cuando ya es seguro que ha salido, pero antes de olvidar quién era
export async function logout(alSalir) {
    try {
        await api('POST', '/logout');
    } catch (error) {
        if (error.estado !== 401) {
            throw error;
        }
    }

    alSalir();
    sesion.usuario = null;
}

export async function borrarCuenta(password, alSalir) {
    await api('DELETE', '/cuenta', { password });
    alSalir();

    try {
        // Lo suyo que haya guardado este navegador: el entreno de hoy, la comida a medias...
        localStorage.clear();
    } catch {
        // Sin almacenamiento no hay nada que borrar
    }

    sesion.usuario = null;
}
