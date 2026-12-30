<script setup>
import { computed, ref } from 'vue';
import { fechaCorta } from '../fechas';

const props = defineProps({
    // { fecha: '2026-12-30', valor: 93.5 }, de la más antigua a la más reciente
    puntos: { type: Array, required: true },
    // Convierte el valor en texto: 93.5 -> "93,5 kg"
    formato: { type: Function, required: true },
    titulo: { type: String, required: true },
});

// Medidas del dibujo y hueco para los números de los ejes
const ANCHO = 330;
const ALTO = 170;
const MARGEN = { arriba: 12, derecha: 14, abajo: 24, izquierda: 34 };

// El punto que está tocando. Si no toca ninguno, se enseña el último
const tocado = ref(null);
const actual = computed(() => props.puntos[tocado.value ?? props.puntos.length - 1]);

const ultimo = computed(() => props.puntos.at(-1));
const diferencia = computed(() => Math.round((ultimo.value.valor - props.puntos[0].valor) * 10) / 10);

// Marcas del eje vertical en números redondos: 80, 85, 90...
const marcas = computed(() => {
    const valores = props.puntos.map(({ valor }) => valor);
    const min = Math.min(...valores);
    const max = Math.max(...valores);
    const hueco = (max - min || max * 0.1 || 1) / 3;
    const potencia = 10 ** Math.floor(Math.log10(hueco));
    const paso = [1, 2, 5, 10].map((numero) => numero * potencia).find((numero) => numero >= hueco);

    // Si no ha cambiado nada, una marca más por cada lado: así la línea queda en medio
    const extra = min === max ? 1 : 0;
    const lista = [];

    for (let marca = Math.floor(min / paso) - extra; marca <= Math.ceil(max / paso) + extra; marca++) {
        lista.push(Math.round(marca * paso * 100) / 100);
    }

    return lista;
});

function alto(valor) {
    const [min, max] = [marcas.value[0], marcas.value.at(-1)];
    const util = ALTO - MARGEN.arriba - MARGEN.abajo;

    return MARGEN.arriba + util * (1 - (valor - min) / (max - min));
}

// La distancia entre puntos es la que hay entre las fechas
const dibujo = computed(() => {
    const momentos = props.puntos.map(({ fecha }) => new Date(fecha).getTime());
    const [primero, final] = [momentos[0], momentos.at(-1)];
    const util = ANCHO - MARGEN.izquierda - MARGEN.derecha;

    return props.puntos.map((punto, indice) => ({
        ...punto,
        x: MARGEN.izquierda + (util * (momentos[indice] - primero)) / (final - primero || 1),
        y: alto(punto.valor),
    }));
});

const linea = computed(() => dibujo.value.map(({ x, y }) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' '));

// No hace falta acertar en el punto: se elige el más cercano al dedo o al ratón
function tocar(evento) {
    const { left, width } = evento.currentTarget.getBoundingClientRect();
    const x = ((evento.clientX - left) / width) * ANCHO;
    const distancias = dibujo.value.map((punto) => Math.abs(punto.x - x));

    tocado.value = distancias.indexOf(Math.min(...distancias));
}
</script>

<template>
    <div class="cabecera">
        <p>
            <span class="valor">{{ formato(actual.valor) }}</span>
            <span class="ayuda">{{ fechaCorta(actual.fecha) }}</span>
        </p>
        <p v-if="puntos.length > 1" class="ayuda cambio">
            <template v-if="diferencia">{{ diferencia > 0 ? '+' : '−' }}{{ formato(Math.abs(diferencia)) }}</template>
            <template v-else>Igual</template>
            <br>desde el {{ fechaCorta(puntos[0].fecha) }}
        </p>
    </div>

    <template v-if="puntos.length > 1">
        <svg
            :viewBox="`0 0 ${ANCHO} ${ALTO}`"
            role="img"
            :aria-label="`${titulo}: de ${formato(puntos[0].valor)} a ${formato(ultimo.valor)}`"
            @pointerdown="tocar"
            @pointermove="tocar"
            @pointerleave="tocado = null"
        >
            <g v-for="marca in marcas" :key="marca">
                <line class="rejilla" :x1="MARGEN.izquierda" :x2="ANCHO - MARGEN.derecha" :y1="alto(marca)" :y2="alto(marca)" />
                <text :x="MARGEN.izquierda - 8" :y="alto(marca) + 4" text-anchor="end">{{ marca.toLocaleString('es-ES') }}</text>
            </g>

            <line v-if="tocado !== null" class="guia" :x1="dibujo[tocado].x" :x2="dibujo[tocado].x" :y1="MARGEN.arriba" :y2="ALTO - MARGEN.abajo" />
            <polyline :points="linea" />
            <template v-for="(punto, indice) in dibujo" :key="punto.fecha">
                <circle
                    v-if="dibujo.length <= 15 || indice === dibujo.length - 1 || indice === tocado"
                    :cx="punto.x"
                    :cy="punto.y"
                    :r="indice === (tocado ?? dibujo.length - 1) ? 6 : 4"
                />
            </template>

            <text :x="MARGEN.izquierda" :y="ALTO - 6">{{ fechaCorta(puntos[0].fecha) }}</text>
            <text :x="ANCHO - MARGEN.derecha" :y="ALTO - 6" text-anchor="end">{{ fechaCorta(ultimo.fecha) }}</text>
        </svg>

        <details>
            <summary>Ver los datos</summary>
            <table>
                <tbody>
                    <tr v-for="punto in [...puntos].reverse()" :key="punto.fecha">
                        <th scope="row">{{ fechaCorta(punto.fecha) }}</th>
                        <td>{{ formato(punto.valor) }}</td>
                    </tr>
                </tbody>
            </table>
        </details>
    </template>

    <p v-else class="ayuda">Con otro día más verás aquí tu evolución.</p>
</template>

<style scoped>
.cabecera {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 12px;
}

.valor {
    margin-right: 8px;
    font-family: var(--fuente-titulos);
    font-size: 34px;
    font-weight: 700;
    line-height: 1;
}

.cambio {
    text-align: right;
}

svg {
    display: block;
    width: 100%;
    /* Deja deslizar la página en vertical, pero no en horizontal, para poder recorrer la línea */
    touch-action: pan-y;
}

.rejilla {
    stroke: #26262b;
}

.guia {
    stroke: #6c6c73;
}

text {
    fill: #a3a3a8;
    font-size: 11px;
    font-variant-numeric: tabular-nums;
}

polyline {
    fill: none;
    stroke: var(--acento);
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
}

circle {
    fill: var(--acento);
    stroke: #161618;
    stroke-width: 2;
}

summary {
    padding: 8px 0;
    font-size: 13px;
    font-weight: 600;
    color: #c9c9ce;
    cursor: pointer;
}

table {
    width: 100%;
    font-size: 13px;
    font-variant-numeric: tabular-nums;
}

th,
td {
    padding: 6px 0;
    border-top: 1px solid #222226;
}

th {
    font-weight: 400;
    text-align: left;
    color: #a3a3a8;
}

td {
    text-align: right;
}
</style>
