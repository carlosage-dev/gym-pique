import { reactive, watch } from 'vue';
import { api } from './api';
import { buscarEjercicio } from './catalogo';
import { diaDeLaSemana, fechaDeHoy } from './fechas';
import { empezar, nuevaCuenta, parar } from './reloj';
import { OBJETIVO_INICIAL, diaDe, estaEnDia } from './rutina';
import { sesion } from './sesion';

// Nombre con el que se guardan los ajustes en el navegador
const CLAVE_AJUSTES = 'pique-ajustes';

function estadoInicial() {
    return {
        // El día del entreno: si pasa de medianoche, sigue siendo el día en que empezó
        fecha: null,
        terminado: false,
        // Entrenos seguidos hasta ayer
        racha: 0,
        series: [],
        // { id del ejercicio: series de la última vez que se hizo }
        anteriores: {},
        // El ejercicio desplegado en la pantalla Entreno (undefined = aún no ha elegido)
        abierto: undefined,
        // Ejercicio que ha querido marcar como hecho sin decir el peso
        faltaPeso: null,
        // Lo que cambia sobre la marcha, solo para este entreno:
        // { id del ejercicio: { series_objetivo: 2, descanso_objetivo: 60, marcadas: [...] } }
        // Con el combo de la ruleta, también superserie (id de la pareja), dropset y sin_peso
        ajustes: {},
        // Ejercicios que ha añadido hoy y que no están en su rutina
        anadidos: [],
        // Ejercicios de su rutina que hoy no va a hacer
        quitados: [],
        // El combo de la ruleta: sus ejercicios, en orden, y cuáles no estaban ya en la lista de hoy
        combo: { ejercicios: [], nuevos: [] },
        // El descanso entre ejercicios, si hoy lo ha cambiado (en segundos)
        descansoEjercicios: null,
        // La cuenta atrás del descanso y qué descanso es
        descanso: { titulo: '', ...nuevaCuenta() },
    };
}

export const entreno = reactive(estadoInicial());

// Los cambios de hoy se guardan en el navegador, para no perderlos al recargar la página
function cambiosDeHoy() {
    const { ajustes, anadidos, quitados, combo, descansoEjercicios } = entreno;

    return { ajustes, anadidos, quitados, combo, descansoEjercicios };
}

watch(
    cambiosDeHoy,
    (cambios) => {
        const datos = { usuario: sesion.usuario?.id, fecha: entreno.fecha, ...cambios };

        try {
            localStorage.setItem(CLAVE_AJUSTES, JSON.stringify(datos));
        } catch {
            // Sin almacenamiento (modo privado, por ejemplo) solo duran hasta recargar
        }
    },
    { deep: true },
);

// Solo valen si son del mismo usuario y del mismo entreno
function cambiosGuardados(fecha) {
    try {
        const { usuario, fecha: guardada, ...cambios } = JSON.parse(localStorage.getItem(CLAVE_AJUSTES));

        return usuario === sesion.usuario?.id && guardada === fecha ? cambios : {};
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

    ponerEntreno(await api('GET', `/entreno?fecha=${hoy}`));
}

// Laravel decide: devuelve el de hoy o, si sigue en curso, el que empezó ayer
export function ponerEntreno(datos) {
    // Si ha cambiado de día, se olvida lo del anterior (ejercicio abierto, ajustes...)
    if (entreno.fecha !== null && datos.fecha !== entreno.fecha) {
        vaciarEntreno();
    }

    if (entreno.fecha === null) {
        Object.assign(entreno, cambiosGuardados(datos.fecha));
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
    pararDescanso();
}

export async function guardarSerie(datos) {
    const serie = await api('POST', '/series', { fecha: entreno.fecha, ...datos });

    entreno.series.push(serie);
    entreno.terminado = false;
}

export async function borrarSerie(id) {
    await api('DELETE', `/series/${id}`);

    const { ejercicio_id } = entreno.series.find((serie) => serie.id === id);
    const marcadas = entreno.ajustes[ejercicio_id]?.marcadas ?? [];

    entreno.series = entreno.series.filter((serie) => serie.id !== id);
    ajustar(ejercicio_id, { marcadas: marcadas.filter((marcada) => marcada !== id) });
}

// Las series que faltan para completar el ejercicio, con el peso y las repeticiones previstos.
// La primera puede venir escrita en los contadores
export function seriesQueFaltan(plan, escrito = null) {
    const hechas = seriesDeHoy(plan.ejercicio_id);
    const faltan = [];

    for (let numero = hechas.length; numero < plan.series_objetivo; numero++) {
        const previa = faltan.at(-1) ?? hechas.at(-1);
        const { peso_kg, repeticiones } = (faltan.length === 0 && escrito) || propuesta(plan, numero, previa);

        faltan.push({ peso_kg, repeticiones });
    }

    return faltan;
}

export async function marcarHecho(plan, series) {
    const guardadas = await api('POST', '/series/varias', {
        fecha: entreno.fecha,
        ejercicio_id: plan.ejercicio_id,
        series,
    });

    entreno.series.push(...guardadas);
    entreno.terminado = false;
    // Se apunta cuáles ha puesto el círculo, para poder deshacerlo sin tocar las demás
    ajustar(plan.ejercicio_id, {
        marcadas: [...(plan.marcadas ?? []), ...guardadas.map((serie) => serie.id)],
    });
}

export async function desmarcarHecho(plan) {
    await api('DELETE', '/series/varias', { ids: plan.marcadas });

    entreno.series = entreno.series.filter((serie) => !plan.marcadas.includes(serie.id));
    entreno.terminado = false;
    ajustar(plan.ejercicio_id, { marcadas: [] });
}

export function empezarDescanso(titulo, segundos) {
    // Se puede poner a cero, para quien no quiere cuenta atrás
    if (segundos <= 0) {
        pararDescanso();

        return;
    }

    entreno.descanso.titulo = titulo;
    empezar(entreno.descanso, segundos);
}

export function pararDescanso() {
    parar(entreno.descanso);
}

// El de la rutina, si hoy no lo ha cambiado
export function descansoEntreEjercicios() {
    return entreno.descansoEjercicios ?? diaDe(diaDeHoy()).descanso_ejercicios;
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

// En cuanto apunta algo hoy, el entreno de hoy también cuenta
export function rachaActual() {
    return entreno.racha + (entreno.series.length ? 1 : 0);
}

export function diaDeHoy() {
    return diaDeLaSemana(entreno.fecha ?? fechaDeHoy());
}

// Lo que toca hoy según la rutina, menos lo que haya quitado, más lo que haya añadido o hecho por libre
export function planDeHoy() {
    const plan = diaDe(diaDeHoy()).ejercicios.filter((uno) => !entreno.quitados.includes(uno.ejercicio_id));
    const otros = [...entreno.series.map((serie) => serie.ejercicio_id), ...entreno.anadidos];

    for (const id of otros) {
        if (buscarEjercicio(id) && !plan.some((uno) => uno.ejercicio_id === id)) {
            plan.push({ ejercicio_id: id, ...OBJETIVO_INICIAL });
        }
    }

    // El combo de la ruleta va delante, en su orden
    const { ejercicios } = entreno.combo;
    const delCombo = ejercicios.map((id) => plan.find((uno) => uno.ejercicio_id === id)).filter(Boolean);
    const resto = plan.filter((uno) => !ejercicios.includes(uno.ejercicio_id));

    // Encima del plan van los ajustes de hoy
    return [...delCombo, ...resto].map((uno) => ({ ...uno, ...entreno.ajustes[uno.ejercicio_id] }));
}

export function estaEnHoy(ejercicioId) {
    return planDeHoy().some((plan) => plan.ejercicio_id === ejercicioId);
}

// Se puede quitar lo añadido hoy mientras no tenga series apuntadas
export function sePuedeQuitar(ejercicioId) {
    return entreno.anadidos.includes(ejercicioId) && seriesDeHoy(ejercicioId).length === 0;
}

export function anadirAHoy(ejercicioId) {
    // Si es de la rutina y lo había quitado, basta con recuperarlo
    entreno.quitados = entreno.quitados.filter((id) => id !== ejercicioId);

    if (!estaEnHoy(ejercicioId)) {
        entreno.anadidos.push(ejercicioId);
    }
}

// Solo cambia la lista de hoy: la rutina no se toca
export function quitarDeHoy(ejercicioId) {
    const hechas = seriesDeHoy(ejercicioId).length;

    // Con series apuntadas no desaparece: se da por acabado con las que lleva
    if (hechas) {
        ajustar(ejercicioId, { series_objetivo: hechas });
        pararDescanso();

        return;
    }

    entreno.anadidos = entreno.anadidos.filter((id) => id !== ejercicioId);

    if (estaEnDia(diaDeHoy(), ejercicioId)) {
        entreno.quitados.push(ejercicioId);
    }

    if (entreno.abierto === ejercicioId) {
        entreno.abierto = undefined;
    }
}

export function estaHecho(plan) {
    return seriesDeHoy(plan.ejercicio_id).length >= plan.series_objetivo;
}

// El que tiene abierto o, si no, el primero sin terminar
export function ejercicioActual() {
    const pendientes = planDeHoy().filter((plan) => !estaHecho(plan));

    return pendientes.find((plan) => plan.ejercicio_id === entreno.abierto) ?? pendientes[0];
}

// "Press banca 3/4": la serie que toca y cuántas son
export function textoSerie(plan) {
    const numero = seriesDeHoy(plan.ejercicio_id).length + 1;

    return `${buscarEjercicio(plan.ejercicio_id).nombre} ${numero}/${plan.series_objetivo}`;
}

// El otro ejercicio de la superserie, si sigue en la lista de hoy
export function parejaDe(plan) {
    return plan.superserie ? planDeHoy().find((uno) => uno.ejercicio_id === plan.superserie) : undefined;
}

// En un dropset, la última serie es la que va con menos peso
export function tocaDropset(plan, numero = seriesDeHoy(plan.ejercicio_id).length) {
    return Boolean(plan.dropset) && numero > 0 && numero === plan.series_objetivo - 1;
}

// Lo ha dado por acabado y no ha añadido nada después
export function estaTerminado() {
    return entreno.terminado && !entreno.anadidos.some(sePuedeQuitar);
}

// Lo previsto para una serie: lo planificado en la rutina o, si no hay peso, lo de la última vez.
// Un peso '' significa que no se sabe
function previsto(plan, numero) {
    const { ejercicio_id, peso_objetivo, repeticiones_objetivo, sin_peso } = plan;
    const desconocido = {
        peso_kg: buscarEjercicio(ejercicio_id).material === 'sin_maquina' ? 0 : '',
        repeticiones: repeticiones_objetivo,
    };

    // Combo de la ruleta sin "Mis pesos": lo decide él
    if (sin_peso) {
        return desconocido;
    }

    if (peso_objetivo !== null) {
        return { peso_kg: peso_objetivo, repeticiones: repeticiones_objetivo };
    }

    return seriesAnteriores(ejercicio_id)[numero] ?? desconocido;
}

// Un 20 % menos, redondeado a un peso que haya en el gimnasio: 70 -> 55
function pesoDropset(peso) {
    const paso = peso < 10 ? 1 : 2.5;
    const bajado = Math.round((peso * 0.8) / paso) * paso;

    return Math.max(paso, Math.min(bajado, peso - paso));
}

// Con qué se rellena una serie, sabiendo cuál ha sido la anterior de hoy
export function propuesta(plan, numero, previa) {
    if (previa?.peso_kg > 0 && tocaDropset(plan, numero)) {
        return { peso_kg: pesoDropset(previa.peso_kg), repeticiones: plan.repeticiones_objetivo };
    }

    const siguiente = previsto(plan, numero);

    // Si en la anterior cambió el peso previsto, se sigue con el nuevo
    if (previa && (siguiente.peso_kg === '' || previa.peso_kg !== previsto(plan, numero - 1).peso_kg)) {
        return previa;
    }

    return siguiente;
}

// El planificado o, si no hay, el máximo de la última vez. 0 = sin peso
export function pesoDe(plan) {
    const series = plan.sin_peso ? seriesDeHoy(plan.ejercicio_id) : ultimasSeries(plan.ejercicio_id);

    return (plan.sin_peso ? null : plan.peso_objetivo) ?? Math.max(0, ...series.map((serie) => serie.peso_kg));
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

    if (plan.sin_peso || series.length < plan.series_objetivo || !sobrado) {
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
