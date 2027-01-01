import { watch } from 'vue';
import { catalogo, ponerCatalogo } from './catalogo';
import { entreno, paraHoy, ponerEntreno } from './entreno';
import { ponerRutina, rutina } from './rutina';
import { sesion } from './sesion';

/*
 * La copia en el móvil del usuario, su rutina y su entreno: con ella la app se abre sin conexión.
 * Es solo una copia: cuando Laravel contesta, vale lo que diga él.
 */

// Nombre con el que se guarda en el navegador
const CLAVE_COPIA = 'pique-copia';

watch(
    () => {
        const { fecha, terminado, fin, racha, series, anteriores } = entreno;

        return {
            usuario: sesion.usuario,
            rutina: { dias: rutina.dias },
            entreno: { fecha, terminado, fin, racha, series, anteriores },
        };
    },
    (copia) => {
        try {
            if (!copia.usuario) {
                // Ha cerrado sesión o le ha caducado: no se deja nada suyo en el móvil
                localStorage.removeItem(CLAVE_COPIA);
            } else if (rutina.cargada && entreno.fecha) {
                localStorage.setItem(CLAVE_COPIA, JSON.stringify(copia));
            }
        } catch {
            // Sin almacenamiento (modo privado, por ejemplo) no se puede abrir sin conexión
        }
    },
    { deep: true },
);

// Rellena la app con la copia. Devuelve false si no hay
export function recuperarCopia() {
    try {
        const copia = JSON.parse(localStorage.getItem(CLAVE_COPIA));

        if (!copia || !catalogo.ejercicios?.length) {
            return false;
        }

        // El usuario, lo primero: ponerEntreno mira de quién son los cambios guardados en el navegador
        sesion.usuario = copia.usuario;
        ponerCatalogo(null);
        ponerRutina(copia.rutina);
        ponerEntreno(paraHoy(copia.entreno));

        return true;
    } catch {
        return false;
    }
}
