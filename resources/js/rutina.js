import { reactive } from 'vue';
import { buscarEjercicio, grupoPrincipal } from './catalogo';
import { aplicarPendientes, cambiar, registrar, traer } from './cola';
import { diaDeLaSemana, fechaDeHoy } from './fechas';

// Con lo que empieza un ejercicio al añadirlo (el descanso, en segundos)
export const OBJETIVO_INICIAL = {
    series_objetivo: 3,
    repeticiones_objetivo: 10,
    peso_objetivo: null,
    descanso_objetivo: 90,
};

const MAX_EJERCICIOS = 20;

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

// Los cambios de la rutina. Cada uno lleva el día entero, así que si se cambia el lunes
// tres veces sin conexión solo hace falta mandar la última
const CAMBIOS = {
    dia: {
        metodo: 'PUT',
        ruta: ({ dia }) => `/rutina/dias/${dia}`,
        aplicar({ dia, nombre, descanso_ejercicios, ejercicios }) {
            const otros = rutina.dias.filter(({ dia_semana }) => dia_semana !== dia);
            const este = { dia_semana: dia, nombre, descanso_ejercicios, ejercicios };

            rutina.dias = (ejercicios.length ? [...otros, este] : otros).sort((a, b) => a.dia_semana - b.dia_semana);
        },
        sustituye: (anterior, nuevo) => anterior.dia === nuevo.dia,
        // Si en otro móvil había un cambio más reciente, gana ese y es el que devuelve Laravel
        alLlegar: ponerRutina,
    },
};

registrar(CAMBIOS);

export async function cargarRutina() {
    if (rutina.cargada) {
        return;
    }

    ponerRutina(await traer('/rutina'));
}

export function ponerRutina({ dias }) {
    rutina.dias = dias;
    rutina.cargada = true;

    // Lo que Laravel aún no sabe
    aplicarPendientes(CAMBIOS);
}

// Los días de descanso no están en la base de datos: se devuelve uno vacío
export function diaDe(numero) {
    return rutina.dias.find((dia) => dia.dia_semana === numero) ?? { dia_semana: numero, ...DIA_VACIO };
}

// Laravel lo comprueba igual, pero sin conexión tardaría en decirlo
function comprobar(ejercicios) {
    const entre = (valor, min, max) => typeof valor === 'number' && valor >= min && valor <= max;
    let mensaje = '';

    if (ejercicios.length > MAX_EJERCICIOS) {
        mensaje = `Como máximo puede haber ${MAX_EJERCICIOS} ejercicios en un día.`;
    }

    for (const { series_objetivo, repeticiones_objetivo, peso_objetivo } of ejercicios) {
        if (!Number.isInteger(series_objetivo) || !entre(series_objetivo, 1, 10)) {
            mensaje = 'Las series van de 1 a 10, sin decimales.';
        } else if (!Number.isInteger(repeticiones_objetivo) || !entre(repeticiones_objetivo, 1, 300)) {
            mensaje = 'Las repeticiones van de 1 a 300, sin decimales.';
        } else if (peso_objetivo !== null && !entre(peso_objetivo, 0, 999)) {
            mensaje = 'El peso va de 0 a 999 kg.';
        }
    }

    if (mensaje) {
        throw Object.assign(new Error(mensaje), { errores: { ejercicios: [mensaje] } });
    }
}

export function guardarDia(numero, { nombre, descanso_ejercicios, ejercicios }) {
    const limpios = ejercicios.map((plan) => ({
        ...plan,
        // Al borrar el peso, el campo se queda en '': sin planificar es null. Como mucho, dos decimales
        peso_objetivo: ['', null].includes(plan.peso_objetivo) ? null : Math.round(plan.peso_objetivo * 100) / 100,
    }));

    comprobar(limpios);
    cambiar('dia', { dia: numero, nombre: nombre || null, descanso_ejercicios, ejercicios: limpios });
}

export function estaEnDia(numero, ejercicioId) {
    return diaDe(numero).ejercicios.some((plan) => plan.ejercicio_id === ejercicioId);
}

// Si el ejercicio está en ese día, lo quita; si no, lo añade al final
export function alternarEjercicio(numero, ejercicioId) {
    const dia = diaDe(numero);

    guardarDia(numero, {
        ...dia,
        ejercicios: estaEnDia(numero, ejercicioId)
            ? dia.ejercicios.filter((plan) => plan.ejercicio_id !== ejercicioId)
            : [...dia.ejercicios, { ejercicio_id: ejercicioId, ...OBJETIVO_INICIAL }],
    });
}

// Planifica un peso nuevo para un ejercicio de ese día
export function planificarPeso(numero, ejercicioId, peso) {
    const dia = diaDe(numero);

    guardarDia(numero, {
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
