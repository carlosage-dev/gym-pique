<script setup>
import { computed } from 'vue';

const props = defineProps({
    // Seis elementos: { zona: 'Pecho', porcentaje: 78 }
    zonas: { type: Array, required: true },
    // Las del amigo con el que te comparas, si lo hay
    rival: { type: Array, default: null },
    nombreRival: { type: String, default: '' },
});

const CENTRO = 150;
const RADIO = 100;

// Punto que cae en la punta número "posicion", a una distancia del centro (1 = el borde).
// Cada punta está a 60 grados de la anterior y la primera, arriba
function punto(posicion, distancia) {
    const angulo = (Math.PI / 180) * (60 * posicion - 90);

    return {
        x: CENTRO + RADIO * distancia * Math.cos(angulo),
        y: CENTRO + RADIO * distancia * Math.sin(angulo),
    };
}

function poligono(distancias) {
    return distancias
        .map((distancia, posicion) => punto(posicion, distancia))
        .map(({ x, y }) => `${x.toFixed(1)},${y.toFixed(1)}`)
        .join(' ');
}

const ANILLOS = [0.25, 0.5, 0.75, 1].map((distancia) => poligono(Array(6).fill(distancia)));

// Por encima de 100 se queda en el borde: el número exacto está en la lista de debajo
function distanciasDe(zonas) {
    return zonas.map(({ porcentaje }) => Math.min(porcentaje, 100) / 100);
}

const fuerza = computed(() => distanciasDe(props.zonas));

const nombres = computed(() =>
    props.zonas.map(({ zona }, posicion) => {
        const { x, y } = punto(posicion, 1.13);
        const lado = { 0: 'middle', 3: 'middle' }[posicion] ?? (posicion < 3 ? 'start' : 'end');

        return { zona, x, y: y + 4, lado };
    }),
);

function enPalabras(zonas) {
    return zonas.map(({ zona, porcentaje }) => `${zona} ${porcentaje} %`).join(', ');
}

const resumen = computed(() =>
    props.rival
        ? `Fuerza por zonas. Tú: ${enPalabras(props.zonas)}. ${props.nombreRival}: ${enPalabras(props.rival)}`
        : `Fuerza por zonas: ${enPalabras(props.zonas)}`,
);
</script>

<template>
    <svg viewBox="-20 22 340 256" role="img" :aria-label="resumen">
        <g class="rejilla">
            <polygon v-for="anillo in ANILLOS" :key="anillo" :points="anillo" />
            <line v-for="posicion in 6" :key="posicion" :x1="CENTRO" :y1="CENTRO" :x2="punto(posicion - 1, 1).x" :y2="punto(posicion - 1, 1).y" />
        </g>

        <polygon v-if="rival" class="rival" :points="poligono(distanciasDe(rival))" />
        <polygon class="fuerza" :points="poligono(fuerza)" />
        <circle
            v-for="(distancia, posicion) in fuerza"
            :key="posicion"
            class="vertice"
            :cx="punto(posicion, distancia).x"
            :cy="punto(posicion, distancia).y"
            r="4.5"
        />

        <text v-for="nombre in nombres" :key="nombre.zona" :x="nombre.x" :y="nombre.y" :text-anchor="nombre.lado">
            {{ nombre.zona }}
        </text>
    </svg>
</template>

<style scoped>
svg {
    display: block;
    width: 100%;
    max-width: 360px;
    margin: 0 auto;
}

.rejilla {
    fill: none;
    stroke: #2e2e33;
}

.fuerza {
    fill: color-mix(in srgb, var(--acento) 28%, transparent);
    stroke: var(--acento);
    stroke-width: 2;
    stroke-linejoin: round;
}

.rival {
    fill: rgb(245 245 242 / 10%);
    stroke: #f5f5f2;
    stroke-width: 1.5;
    stroke-dasharray: 4 3;
    stroke-linejoin: round;
}

.vertice {
    fill: var(--acento);
    stroke: #161618;
    stroke-width: 2;
}

text {
    fill: #f5f5f2;
    font-size: 13px;
    font-weight: 600;
}
</style>
