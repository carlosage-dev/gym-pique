import { defineAsyncComponent, reactive } from 'vue';
import { api } from './api';
import { fechaDeHoy } from './fechas';
import { sesion } from './sesion';

// Un import por cada dibujo, pero sin descargarlos: cada uno se baja la primera vez que hace falta
const dibujos = import.meta.glob('./tarjetas/*.vue');

function tarjeta(nombre, tema, archivo, texto = 'lado') {
    return { nombre, tema, texto, dibujo: defineAsyncComponent(dibujos[`./tarjetas/${archivo}.vue`]) };
}

// Las claves son las de app/Services/Tarjetas.php, que es quien sabe cuáles son gratis.
// "texto" es la colocación del nombre y la marca: hay un estilo para cada una en TarjetaUsuario
export const TARJETAS = {
    lata: tarjeta('Lata', 'Bebidas energéticas', 'Lata'),
    burbujas: tarjeta('Burbujas', 'Bebidas energéticas', 'Burbujas', 'fila'),
    salpicon: tarjeta('Salpicón', 'Bebidas energéticas', 'Salpicon'),
    barra_doblada: tarjeta('Barra doblada', 'Hierro pesado', 'BarraDoblada', 'barra'),
    discos: tarjeta('Discos', 'Hierro pesado', 'Discos'),
    suelo_roto: tarjeta('Suelo roto', 'Hierro pesado', 'SueloRoto'),
    atardecer: tarjeta('Atardecer', 'Edad de oro', 'Atardecer'),
    mesa_mezclas: tarjeta('Mesa de mezclas', 'Edad de oro', 'MesaMezclas', 'arriba'),
    rotulo: tarjeta('Rótulo', 'Edad de oro', 'Rotulo', 'cartel'),
    molecula: tarjeta('Molécula', 'Creatina', 'Molecula'),
    polvo: tarjeta('Polvo', 'Creatina', 'Polvo'),
    shaker: tarjeta('Shaker', 'Creatina', 'Shaker'),
    meteoro: tarjeta('Meteoro', 'Superhéroes', 'Meteoro'),
    volcan: tarjeta('Volcán', 'Superhéroes', 'Volcan'),
    cueva: tarjeta('Cueva de cristal', 'Superhéroes', 'Cueva'),
    runas: tarjeta('Runas', 'Superhéroes', 'Runas'),
    ventiladores: tarjeta('Ventiladores', 'PC gaming', 'Ventiladores'),
    casino: tarjeta('Casino', 'PC gaming', 'Casino'),
    mira: tarjeta('Mira', 'PC gaming', 'Mira', 'mira'),
    aura: tarjeta('Aura', 'Anime', 'Aura', 'fila'),
    tajo: tarjeta('Tajo', 'Anime', 'Tajo'),
    ninja: tarjeta('Ninja', 'Anime', 'Ninja'),
    militar: { ...tarjeta('Militar', 'Constancia', 'Militar', 'militar'), especial: true },
    rey: { ...tarjeta('Rey', 'Constancia', 'Rey', 'rey'), especial: true },
    dios: { ...tarjeta('Dios', 'Constancia', 'Dios', 'dios'), especial: true },
    divina: { ...tarjeta('Lata divina', 'Minijuego', 'Divina', 'divina'), especial: true },
};

// El que se consigue en el minijuego, cazando la lata divina
export const LATA_DIVINA = 'lata_divina';

// Los de constancia
export const LOGROS = {
    '2_semanas': '2 semanas',
    '4_semanas': '4 semanas',
    '3_meses': '3 meses',
    '6_meses': '6 meses',
    '1_ano': '1 año',
};

function estadoInicial() {
    return {
        // Días que lleva sin saltarse la rutina
        dias: 0,
        // Desde cuándo vuelve a tener la semana de descanso. null = la tiene ya
        descanso: null,
        // { "2_semanas": 14, ... }: días que pide cada logro
        metas: {},
        // { lata: null, ninja: "4_semanas", ... }: el logro que pide cada tarjeta
        requisitos: {},
        // { "2_semanas": "2026-12-30" }: los que ya tiene, y desde cuándo
        conseguidos: {},
        // El último día que se miró si había ganado algo. Solo puede cambiar de un día para otro
        revisada: null,
        // Los que acaba de cumplir, hasta que se cierre el aviso
        nuevos: [],
    };
}

export const constancia = reactive(estadoInicial());

export function vaciarConstancia() {
    Object.assign(constancia, estadoInicial());
}

export async function cargarConstancia() {
    const { dias, descanso, metas, tarjetas, conseguidos } = await api('GET', `/tarjetas?fecha=${fechaDeHoy()}`);

    Object.assign(constancia, { dias, descanso, metas, requisitos: tarjetas, conseguidos });
}

export async function revisarLogros() {
    const hoy = fechaDeHoy();
    const nuevos = await api('POST', '/logros', { fecha: hoy });

    constancia.revisada = hoy;

    // Si no hay nada nuevo no se toca: puede que aún esté abierto el aviso de antes
    if (nuevos.length) {
        constancia.nuevos = nuevos;
    }
}

export function estaDesbloqueada(clave) {
    const logro = constancia.requisitos[clave];

    return logro === null || logro in constancia.conseguidos;
}

export async function elegirTarjeta(clave) {
    await api('PUT', '/tarjeta', { tarjeta: clave });

    sesion.usuario.tarjeta = clave;
}
