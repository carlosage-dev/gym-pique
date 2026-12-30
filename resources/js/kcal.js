import { reactive, watch } from 'vue';
import { api } from './api';
import { fechaDeHoy } from './fechas';
import { sesion } from './sesion';

// Nombre con el que se guarda en el navegador la comida que está a medias
const CLAVE_COMIDA = 'pique-comida';

// Las claves son las columnas de la tabla alimentos
export const MACROS = [
    { clave: 'proteinas', nombre: 'Proteínas' },
    { clave: 'hidratos', nombre: 'Hidratos' },
    { clave: 'grasas', nombre: 'Grasas' },
];

export const OTROS = [
    { clave: 'fibra', nombre: 'Fibra', unidad: 'g', decimales: 1 },
    { clave: 'azucares', nombre: 'Azúcares', unidad: 'g', decimales: 1 },
    { clave: 'saturadas', nombre: 'Grasas saturadas', unidad: 'g', decimales: 1 },
    { clave: 'sal', nombre: 'Sal', unidad: 'g', decimales: 1 },
    { clave: 'vitamina_c', nombre: 'Vitamina C', unidad: 'mg', decimales: 0 },
    { clave: 'vitamina_d', nombre: 'Vitamina D', unidad: 'µg', decimales: 1 },
    { clave: 'vitamina_b12', nombre: 'Vitamina B12', unidad: 'µg', decimales: 1 },
    { clave: 'calcio', nombre: 'Calcio', unidad: 'mg', decimales: 0 },
    { clave: 'hierro', nombre: 'Hierro', unidad: 'mg', decimales: 1 },
    { clave: 'magnesio', nombre: 'Magnesio', unidad: 'mg', decimales: 0 },
    { clave: 'potasio', nombre: 'Potasio', unidad: 'mg', decimales: 0 },
    { clave: 'zinc', nombre: 'Zinc', unidad: 'mg', decimales: 1 },
];

function comidaVacia() {
    return { nombre: '', alimentos: [] };
}

function estadoInicial() {
    return {
        fecha: null,
        // Las de hoy: [{ id, nombre, alimentos: [{ id, nombre, kcal, ..., gramos }] }]
        comidas: [],
        // La comida nueva que se está rellenando y aún no se ha guardado
        nueva: comidaVacia(),
    };
}

export const kcal = reactive(estadoInicial());

export const alimentos = reactive({ lista: [], cargados: false });

// La comida a medias se guarda en el navegador, para no perderla al recargar la página
watch(
    () => kcal.nueva,
    (nueva) => {
        // Al cerrar sesión se vacía la pantalla, pero no lo guardado: si caduca a mitad, no se pierde
        if (!sesion.usuario) {
            return;
        }

        try {
            localStorage.setItem(CLAVE_COMIDA, JSON.stringify({ usuario: sesion.usuario.id, fecha: kcal.fecha, nueva }));
        } catch {
            // Sin almacenamiento (modo privado, por ejemplo) solo dura hasta recargar
        }
    },
    { deep: true },
);

// Solo vale si es del mismo usuario y del mismo día
function comidaAMedias(fecha) {
    try {
        const datos = JSON.parse(localStorage.getItem(CLAVE_COMIDA));

        return datos?.usuario === sesion.usuario?.id && datos?.fecha === fecha ? datos.nueva : comidaVacia();
    } catch {
        return comidaVacia();
    }
}

export function vaciarKcal() {
    Object.assign(kcal, estadoInicial());
}

// Se pide una sola vez: la lista es fija
export async function cargarAlimentos() {
    if (!alimentos.cargados) {
        alimentos.lista = await api('GET', '/alimentos');
        alimentos.cargados = true;
    }
}

export async function cargarComidas() {
    const hoy = fechaDeHoy();

    if (kcal.fecha === hoy) {
        return;
    }

    const { comidas } = await api('GET', `/comidas?fecha=${hoy}`);

    // Al abrir la app se recupera la que estuviera a medias. Si cambia el día con la app abierta, sigue ahí
    if (kcal.fecha === null) {
        kcal.nueva = comidaAMedias(hoy);
    }

    kcal.fecha = hoy;
    kcal.comidas = comidas;
}

// Con id cambia la comida que ya existe; sin id, crea una
export async function guardarComida(id, { nombre, alimentos }) {
    const datos = { nombre, alimentos: alimentos.map(({ id, gramos }) => ({ id, gramos })) };

    if (id) {
        const cambiada = await api('PUT', `/comidas/${id}`, datos);

        kcal.comidas = kcal.comidas.map((comida) => (comida.id === id ? cambiada : comida));
    } else {
        kcal.comidas.push(await api('POST', '/comidas', { fecha: kcal.fecha, ...datos }));
        kcal.nueva = comidaVacia();
    }
}

export async function borrarComida(id) {
    await api('DELETE', `/comidas/${id}`);

    kcal.comidas = kcal.comidas.filter((comida) => comida.id !== id);
}

// Con esto se distingue de otro que se llame igual: "a la plancha" o "Danone · 960 g"
export function detalle({ preparacion, marca, cantidad }) {
    return preparacion ?? [marca, cantidad].filter(Boolean).join(' · ');
}

// sumar(alimentos, 'kcal'): los valores son por 100 g, así que se multiplica por los gramos y se divide entre 100
export function sumar(alimentos, clave) {
    return alimentos.reduce((total, alimento) => total + (alimento[clave] * alimento.gramos) / 100, 0);
}

// El nombre que le haya puesto o, si no, "Comida 1", "Comida 2"...
export function nombreComida(comida, posicion) {
    return comida.nombre || `Comida ${posicion + 1}`;
}

// 1245.36 -> "1.245" y numero(12.64, 1) -> "12,6"
export function numero(valor, decimales = 0) {
    return valor.toLocaleString('es-ES', { maximumFractionDigits: decimales, useGrouping: 'always' });
}
