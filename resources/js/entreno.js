import { reactive, watch } from 'vue';
import { api } from './api';
import { buscarEjercicio } from './catalogo';
import { diaDeLaSemana, fechaDeHoy } from './fechas';
import { OBJETIVO_INICIAL, diaDe } from './rutina';
import { sesion } from './sesion';

// Nombre con el que se guardan los ajustes en el navegador
const CLAVE_AJUSTES = 'pique-ajustes';

function estadoInicial() {
    return {
        // El día del entreno: si pasa de medianoche, sigue siendo el día en que empezó
        fecha: null,
        terminado: false,
        series: [],
        // { id del ejercicio: series de la última vez que se hizo }
        anteriores: {},
        // El ejercicio desplegado en la pantalla Entreno (undefined = aún no ha elegido)
        abierto: undefined,
        // Lo que cambia sobre la marcha, solo para este entreno:
        // { id del ejercicio: { series_objetivo: 2, descanso_objetivo: 60 } }
        ajustes: {},
        // La cuenta atrás: qué descanso es, cuándo acaba y cuánto dura, en milisegundos
        descanso: { titulo: '', fin: null, duracion: 0 },
    };
}

export const entreno = reactive(estadoInicial());

// Los ajustes se guardan en el navegador, para no perderlos al recargar la página
watch(
    () => entreno.ajustes,
    (ajustes) => {
        const datos = { usuario: sesion.usuario?.id, fecha: entreno.fecha, ajustes };

        try {
            localStorage.setItem(CLAVE_AJUSTES, JSON.stringify(datos));
        } catch {
            // Sin almacenamiento (modo privado, por ejemplo) solo duran hasta recargar
        }
    },
    { deep: true },
);

// Solo valen si son del mismo usuario y del mismo entreno
function ajustesGuardados(fecha) {
    try {
        const datos = JSON.parse(localStorage.getItem(CLAVE_AJUSTES));

        return datos?.usuario === sesion.usuario?.id && datos?.fecha === fecha ? datos.ajustes : {};
    } catch {
        return {};
    }
}

export function vaciarEntreno() {
    Object.assign(entreno, estadoInicial());
}

export async function cargarEntreno() {
    const hoy = fechaDeHoy();

    if (entreno.fecha === hoy) {
        return;
    }

    // Laravel decide: devuelve el de hoy o, si sigue en curso, el que empezó ayer
    const datos = await api('GET', `/entreno?fecha=${hoy}`);

    // Si ha cambiado de día, se olvida lo del anterior (ejercicio abierto, ajustes...)
    if (entreno.fecha !== null && datos.fecha !== entreno.fecha) {
        vaciarEntreno();
    }

    if (entreno.fecha === null) {
        entreno.ajustes = ajustesGuardados(datos.fecha);
    }

    Object.assign(entreno, datos);
}

// ajustar(7, { series_objetivo: 2 }): cambia el ejercicio 7 en este entreno, no en la rutina
export function ajustar(ejercicioId, cambios) {
    entreno.ajustes[ejercicioId] = { ...entreno.ajustes[ejercicioId], ...cambios };
}

export async function terminarEntreno() {
    await api('POST', '/entreno/terminar', { fecha: entreno.fecha });

    entreno.terminado = true;
    entreno.descanso.fin = null;
}

export async function guardarSerie(datos) {
    const serie = await api('POST', '/series', { fecha: entreno.fecha, ...datos });

    entreno.series.push(serie);
    entreno.terminado = false;
}

export async function borrarSerie(id) {
    await api('DELETE', `/series/${id}`);

    entreno.series = entreno.series.filter((serie) => serie.id !== id);
}

export function empezarDescanso(titulo, segundos) {
    entreno.descanso = { titulo, fin: Date.now() + segundos * 1000, duracion: segundos * 1000 };
}

export function seriesDeHoy(ejercicioId) {
    return entreno.series.filter((serie) => serie.ejercicio_id === ejercicioId);
}

export function seriesAnteriores(ejercicioId) {
    return entreno.anteriores[ejercicioId] ?? [];
}

// Las de hoy y, si aún no lo ha hecho, las de la última vez
export function ultimasSeries(ejercicioId) {
    const hoy = seriesDeHoy(ejercicioId);

    return hoy.length ? hoy : seriesAnteriores(ejercicioId);
}

export function diaDeHoy() {
    return diaDeLaSemana(entreno.fecha ?? fechaDeHoy());
}

// Lo que toca hoy según la rutina, más lo que se haya hecho por libre
export function planDeHoy(extra = null) {
    const plan = [...diaDe(diaDeHoy()).ejercicios];
    const otros = [...entreno.series.map((serie) => serie.ejercicio_id), extra];

    for (const id of otros) {
        if (buscarEjercicio(id) && !plan.some((uno) => uno.ejercicio_id === id)) {
            plan.push({ ejercicio_id: id, ...OBJETIVO_INICIAL });
        }
    }

    // Encima del plan van los ajustes de hoy
    return plan.map((uno) => ({ ...uno, ...entreno.ajustes[uno.ejercicio_id] }));
}

export function estaHecho(plan) {
    return seriesDeHoy(plan.ejercicio_id).length >= plan.series_objetivo;
}

// El planificado o, si no hay, el máximo de la última vez. 0 = sin peso
export function pesoDe(plan) {
    return plan.peso_objetivo ?? Math.max(0, ...ultimasSeries(plan.ejercicio_id).map((serie) => serie.peso_kg));
}

// Cuánto conviene subir, según el material y el peso
function salto(material, peso) {
    switch (material) {
        case 'mancuernas':
            // De 1 en 1 las pequeñas; las demás, de 2 en 2 o de 2,5 en 2,5 según las del gimnasio
            if (peso < 10) {
                return 1;
            }

            return peso % 2 === 0 ? 2 : 2.5;
        case 'discos':
            return peso < 100 ? 5 : 10;
        default:
            // Barra, poleas, máquinas guiadas y lastre
            return peso < 40 ? 2.5 : 5;
    }
}

// Si en todas las series se llegó a 12 repeticiones, propone un peso mayor. Si no, null
export function pesoRecomendado(plan) {
    const series = ultimasSeries(plan.ejercicio_id);
    const minimo = Math.max(12, plan.repeticiones_objetivo);
    const sobrado = series.every((serie) => serie.peso_kg > 0 && serie.repeticiones >= minimo);

    if (series.length < plan.series_objetivo || !sobrado) {
        return null;
    }

    const peso = Math.max(...series.map((serie) => serie.peso_kg));
    const nuevo = peso + salto(buscarEjercicio(plan.ejercicio_id).material, peso);

    // Si ya tiene planificado ese peso o más, no hay nada que recomendar
    return nuevo > (plan.peso_objetivo ?? 0) ? nuevo : null;
}

// 67.5 -> "67,5 kg" y 3230 -> "3.230 kg"
export function kilos(peso) {
    return `${peso.toLocaleString('es-ES', { useGrouping: 'always' })} kg`;
}

// "4×8 · 70 kg", o serie a serie si el peso cambia: "60×10 · 70×8"
export function resumenSeries(series) {
    const pesos = new Set(series.map((serie) => serie.peso_kg));
    const repeticiones = new Set(series.map((serie) => serie.repeticiones));

    if (pesos.size > 1) {
        return series.map((serie) => `${serie.peso_kg.toLocaleString('es-ES')}×${serie.repeticiones}`).join(' · ');
    }

    const texto =
        repeticiones.size === 1
            ? `${series.length}×${series[0].repeticiones}`
            : series.map((serie) => serie.repeticiones).join(', ');

    return series[0].peso_kg > 0 ? `${texto} · ${kilos(series[0].peso_kg)}` : `${texto} repes`;
}
