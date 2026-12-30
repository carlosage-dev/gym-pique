// "Tríceps" -> "triceps": así se encuentra aunque escribas sin tildes
export function normalizar(texto) {
    return texto
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();
}

function palabras(texto) {
    // Corta por todo lo que no sea letra o número. filter(Boolean) quita los trozos vacíos
    return normalizar(texto)
        .split(/[^a-z0-9]+/)
        .filter(Boolean);
}

// coincide('Pechuga de pollo cruda', 'pollo pechu') -> true: cada palabra buscada
// tiene que ser el principio de alguna del texto. Así "pollo" no encuentra "repollo"
export function coincide(texto, busqueda) {
    const buscadas = palabras(busqueda);
    const tiene = palabras(texto);

    return buscadas.length > 0 && buscadas.every((buscada) => tiene.some((palabra) => palabra.startsWith(buscada)));
}
