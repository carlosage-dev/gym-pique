import { ref, watch } from 'vue';
import { api } from './api';

/*
 * Pide unos datos a Laravel y los vuelve a pedir cada vez que cambia la ruta.
 * "ruta" es una función; si devuelve null, no se pide nada.
 *
 *   const { datos, cargando, fallo } = usarDatos(() => `/ejercicios/${id.value}/progreso`);
 *
 * Mientras llegan los nuevos se dejan los anteriores, para que la pantalla no dé un salto.
 */
export function usarDatos(ruta) {
    const datos = ref(null);
    const cargando = ref(false);
    const fallo = ref(false);

    watch(
        ruta,
        async (pedida) => {
            fallo.value = false;
            cargando.value = Boolean(pedida);

            if (!pedida) {
                datos.value = null;

                return;
            }

            try {
                const respuesta = await api('GET', pedida);

                // Si mientras tanto ha cambiado la ruta, esta respuesta ya no vale
                if (pedida === ruta()) {
                    datos.value = respuesta;
                    cargando.value = false;
                }
            } catch {
                if (pedida === ruta()) {
                    fallo.value = true;
                    cargando.value = false;
                }
            }
        },
        { immediate: true },
    );

    return { datos, cargando, fallo };
}
