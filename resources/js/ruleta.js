import { reactive } from 'vue';
import { buscarEjercicio, catalogo, grupoPrincipal, gruposSecundarios } from './catalogo';
import {
    ajustar,
    anadirAHoy,
    diaDeHoy,
    entreno,
    estaEnHoy,
    estaHecho,
    pararDescanso,
    pesoDe,
    planDeHoy,
    sePuedeQuitar,
    seriesDeHoy,
} from './entreno';
import { OBJETIVO_INICIAL, rutina } from './rutina';

// Los grupos principales que entran en cada zona
export const ZONAS = {
    superior: {
        nombre: 'Tren superior',
        grupos: ['Pecho', 'Espalda alta', 'Espalda baja', 'Tríceps', 'Bíceps', 'Antebrazo', 'Hombros', 'Abdomen'],
    },
    inferior: { nombre: 'Tren inferior', grupos: ['Cuádriceps', 'Glúteo', 'Femoral', 'Gemelos'] },
    pecho: { nombre: 'Pecho', grupos: ['Pecho'] },
    espalda: { nombre: 'Espalda', grupos: ['Espalda alta', 'Espalda baja'] },
    cuadriceps: { nombre: 'Cuádriceps', grupos: ['Cuádriceps'] },
    gluteo: { nombre: 'Glúteo', grupos: ['Glúteo'] },
};

export const HUECOS = 8;

export const ruleta = reactive({
    zona: 'superior',
    superseries: true,
    dropsets: true,
    misPesos: true,
    // La rueda: los ids de sus ocho ejercicios y en cuál ha parado
    ejercicios: [],
    parada: 0,
    // Los ids que han ido saliendo, en orden
    lista: [],
});

export function vaciarRuleta() {
    Object.assign(ruleta, { ejercicios: [], parada: 0, lista: [] });
}

// Algoritmo de Fisher-Yates: recorre la lista desde el final y cambia cada uno por otro al azar
function barajar(lista) {
    const copia = [...lista];

    for (let i = copia.length - 1; i > 0; i--) {
        const otro = Math.floor(Math.random() * (i + 1));

        [copia[i], copia[otro]] = [copia[otro], copia[i]];
    }

    return copia;
}

// Uno de cada músculo por turnos, para que en la rueda haya de todo
function repartir(ejercicios) {
    const porMusculo = {};

    for (const ejercicio of barajar(ejercicios)) {
        // "Espalda alta" y "Espalda baja" cuentan como el mismo
        const musculo = grupoPrincipal(ejercicio).nombre.split(' ')[0];

        (porMusculo[musculo] ??= []).push(ejercicio);
    }

    const montones = Object.values(porMusculo);
    const orden = [];

    while (orden.length < ejercicios.length) {
        for (const monton of montones) {
            if (monton.length) {
                orden.push(monton.pop());
            }
        }
    }

    return orden;
}

// Todos los que valen para la zona. Primero los suyos y después, solo en pierna, los que también la trabajan:
// de glúteo hay cinco, y con ellos solos no se llenaría la rueda
function ejerciciosDeZona() {
    const { grupos } = ZONAS[ruleta.zona];
    const esDeLaZona = (grupo) => grupos.includes(grupo.nombre);

    const principales = catalogo.ejercicios.filter((ejercicio) => esDeLaZona(grupoPrincipal(ejercicio)));
    const secundarios = catalogo.ejercicios.filter(
        (ejercicio) =>
            !principales.includes(ejercicio) &&
            grupoPrincipal(ejercicio).zona === 'inferior' &&
            gruposSecundarios(ejercicio).some(esDeLaZona),
    );

    return { principales, secundarios };
}

const estaEnLista = ({ id }) => ruleta.lista.includes(id);
const noEstaEnLista = (ejercicio) => !estaEnLista(ejercicio);

// Si queda alguno de la zona por salir
export function quedanEjercicios() {
    const { principales, secundarios } = ejerciciosDeZona();

    return [...principales, ...secundarios].some(noEstaEnLista);
}

// Pone ocho ejercicios nuevos en la rueda
export function prepararRueda() {
    const { principales, secundarios } = ejerciciosDeZona();

    const libres = [...repartir(principales.filter(noEstaEnLista)), ...barajar(secundarios.filter(noEstaEnLista))];
    // Si quedan menos de ocho, los huecos se rellenan con los que ya han salido
    const salidos = barajar([...principales, ...secundarios].filter(estaEnLista));

    ruleta.ejercicios = [...libres, ...salidos].slice(0, HUECOS).map(({ id }) => id);
    ruleta.parada = 0;
}

// Gira y devuelve el que ha tocado, que nunca es uno de la lista
export function girar() {
    prepararRueda();

    const huecos = [...ruleta.ejercicios.keys()].filter((hueco) => !ruleta.lista.includes(ruleta.ejercicios[hueco]));

    ruleta.parada = huecos[Math.floor(Math.random() * huecos.length)];

    return ruleta.ejercicios[ruleta.parada];
}

export function elegirZonaRuleta(zona) {
    ruleta.zona = zona;
    prepararRueda();
}

// Con qué series, repeticiones y peso va: lo de hoy, lo de otro día de tu rutina o, si no, lo normal
function planPara(id) {
    const deOtroDia = rutina.dias.flatMap((dia) => dia.ejercicios).find((plan) => plan.ejercicio_id === id);

    return (
        planDeHoy().find((plan) => plan.ejercicio_id === id) ??
        deOtroDia ?? { ejercicio_id: id, ...OBJETIVO_INICIAL }
    );
}

// La lista, con el peso de cada uno y si va en superserie o con dropset
export function comboActual() {
    const combo = ruleta.lista.map((id, posicion) => {
        // Las superseries van por parejas: el 1 con el 2, el 3 con el 4... Si son impares, el último va solo
        const pareja = ruleta.lista[posicion % 2 === 0 ? posicion + 1 : posicion - 1];

        return {
            id,
            ejercicio: buscarEjercicio(id),
            // 0 = no se sabe, o va sin peso
            peso: pesoDe({ ...planPara(id), sin_peso: false }),
            pareja: ruleta.superseries ? (pareja ?? null) : null,
            dropset: false,
        };
    });

    // El dropset, en el último que lleve peso: sin peso no hay qué bajar
    const ultimo = combo.findLast(({ ejercicio }) => ejercicio.material !== 'sin_maquina');

    if (ruleta.dropsets && ultimo) {
        ultimo.dropset = true;
    }

    return combo;
}

// Deshace el combo anterior de hoy, sin tocar lo que ya tenga series apuntadas
function quitarComboAnterior() {
    const { ejercicios, nuevos } = entreno.combo;

    for (const id of ejercicios) {
        const plan = planDeHoy().find((uno) => uno.ejercicio_id === id);

        if (nuevos.includes(id) && sePuedeQuitar(id)) {
            entreno.anadidos = entreno.anadidos.filter((uno) => uno !== id);
            delete entreno.ajustes[id];
        } else if (plan) {
            ajustar(id, {
                superserie: null,
                dropset: false,
                sin_peso: false,
                // Se quita también la serie de más del dropset, si no llegó a hacerla
                series_objetivo: plan.series_objetivo - (plan.dropset && !estaHecho(plan) ? 1 : 0),
            });
        }
    }
}

// Pone el combo en el entreno de hoy, delante de lo demás
export function empezarCombo() {
    const combo = comboActual();

    quitarComboAnterior();

    const ids = combo.map(({ id }) => id);
    const nuevos = ids.filter((id) => !estaEnHoy(id));

    for (const { id, pareja, dropset } of combo) {
        const { series_objetivo, repeticiones_objetivo, peso_objetivo, descanso_objetivo } = planPara(id);
        const hechas = seriesDeHoy(id).length;
        const cambios = {
            superserie: pareja,
            dropset,
            sin_peso: !ruleta.misPesos,
            // Si ya lo había hecho hoy, se repite entero. El dropset es una serie más
            series_objetivo: series_objetivo + (hechas >= series_objetivo ? OBJETIVO_INICIAL.series_objetivo : 0) + (dropset ? 1 : 0),
        };

        // Si viene de otro día de la rutina, se copia lo planificado allí
        if (nuevos.includes(id)) {
            Object.assign(cambios, { repeticiones_objetivo, peso_objetivo, descanso_objetivo });
        }

        anadirAHoy(id);
        ajustar(id, cambios);
    }

    entreno.combo = { ejercicios: ids, nuevos };
    entreno.abierto = ids[0];
    entreno.terminado = false;
    ruleta.lista = [];
    pararDescanso();
}

// Para que quepan en la rueda
const ABREVIATURAS = [
    [/ con mancuernas?/, ' manc.'],
    [/ con barra/, ' barra'],
    [/ en máquina de (discos|carril)/, ' $1'],
    [/ en máquina/, ' máq.'],
    [/ en polea/, ' polea'],
    ['Peso muerto', 'P. muerto'],
    [/Elevaci(ones|ón)/, 'Elev.'],
    ['Hiperextensiones', 'Hiperext.'],
    ['Encogimientos', 'Encog.'],
    [/ de /, ' '],
];

export function nombreCorto(nombre) {
    return ABREVIATURAS.reduce((texto, [largo, corto]) => texto.replace(largo, corto), nombre);
}
