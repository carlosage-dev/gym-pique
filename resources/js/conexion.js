import { reactive } from 'vue';

// Render apaga el servidor gratis a los 15 minutos sin uso. Si ha contestado hace menos, no puede estar dormido
const DORMIRSE = 14 * 60000;

// Tarda un minuto en volver. Si pasan dos, es otra cosa
const DESPERTAR = 2 * 60000;

/*
 * Cómo va la conexión con el servidor. La pone al día api.js con cada petición, porque navigator.onLine
 * solo dice si hay red: con una WiFi que no llega a internet también da true.
 *
 *   hay: si se puede hablar con él
 *   motivo: por qué no. 'red' (sin internet), 'dormido' (se está despertando) o 'caido' (no contesta)
 *   tarda: hay una petición esperando mucho y puede que sea porque estaba dormido
 */
export const conexion = reactive({ hay: navigator.onLine, motivo: 'red', tarda: false });

window.addEventListener('offline', () => falla('red'));

// Cuándo contestó por última vez, y desde cuándo no lo hace
let ultima = 0;
let desde = null;

function puedeEstarDormido() {
    return Date.now() - ultima > DORMIRSE && Date.now() - (desde ?? Date.now()) < DESPERTAR;
}

export function tarda() {
    conexion.tarda = puedeEstarDormido();
}

export function falla(motivo) {
    if (motivo === 'servidor') {
        desde ??= Date.now();
        motivo = puedeEstarDormido() ? 'dormido' : 'caido';
    }

    Object.assign(conexion, { hay: false, motivo, tarda: false });
}

export function contesta() {
    ultima = Date.now();
    desde = null;
    Object.assign(conexion, { hay: true, tarda: false });
}
