<script setup>
import { computed, onUnmounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { buscarEjercicio, cargarCatalogo } from '../catalogo';
import Carga from '../componentes/Carga.vue';
import Tecnica from '../componentes/Tecnica.vue';
import { cargarEntreno, kilos } from '../entreno';
import { cargarRutina } from '../rutina';
import {
    HUECOS,
    ZONAS,
    comboActual,
    elegirZonaRuleta,
    empezarCombo,
    girar,
    nombreCorto,
    prepararRueda,
    quedanEjercicios,
    ruleta,
} from '../ruleta';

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
const quedan = computed(quedanEjercicios);
const faltaDropset = computed(() => ruleta.dropsets && combo.value.length > 0 && !combo.value.some((uno) => uno.dropset));

// Los grados que hay que girar la rueda para que la parada quede debajo de la flecha
const giro = computed(() => vueltas.value * 360 - (ruleta.parada * GRADOS + GRADOS / 2));

async function cargarRuleta() {
    await Promise.all([cargarCatalogo(), cargarRutina(), cargarEntreno()]);

    // Al volver de otra pantalla, la rueda sigue como estaba
    if (!ruleta.ejercicios.length) {
        prepararRueda();
    }
}

// Cada tirada añade un ejercicio a la lista
function tirar() {
    const id = girar();

    // Quien tiene desactivadas las animaciones ve el resultado directamente
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        ruleta.lista.push(id);

        return;
    }

    vueltas.value += 3;
    girando.value = true;
    espera = setTimeout(() => {
        girando.value = false;
        ruleta.lista.push(id);
    }, DURACION);
}

function quitar(id) {
    ruleta.lista = ruleta.lista.filter((otro) => otro !== id);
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
                        :class="{ salido: posicion !== ruleta.parada && ruleta.lista.includes(id) }"
                        :style="{ transform: `rotate(${(posicion + 0.5) * GRADOS}deg) translateY(-86px)` }"
                    >
                        {{ nombreCorto(buscarEjercicio(id).nombre) }}
                    </span>
                </div>
                <button type="button" class="girar" :disabled="girando || !quedan" @click="tirar">Girar</button>
            </div>
            <p v-if="!quedan" class="ayuda lleno" role="status">
                Ya tienes todos los de {{ ZONAS[ruleta.zona].nombre }}. Cambia de zona o quita alguno.
            </p>

            <section class="tarjeta" aria-live="polite" :aria-busy="girando">
                <div class="cabecera">
                    <h2>Tu combo</h2>
                    <span v-if="combo.length" class="ayuda">{{ combo.length }} {{ combo.length === 1 ? 'ejercicio' : 'ejercicios' }}</span>
                </div>
                <p v-if="!combo.length" class="ayuda">Gira la rueda: cada tirada añade aquí un ejercicio.</p>
                <ol v-else>
                    <li v-for="(uno, posicion) in combo" :key="uno.id" :class="{ unido: uno.pareja && posicion % 2 }">
                        <span class="numero">{{ posicion + 1 }}</span>
                        <div class="datos">
                            <span class="nombre">{{ uno.ejercicio.nombre }}</span>
                            <span class="detalle">
                                <span class="ayuda">{{ textoPeso(uno) }}</span>
                                <Tecnica v-if="uno.pareja">Superserie</Tecnica>
                                <Tecnica v-if="uno.dropset">Dropset</Tecnica>
                            </span>
                        </div>
                        <button type="button" :aria-label="`Quitar ${uno.ejercicio.nombre}`" @click="quitar(uno.id)">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true">
                                <path d="M6 6l12 12M18 6L6 18" />
                            </svg>
                        </button>
                    </li>
                </ol>
                <p v-if="faltaDropset" class="ayuda">Sin dropset: ninguno lleva peso.</p>
            </section>

            <button type="button" class="boton" :disabled="girando || !combo.length" @click="empezar">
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

/* Los que ya están en la lista: siguen en la rueda para llenarla, pero no pueden tocar */
.rueda .salido {
    opacity: 0.35;
}

.lleno {
    text-align: center;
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
    position: relative;
    display: flex;
    gap: 8px;
    padding: 10px 40px 10px 0;
    border-top: 1px solid #222226;
}

/* El segundo de una superserie va pegado al primero, para que se vea que son pareja */
.unido {
    padding-top: 0;
    border-top: 0;
}

/* La cruz, arriba a la derecha. Mide 44 px para acertar con el dedo */
li button {
    position: absolute;
    top: 0;
    right: -12px;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 44px;
    height: 44px;
    color: #a3a3a8;
}

.unido button {
    top: -10px;
}

.numero {
    flex: none;
    width: 16px;
    font-family: var(--fuente-titulos);
    font-size: 18px;
    font-weight: 700;
    line-height: 1.1;
    color: var(--acento);
}

.datos {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 5px;
    min-width: 0;
}

.nombre {
    font-size: 14px;
    font-weight: 600;
    line-height: 1.3;
}

.detalle {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 6px;
}

@media (prefers-reduced-motion: reduce) {
    .rueda,
    .interruptor::after {
        transition: none;
    }
}
</style>
