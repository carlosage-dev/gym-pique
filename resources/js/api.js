import { conexion, contesta, falla, tarda } from './conexion';

// Con poca cobertura, el navegador podría esperar varios minutos. Es largo a propósito:
// el servidor gratis se duerme, y despertarlo cuesta casi un minuto
const ESPERA = 60000;

// A partir de aquí se avisa de que el servidor puede estar despertándose
const MUCHO = 5000;

export async function api(metodo, ruta, datos, espera = ESPERA) {
    const esperando = setTimeout(tarda, MUCHO);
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
        // No ha contestado Laravel, que siempre lo hace con JSON. Si ha contestado otra cosa, es la página
        // de espera de Render. Si se ha acabado el tiempo, tampoco es cosa de la red
        falla(respuesta || error.name === 'TimeoutError' ? 'servidor' : 'red');
        error.sinConexion = true;
        throw error;
    } finally {
        clearTimeout(esperando);
    }

    contesta();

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

    if (error.sinConexion && conexion.motivo === 'dormido') {
        return 'El servidor se está despertando. Espera un minuto e inténtalo otra vez.';
    }

    // 429 = ha pasado el límite de peticiones por minuto
    return error.estado === 429 ? 'Demasiados intentos. Espera un minuto y prueba otra vez.' : general;
}
