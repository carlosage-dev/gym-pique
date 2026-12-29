import { reactive } from 'vue';
import { api } from './api';

export const sesion = reactive({
    usuario: null,
});

export async function login(datos) {
    sesion.usuario = await api('POST', '/login', {
        ...datos,
        email: datos.email.toLowerCase(),
    });
}