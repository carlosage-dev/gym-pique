import { reactive } from 'vue';

// La hora, para las cuentas atrás. La pone al día crono.js mientras hay alguna en marcha
export const reloj = reactive({ ahora: Date.now() });

/*
 * Una cuenta atrás. No resta segundos: guarda la hora a la que acaba, y así va bien
 * aunque el móvil se bloquee y pause la página. Todo en milisegundos.
 *
 *   fin: a qué hora acaba (null = no está corriendo)
 *   pausa: lo que quedaba al pausarla (null = no está en pausa)
 *   duracion: cuánto dura entera
 */
export function nuevaCuenta() {
    return { fin: null, pausa: null, duracion: 0 };
}

export function empezar(cuenta, segundos) {
    reloj.ahora = Date.now();
    Object.assign(cuenta, { fin: reloj.ahora + segundos * 1000, pausa: null, duracion: segundos * 1000 });
}

export function parar(cuenta) {
    Object.assign(cuenta, { fin: null, pausa: null });
}

// Parada del todo: ni corriendo ni en pausa
export function estaParada(cuenta) {
    return cuenta.fin === null && cuenta.pausa === null;
}

export function quedaDe(cuenta) {
    const queda = cuenta.pausa ?? (cuenta.fin === null ? 0 : cuenta.fin - reloj.ahora);

    return Math.min(cuenta.duracion, Math.max(0, queda));
}

export function pausar(cuenta) {
    reloj.ahora = Date.now();
    Object.assign(cuenta, { pausa: quedaDe(cuenta), fin: null });
}

export function seguir(cuenta) {
    reloj.ahora = Date.now();
    Object.assign(cuenta, { fin: reloj.ahora + cuenta.pausa, pausa: null });
}

// alargar(cuenta, -15): suma o quita segundos. Si no queda nada, se para
export function alargar(cuenta, segundos) {
    const queda = quedaDe(cuenta) + segundos * 1000;

    if (queda <= 0) {
        parar(cuenta);

        return;
    }

    // Al alargarla, la barra vuelve a estar llena
    cuenta.duracion = Math.max(cuenta.duracion, queda);

    if (cuenta.pausa !== null) {
        cuenta.pausa = queda;
    } else {
        cuenta.fin += segundos * 1000;
    }
}
