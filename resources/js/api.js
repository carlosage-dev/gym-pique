export async function api(metodo, ruta, datos) {
    const respuesta = await fetch('/api' + ruta, {
        method: metodo,
        headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
        },
        body: JSON.stringify(datos),
    });

    const cuerpo = respuesta.status === 204 ? null : await respuesta.json();

    if (!respuesta.ok) {
        const error = new Error(cuerpo.message);
        error.estado = respuesta.status;
        error.errores = cuerpo.errors;
        throw error;
    }

    return cuerpo;
}