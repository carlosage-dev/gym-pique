import { conexion } from './conexion';

// Con poca cobertura, el navegador podría esperar varios minutos. Es largo a propósito:
// el servidor gratis se duerme, y despertarlo cuesta casi un minuto
const ESPERA = 60000;

export async function api(metodo, ruta, datos, espera = ESPERA) {
    let respuesta;
    let cuerpo;

    try {
        respuesta = await fetch('/api' + ruta, {
            method: metodo,
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
            },
            body: JSON.stringify(datos),
            // Corta la petición si tarda demasiado. Los móviles antiguos no lo tienen
            signal: AbortSignal.timeout?.(espera),
        });

        cuerpo = respuesta.status === 204 ? null : await respuesta.json();
    } catch (error) {
        // No ha llegado, o no ha contestado Laravel (que siempre contesta con JSON)
        conexion.hay = false;
        error.sinConexion = true;
        throw error;
    }

    conexion.hay = true;

    // 401 = Laravel no reconoce la sesión. Avisamos al resto de la app (lo escucha sesion.js)
    if (respuesta.status === 401) {
        window.dispatchEvent(new Event('sesion-caducada'));
    }

    if (!respuesta.ok) {
        const error = new Error(cuerpo.message);
        error.estado = respuesta.status;
        error.errores = cuerpo.errors;
        throw error;
    }

    return cuerpo;
}

// El primer mensaje de Laravel o, si no ha llegado a contestar, uno general
export function mensajeDe(error, general = 'No se ha podido guardar. Revisa la conexión e inténtalo otra vez.') {
    const [primero] = Object.values(error.errores ?? {});

    if (primero) {
        return primero[0];
    }

    // 429 = ha pasado el límite de peticiones por minuto
    return error.estado === 429 ? 'Demasiados intentos. Espera un minuto y prueba otra vez.' : general;
}
