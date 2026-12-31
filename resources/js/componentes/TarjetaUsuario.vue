<script setup>
import { computed, ref, watch } from 'vue';
import { ACENTO_POR_DEFECTO } from '../sesion';
import { TARJETAS } from '../tarjetas';
import { usarVisible } from '../visible';
import MarcoRayo from './MarcoRayo.vue';

const props = defineProps({
    // Clave de TARJETAS: "discos", "ninja"...
    tarjeta: { type: String, required: true },
    color: { type: String, default: ACENTO_POR_DEFECTO },
    puesto: { type: Number, required: true },
    nombre: { type: String, required: true },
    // La marca, en dos trozos: "126,7" y "kg"
    valor: { type: String, required: true },
    unidad: { type: String, required: true },
    // Entera aunque no vaya primero, para elegirla en la pantalla de tarjetas
    entera: Boolean,
    // El marco eléctrico del primer puesto
    rayo: Boolean,
    // Dibujada, pero sin moverse
    quieta: Boolean,
});

// Si algún día se quita una tarjeta, quien la llevara no se queda sin nada
const datos = computed(() => TARJETAS[props.tarjeta] ?? TARJETAS.discos);

// Las especiales, las de constancia y la del minijuego, van siempre enteras y con su propio marco
const completa = computed(() => props.entera || props.puesto === 1 || datos.value.especial);
const conRayo = computed(() => props.rayo && !datos.value.especial);

const elemento = ref(null);
const visible = usarVisible(elemento);

// En algunas el dibujo queda justo detrás del número: si fueran del mismo color no se leería
const clara = computed(() => datos.value.texto === 'fila' || (!completa.value && ['barra', 'arriba'].includes(datos.value.texto)));

// El dibujo se crea la primera vez que se ve; después solo se para y se reanuda
const creado = ref(false);
watch(visible, (seVe) => {
    creado.value ||= seVe;
});
</script>

<template>
    <div
        ref="elemento"
        class="tarjeta-usuario"
        :class="[completa ? datos.texto : 'baja', { clara, completa, segunda: puesto === 2, especial: datos.especial, 'con-rayo': conRayo, parada: !visible, quieta }]"
        :style="{ '--color': color }"
    >
        <div class="dibujo">
            <component :is="datos.dibujo" v-if="creado" />
        </div>
        <MarcoRayo v-if="conRayo && creado" class="marco-rayo" />

        <div class="texto">
            <span class="puesto">{{ puesto }}</span>
            <span class="nombre">{{ nombre }}</span>
            <span class="marca">{{ valor }} <span :class="{ larga: unidad !== 'kg' }">{{ unidad }}</span></span>
        </div>
    </div>
</template>

<style scoped>
/* container-type permite medir en cqw: 100cqw es el ancho de la tarjeta */
.tarjeta-usuario {
    container-type: inline-size;
    position: relative;
    aspect-ratio: 330 / 64;
    /* De un solo color salen los demás tonos de los dibujos */
    --brillo: color-mix(in srgb, var(--color) 50%, white);
    --punta: color-mix(in srgb, var(--color) 18%, white);
    --medio: color-mix(in srgb, var(--color) 45%, #0b0b0b);
    --oscuro: color-mix(in srgb, var(--color) 18%, #0b0b0b);
}

.segunda {
    aspect-ratio: 330 / 78;
}

.completa {
    aspect-ratio: 330 / 128;
}

/* --u es "un píxel del boceto", que medía 330 de ancho: así todo crece y encoge a la vez */
.dibujo,
.texto,
.marco-rayo {
    --u: calc(100cqw / 330);
    position: absolute;
    inset: 0;
}

.dibujo {
    overflow: hidden;
    border-radius: calc(16 * var(--u));
    background: radial-gradient(circle at 80% 50%, var(--oscuro) 0%, #0b0b0c 62%);
}

.dibujo::after {
    content: '';
    position: absolute;
    inset: 0;
    border: 1.5px solid color-mix(in srgb, var(--color) 70%, #0b0b0b);
    border-radius: inherit;
}

.fila .dibujo,
.barra .dibujo {
    background: #0b0b0c;
}

.con-rayo .dibujo {
    inset: calc(7 * var(--u));
    border-radius: calc(10 * var(--u));
}

.con-rayo .dibujo::after,
.especial .dibujo::after {
    content: none;
}

.especial .dibujo {
    overflow: visible;
    background: none;
}

.dibujo :deep(svg),
.marco-rayo {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
}

/* none y no paused: así se ve el dibujo entero, y no el primer instante de la animación */
.quieta :deep(*) {
    animation: none !important;
}

/* Fuera de la pantalla no se anima nada: ahorra batería */
.parada :deep(*) {
    animation-play-state: paused !important;
}

.texto {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    align-content: center;
    column-gap: calc(14 * var(--u));
    row-gap: calc(3 * var(--u));
    width: calc(192 * var(--u));
    padding-left: calc(14 * var(--u));
    font-family: var(--fuente-titulos);
    font-weight: 800;
    line-height: 1;
    white-space: nowrap;
    color: #f5f5f2;
    text-shadow:
        0 0 2px #0b0b0c,
        0 0 5px #0b0b0c,
        0 0 10px #0b0b0c;
}

.puesto {
    grid-row: 1 / 3;
    align-self: center;
    font-size: calc(88 * var(--u));
    font-style: italic;
    line-height: 0.8;
    color: var(--color);
}

.nombre {
    align-self: end;
    overflow: hidden;
    font-size: calc(25 * var(--u));
    text-overflow: ellipsis;
    text-transform: uppercase;
}

.marca {
    font-size: calc(36 * var(--u));
}

.larga {
    font-size: 0.5em;
}

.clara .puesto {
    color: var(--punta);
}

/* --- Del segundo en adelante --- */
.baja .texto {
    column-gap: calc(12 * var(--u));
    row-gap: calc(1 * var(--u));
}

.baja .puesto {
    min-width: calc(24 * var(--u));
    font-size: calc(46 * var(--u));
}

.baja .nombre {
    font-size: calc(16 * var(--u));
}

.baja .marca {
    font-size: calc(25 * var(--u));
}

.baja.segunda .puesto {
    font-size: calc(58 * var(--u));
}

.baja.segunda .nombre {
    font-size: calc(18 * var(--u));
}

.baja.segunda .marca {
    font-size: calc(30 * var(--u));
}

/* --- Colocación del texto en cada tipo de tarjeta --- */
.fila .texto,
.barra .texto,
.arriba .texto {
    display: flex;
    align-items: center;
    width: auto;
}

.fila .texto {
    padding: 0 calc(18 * var(--u)) 0 calc(14 * var(--u));
}

.fila .nombre,
.barra .nombre {
    flex: 1;
    align-self: center;
    min-width: 0;
}

.fila .nombre {
    font-size: calc(28 * var(--u));
}

.barra .texto {
    gap: calc(6 * var(--u));
    padding: calc(34 * var(--u)) calc(49 * var(--u)) 0 calc(51 * var(--u));
}

.barra .puesto {
    font-size: calc(56 * var(--u));
}

.barra .nombre {
    /* El hueco del monigote */
    margin-right: calc(44 * var(--u));
    font-size: calc(20 * var(--u));
}

.barra .marca {
    font-size: calc(25 * var(--u));
}

.barra .larga {
    font-size: 0.45em;
}

.arriba .texto {
    bottom: calc(58 * var(--u));
    justify-content: center;
    gap: calc(9 * var(--u));
    padding: 0 calc(64 * var(--u));
}

.arriba .puesto {
    font-size: calc(58 * var(--u));
}

.arriba .nombre {
    align-self: center;
    font-size: calc(24 * var(--u));
}

.arriba .marca {
    font-size: calc(30 * var(--u));
}

.cartel .texto {
    width: calc(172 * var(--u));
    padding-left: calc(32 * var(--u));
    column-gap: calc(10 * var(--u));
}

.cartel .puesto {
    font-size: calc(74 * var(--u));
}

.cartel .marca {
    font-size: calc(32 * var(--u));
}

.mira .texto {
    bottom: calc(14 * var(--u));
    padding-left: calc(22 * var(--u));
}

.mira .puesto {
    font-size: calc(78 * var(--u));
}

/* --- Constancia: colores propios, no los del perfil --- */
.militar .texto,
.rey .texto {
    bottom: calc(24 * var(--u));
    width: calc(204 * var(--u));
    padding-left: calc(20 * var(--u));
}

.militar .puesto,
.rey .puesto {
    font-size: calc(76 * var(--u));
    color: #dcffd6;
}

.rey .nombre {
    color: #fff6cf;
}

.dios .texto {
    top: calc(32 * var(--u));
    bottom: calc(36 * var(--u));
    width: calc(226 * var(--u));
    padding-left: calc(45 * var(--u));
}

.dios .puesto {
    width: calc(58 * var(--u));
    font-size: calc(48 * var(--u));
    text-align: center;
    text-indent: -0.1em;
    color: #fffbea;
}

.dios .nombre {
    font-size: calc(21 * var(--u));
}

.dios .marca {
    font-size: calc(32 * var(--u));
}

/* --- La del minijuego: letras de neón --- */
.divina .texto {
    bottom: calc(10 * var(--u));
    padding-left: calc(20 * var(--u));
}

.divina .puesto {
    color: #ffe27a;
    text-shadow:
        0 0 calc(3 * var(--u)) #ffc93c,
        0 0 calc(10 * var(--u)) #ff9d1e;
}

.divina .marca {
    text-shadow:
        0 0 calc(2.5 * var(--u)) #ff7ad0,
        0 0 calc(8 * var(--u)) #ff3ea5;
}

/* Letras de oro: el degradado se pinta detrás y se recorta con la forma del texto */
.rey .puesto,
.rey .marca,
.dios .marca {
    justify-self: start;
    margin-bottom: -0.15em;
    padding: 0 0.08em 0.15em 0;
    background: linear-gradient(100deg, #ffd866, #fff8d8 18%, #e0a020 38%, #ffe595 52%, #c98a18 70%, #fff3c0 84%, #ffd866) 0 0 / 220% 100%;
    background-clip: text;
    -webkit-background-clip: text;
    color: transparent;
    text-shadow: none;
    filter: drop-shadow(0 1px 1px black) drop-shadow(0 0 4px black);
    animation: oro 4s linear infinite;
}

@keyframes oro {
    to {
        background-position: -220% 0;
    }
}

/* Quien tenga puesto "reducir movimiento" en el móvil las ve quietas */
@media (prefers-reduced-motion: reduce) {
    .tarjeta-usuario :deep(*) {
        animation: none !important;
    }
}
</style>
