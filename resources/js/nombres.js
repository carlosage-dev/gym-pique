// "Carlos García" -> "CG": primera letra de las dos primeras palabras
export function inicialesDe(nombre) {
    return nombre
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((palabra) => palabra.charAt(0))
        .join('')
        .toUpperCase();
}

// "Carlos García" -> "Carlos"
export function nombreCorto(nombre) {
    return nombre.trim().split(/\s+/)[0];
}
