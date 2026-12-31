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
const EN_EL_COMBO = 4;

export const ruleta = reactive({
    zona: 'superior',
    superseries: true,
    dropsets: true,
    misPesos: true,
    // Los ids de los ocho de la rueda y en cuál ha parado
    ejercicios: [],
    parada: 0,
    tirada: 0,
});

// Algoritmo de Fisher-Yates: recorre la lista desde el final y cambia cada uno por otro al azar
function barajar(lista) {
    const copia = [...lista];

    for (let i = copia.length - 1; i > 0; i--) {
        const otro = Math.floor(Math.random() * (i + 1));

        [copia[i], copia[otro]] = [copia[otro], copia[i]];
    }

    return copia;
}

// Uno de cada músculo por turnos, para que no salgan cuatro seguidos de bíceps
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

function ejerciciosDeZona() {
    const { grupos } = ZONAS[ruleta.zona];
    const principales = catalogo.ejercicios.filter((ejercicio) => grupos.includes(grupoPrincipal(ejercicio).nombre));
    const faltan = Math.max(0, HUECOS - principales.length);

    // El glúteo solo tiene cinco: la rueda se completa con otros de pierna que también lo trabajan
    const secundarios = catalogo.ejercicios.filter(
        (ejercicio) =>
            grupoPrincipal(ejercicio).zona === 'inferior' &&
            gruposSecundarios(ejercicio).some((grupo) => grupos.includes(grupo.nombre)),
    );

    return [...principales, ...barajar(secundarios).slice(0, faltan)];
}

export function girar() {
    ruleta.ejercicios = repartir(ejerciciosDeZona())
        .slice(0, HUECOS)
        .map((ejercicio) => ejercicio.id);
    ruleta.parada = Math.floor(Math.random() * HUECOS);
    ruleta.tirada++;
}

export function elegirZonaRuleta(zona) {
    ruleta.zona = zona;
    ruleta.tirada = 0;
    girar();
}

// Con qué series, repeticiones y peso va: lo de hoy, lo de otro día de tu rutina o, si no, lo normal
function planPara(id) {
    const deOtroDia = rutina.dias.flatMap((dia) => dia.ejercicios).find((plan) => plan.ejercicio_id === id);

    return (
        planDeHoy().find((plan) => plan.ejercicio_id === id) ??
        deOtroDia ?? { ejercicio_id: id, ...OBJETIVO_INICIAL }
    );
}

// Los cuatro que hay desde la flecha, en el sentido de las agujas del reloj
export function comboActual() {
    const combo = [];

    for (let i = 0; i < EN_EL_COMBO; i++) {
        const id = ruleta.ejercicios[(ruleta.parada + i) % HUECOS];
        const plan = planPara(id);

        combo.push({
            id,
            ejercicio: buscarEjercicio(id),
            // 0 = no se sabe, o va sin peso
            peso: pesoDe({ ...plan, sin_peso: false }),
            superserie: ruleta.superseries && i < 2,
            dropset: false,
        });
    }

    // El dropset va en el último que lleve peso, sin contar los de la superserie: sin peso no hay qué bajar
    const ultimo = combo.slice(2).findLast(({ ejercicio }) => ejercicio.material !== 'sin_maquina');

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

    combo.forEach(({ id, superserie, dropset }, posicion) => {
        const { series_objetivo, repeticiones_objetivo, peso_objetivo, descanso_objetivo } = planPara(id);
        const hechas = seriesDeHoy(id).length;
        const cambios = {
            superserie: superserie ? ids[1 - posicion] : null,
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
    });

    entreno.combo = { ejercicios: ids, nuevos };
    entreno.abierto = ids[0];
    entreno.terminado = false;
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
