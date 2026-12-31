import { reactive } from 'vue';
import { api } from './api';
import { buscarEjercicio, grupoPrincipal } from './catalogo';
import { diaDeLaSemana, fechaDeHoy } from './fechas';

// Con lo que empieza un ejercicio al añadirlo (el descanso, en segundos)
export const OBJETIVO_INICIAL = {
    series_objetivo: 3,
    repeticiones_objetivo: 10,
    peso_objetivo: null,
    descanso_objetivo: 90,
};

const DIA_VACIO = { nombre: null, descanso_ejercicios: 120, ejercicios: [] };

// Grupos que se resumen con otro nombre en el título del día. Los de la pierna salen cada uno con el suyo
const ZONAS = {
    'Espalda alta': 'Espalda',
    'Espalda baja': 'Espalda',
    Hombros: 'Hombro',
};

function estadoInicial() {
    return {
        dias: [],
        cargada: false,
        // El día que se está viendo en la pantalla Rutina
        diaElegido: diaDeLaSemana(fechaDeHoy()),
    };
}

export const rutina = reactive(estadoInicial());

export function vaciarRutina() {
    Object.assign(rutina, estadoInicial());
}

export async function cargarRutina() {
    if (rutina.cargada) {
        return;
    }

    ponerRutina(await api('GET', '/rutina'));
}

export function ponerRutina({ dias }) {
    rutina.dias = dias;
    rutina.cargada = true;
}

// Los días de descanso no están en la base de datos: se devuelve uno vacío
export function diaDe(numero) {
    return rutina.dias.find((dia) => dia.dia_semana === numero) ?? { dia_semana: numero, ...DIA_VACIO };
}

export async function guardarDia(numero, { nombre, descanso_ejercicios, ejercicios }) {
    const { dias } = await api('PUT', `/rutina/dias/${numero}`, { nombre, descanso_ejercicios, ejercicios });

    rutina.dias = dias;
}

export function estaEnDia(numero, ejercicioId) {
    return diaDe(numero).ejercicios.some((plan) => plan.ejercicio_id === ejercicioId);
}

// Si el ejercicio está en ese día, lo quita; si no, lo añade al final
export async function alternarEjercicio(numero, ejercicioId) {
    const dia = diaDe(numero);

    await guardarDia(numero, {
        ...dia,
        ejercicios: estaEnDia(numero, ejercicioId)
            ? dia.ejercicios.filter((plan) => plan.ejercicio_id !== ejercicioId)
            : [...dia.ejercicios, { ejercicio_id: ejercicioId, ...OBJETIVO_INICIAL }],
    });
}

// Planifica un peso nuevo para un ejercicio de ese día
export async function planificarPeso(numero, ejercicioId, peso) {
    const dia = diaDe(numero);

    await guardarDia(numero, {
        ...dia,
        ejercicios: dia.ejercicios.map((plan) =>
            plan.ejercicio_id === ejercicioId ? { ...plan, peso_objetivo: peso } : plan,
        ),
    });
}

// Las dos zonas con más ejercicios ese día: ['Pecho', 'Bíceps']
function zonasDe(numero) {
    const cuenta = {};

    for (const plan of diaDe(numero).ejercicios) {
        const grupo = grupoPrincipal(buscarEjercicio(plan.ejercicio_id)).nombre;
        const zona = ZONAS[grupo] ?? grupo;

        cuenta[zona] = (cuenta[zona] ?? 0) + 1;
    }

    return Object.keys(cuenta)
        .sort((a, b) => cuenta[b] - cuenta[a])
        .slice(0, 2);
}

export function tituloAutomatico(numero) {
    return zonasDe(numero).join(' · ') || 'Descanso';
}

export function tituloDia(numero) {
    return diaDe(numero).nombre || tituloAutomatico(numero);
}

// "PEC·BÍC", para la tira de la semana
export function etiquetaDia(numero) {
    return (
        zonasDe(numero)
            .map((zona) => zona.slice(0, 3).toUpperCase())
            // \u200b es un espacio invisible: por ahí se puede partir la línea
            .join('·\u200b') || 'DESC'
    );
}

// Cuenta unos 40 segundos por serie, más los descansos, y redondea de 5 en 5
export function minutosDia(numero) {
    const { ejercicios, descanso_ejercicios } = diaDe(numero);

    const segundos = ejercicios.reduce(
        (total, plan) => total + plan.series_objetivo * 40 + (plan.series_objetivo - 1) * plan.descanso_objetivo,
        (ejercicios.length - 1) * descanso_ejercicios,
    );

    return Math.max(5, Math.round(segundos / 60 / 5) * 5);
}
