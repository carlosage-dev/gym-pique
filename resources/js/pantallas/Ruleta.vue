<script setup>
import { computed, onUnmounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { buscarEjercicio, cargarCatalogo } from '../catalogo';
import Carga from '../componentes/Carga.vue';
import Tecnica from '../componentes/Tecnica.vue';
import { cargarEntreno, kilos } from '../entreno';
import { cargarRutina } from '../rutina';
import { HUECOS, ZONAS, comboActual, elegirZonaRuleta, empezarCombo, girar, nombreCorto, ruleta } from '../ruleta';

const OPCIONES = [
    { clave: 'superseries', nombre: 'Superseries' },
    { clave: 'dropsets', nombre: 'Dropsets' },
    { clave: 'misPesos', nombre: 'Mis pesos' },
];

const GRADOS = 360 / HUECOS;
// Lo mismo que dura la transición de .rueda.girando, en milisegundos
const DURACION = 1400;

const router = useRouter();

const girando = ref(false);
const vueltas = ref(0);
let espera;

onUnmounted(() => clearTimeout(espera));

const combo = computed(comboActual);
const faltaDropset = computed(() => ruleta.dropsets && !combo.value.some((uno) => uno.dropset));

// Los grados que hay que girar la rueda para que la parada quede debajo de la flecha
const giro = computed(() => vueltas.value * 360 - (ruleta.parada * GRADOS + GRADOS / 2));

async function cargarRuleta() {
    await Promise.all([cargarCatalogo(), cargarRutina(), cargarEntreno()]);

    // Al volver de otra pantalla sigue la tirada que había
    if (!ruleta.tirada) {
        girar();
    }
}

function tirar() {
    girar();

    // Quien tiene desactivadas las animaciones ve el resultado directamente
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return;
    }

    vueltas.value += 3;
    girando.value = true;
    espera = setTimeout(() => {
        girando.value = false;
    }, DURACION);
}

function textoPeso({ ejercicio, peso }) {
    if (ejercicio.material === 'sin_maquina' && !(ruleta.misPesos && peso)) {
        return 'Peso corporal';
    }

    return ruleta.misPesos && peso ? kilos(peso) : 'Prueba tu peso';
}

function empezar() {
    empezarCombo();
    router.push('/entreno');
}
</script>

<template>
    <div class="pantalla">
        <header>
            <h1>Ruleta</h1>
            <span class="ayuda">¿Cansado de tu rutina?</span>
        </header>

        <Carga :tareas="[cargarRuleta]">
            <div class="zonas" role="group" aria-label="Zona">
                <button
                    v-for="(zona, clave) in ZONAS"
                    :key="clave"
                    type="button"
                    :class="{ elegida: clave === ruleta.zona }"
                    :aria-pressed="clave === ruleta.zona"
                    :disabled="girando"
                    @click="elegirZonaRuleta(clave)"
                >
                    {{ zona.nombre }}
                </button>
            </div>

            <div class="opciones">
                <button
                    v-for="opcion in OPCIONES"
                    :key="opcion.clave"
                    type="button"
                    role="switch"
                    :aria-checked="ruleta[opcion.clave]"
                    @click="ruleta[opcion.clave] = !ruleta[opcion.clave]"
                >
                    {{ opcion.nombre }}
                    <span class="interruptor" />
                </button>
            </div>

            <div class="zona-rueda">
                <span class="flecha" aria-hidden="true" />
                <!-- La rueda es un adorno: lo que ha salido se lee en el combo -->
                <div
                    class="rueda"
                    :class="{ girando }"
                    :style="{ transform: `rotate(${giro}deg)` }"
                    aria-hidden="true"
                >
                    <span
                        v-for="(id, posicion) in ruleta.ejercicios"
                        :key="posicion"
                        :style="{ transform: `rotate(${(posicion + 0.5) * GRADOS}deg) translateY(-86px)` }"
                    >
                        {{ nombreCorto(buscarEjercicio(id).nombre) }}
                    </span>
                </div>
                <button type="button" class="girar" :disabled="girando" @click="tirar">Girar</button>
            </div>

            <section class="tarjeta" aria-live="polite" :aria-busy="girando">
                <div class="cabecera">
                    <h2>Tu combo</h2>
                    <span class="ayuda">{{ ZONAS[ruleta.zona].nombre }} · tirada {{ ruleta.tirada }}</span>
                </div>
                <ol :class="{ girando }">
                    <li v-for="(uno, posicion) in combo" :key="uno.id">
                        <span class="numero">{{ posicion + 1 }}</span>
                        <span class="nombre">{{ girando ? '…' : uno.ejercicio.nombre }}</span>
                        <template v-if="!girando">
                            <Tecnica v-if="uno.superserie">Superserie</Tecnica>
                            <Tecnica v-if="uno.dropset">Dropset</Tecnica>
                            <span class="peso">{{ textoPeso(uno) }}</span>
                        </template>
                    </li>
                </ol>
                <p v-if="faltaDropset && !girando" class="ayuda">Sin dropset: los dos últimos van sin peso.</p>
            </section>

            <button type="button" class="boton" :disabled="girando" @click="empezar">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M7 4l13 8-13 8z" />
                </svg>
                Empezar este combo
            </button>
        </Carga>
    </div>
</template>

<style scoped>
header,
.cabecera {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
}

header {
    min-height: 44px;
}

button {
    cursor: pointer;
}

.zonas {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
}

.zonas button {
    height: 36px;
    padding: 0 12px;
    border: 1px solid #2e2e33;
    border-radius: 999px;
    background: #161618;
    font-size: 13px;
    font-weight: 600;
}

.zonas .elegida {
    border-color: var(--acento);
    background: var(--acento);
    color: #0b0b0c;
}

.opciones {
    display: flex;
    gap: 6px;
}

.opciones button {
    display: flex;
    flex: 1 auto;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
    min-height: 44px;
    padding: 0 8px 0 10px;
    border-radius: 12px;
    background: #161618;
    font-size: 12px;
    font-weight: 600;
    white-space: nowrap;
}

.interruptor {
    flex: none;
    width: 30px;
    height: 18px;
    padding: 2px;
    border-radius: 9px;
    background: #3a3a40;
}

/* El botón redondo del interruptor */
.interruptor::after {
    display: block;
    width: 14px;
    height: 14px;
    border-radius: 50%;
    background: #c9c9ce;
    content: '';
    transition: transform 0.15s;
}

[aria-checked='true'] .interruptor {
    background: var(--acento);
}

[aria-checked='true'] .interruptor::after {
    background: #0b0b0c;
    transform: translateX(12px);
}

/* En móviles estrechos no caben al lado */
@media (max-width: 359px) {
    .opciones button {
        flex-direction: column;
        align-items: flex-start;
        justify-content: center;
        padding: 8px 10px;
    }
}

.zona-rueda {
    position: relative;
    display: flex;
    justify-content: center;
    height: 244px;
    /* Al girar, la rueda no debe ensanchar la página */
    overflow: hidden;
}

.flecha {
    position: absolute;
    top: 0;
    z-index: 2;
    border: 11px solid transparent;
    border-top: 20px solid #f5f5f2;
    border-bottom: 0;
}

.rueda {
    position: absolute;
    top: 10px;
    width: 230px;
    height: 230px;
    border: 4px solid #f5f5f2;
    border-radius: 50%;
    background: repeating-conic-gradient(var(--acento) 0deg 45deg, #202024 45deg 90deg);
}

.rueda.girando {
    transition: transform 1.4s cubic-bezier(0.17, 0.67, 0.21, 1);
}

.rueda span {
    position: absolute;
    top: calc(50% - 16px);
    left: calc(50% - 30px);
    display: flex;
    align-items: center;
    justify-content: center;
    width: 60px;
    height: 32px;
    font-family: var(--fuente-titulos);
    font-size: 11px;
    font-weight: 700;
    line-height: 1;
    text-align: center;
    text-transform: uppercase;
    text-wrap: balance;
}

/* Los impares van sobre el color de acento */
.rueda span:nth-child(odd) {
    color: #0b0b0c;
}

.girar {
    position: absolute;
    top: 87px;
    z-index: 3;
    width: 76px;
    height: 76px;
    border: 4px solid var(--acento);
    border-radius: 50%;
    background: #0b0b0c;
    font-family: var(--fuente-titulos);
    font-size: 18px;
    font-weight: 800;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--acento);
}

.tarjeta {
    gap: 4px;
}

h2 {
    font-family: var(--fuente-titulos);
    font-size: 20px;
    font-weight: 700;
    text-transform: uppercase;
}

li {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: 38px;
    padding: 3px 0;
    border-top: 1px solid #222226;
}

ol.girando {
    color: #a3a3a8;
}

.numero {
    flex: none;
    width: 14px;
    font-family: var(--fuente-titulos);
    font-size: 16px;
    font-weight: 700;
    color: var(--acento);
}

.nombre {
    flex: 1;
    min-width: 0;
    font-size: 14px;
    font-weight: 600;
    line-height: 1.25;
}

.peso {
    flex: none;
    max-width: 56px;
    font-size: 12px;
    text-align: right;
    color: #c9c9ce;
}

@media (prefers-reduced-motion: reduce) {
    .rueda,
    .interruptor::after {
        transition: none;
    }
}
</style>
