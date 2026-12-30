export async function api(metodo, ruta, datos) {
    const respuesta = await fetch('/api' + ruta, {
        method: metodo,
        headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
        },
        body: JSON.stringify(datos),
    });

    // 401 = Laravel no reconoce la sesión. Avisamos al resto de la app (lo escucha sesion.js)
    if (respuesta.status === 401) {
        window.dispatchEvent(new Event('sesion-caducada'));
    }

    const cuerpo = respuesta.status === 204 ? null : await respuesta.json();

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
