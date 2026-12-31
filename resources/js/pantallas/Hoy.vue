<script setup>
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import { mensajeDe } from '../api';
import { buscarEjercicio, cargarCatalogo } from '../catalogo';
import BotonLata from '../componentes/BotonLata.vue';
import Carga from '../componentes/Carga.vue';
import Circulo from '../componentes/Circulo.vue';
import Quitados from '../componentes/Quitados.vue';
import QuitarDeHoy from '../componentes/QuitarDeHoy.vue';
import Racha from '../componentes/Racha.vue';
import SubirPeso from '../componentes/SubirPeso.vue';
import {
    ajustar,
    cargarEntreno,
    diaDeHoy,
    entreno,
    estaHecho,
    estaTerminado,
    kilos,
    pesoDe,
    pesoRecomendado,
    planDeHoy,
    resumenSeries,
    seriesDeHoy,
    terminarEntreno,
} from '../entreno';
import { DIAS, fechaDeHoy } from '../fechas';
import { cargarRutina, diaDe, estaEnDia, planificarPeso, rutina, tituloDia } from '../rutina';
import { iniciales } from '../sesion';

const ACCESOS = [
    { ruta: '/ruleta', nombre: 'Ruleta', icono: 'M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4' },
    { ruta: '/crono', nombre: 'Crono', icono: 'M4 13a8 8 0 1 0 16 0a8 8 0 1 0-16 0M12 9v4l3 2M9 2h6' },
];

const router = useRouter();
const error = ref('');

const dia = computed(() => diaDeHoy());
const plan = computed(() => planDeHoy());
const hechos = computed(() => plan.value.filter(estaHecho).length);
const nombreDia = computed(() => DIAS[dia.value - 1].nombre);
const titulo = computed(() => (diaDe(dia.value).ejercicios.length ? tituloDia(dia.value) : 'Entreno libre'));

// Ha pasado de medianoche y sigue con el entreno que empezó ayer
const vieneDeAyer = computed(() => entreno.fecha !== null && entreno.fecha !== fechaDeHoy());

const textoBoton = computed(() => {
    if (estaTerminado() || hechos.value === plan.value.length) {
        return 'Ver entreno';
    }

    return entreno.series.length ? 'Seguir entreno' : 'Empezar entreno';
});

// Al lado de cada ejercicio: lo que ha hecho o, si aún no lo ha terminado, lo que le toca
function detalle(uno) {
    if (estaHecho(uno)) {
        return resumenSeries(seriesDeHoy(uno.ejercicio_id));
    }

    const objetivo = `${uno.series_objetivo}×${uno.repeticiones_objetivo}`;

    return pesoDe(uno) > 0 ? `${objetivo} · ${kilos(pesoDe(uno))}` : objetivo;
}

async function intentar(accion) {
    error.value = '';

    try {
        await accion();
    } catch (fallo) {
        error.value = mensajeDe(fallo);
    }
}

// Si no es de la rutina de hoy (añadido o de la ruleta), el peso nuevo vale solo para hoy
function subirPeso(uno, peso) {
    if (estaEnDia(dia.value, uno.ejercicio_id)) {
        intentar(() => planificarPeso(dia.value, uno.ejercicio_id, peso));
    } else {
        ajustar(uno.ejercicio_id, { peso_objetivo: peso });
    }
}

function abrir(uno) {
    entreno.abierto = uno.ejercicio_id;
    router.push('/entreno');
}

// Al marcar o quitar uno: si los que quedan ya están hechos, el entreno se da por terminado
function revisar() {
    if (plan.value.length && plan.value.every(estaHecho)) {
        intentar(terminarEntreno);
    }
}

function terminarElDeAyer() {
    intentar(async () => {
        await terminarEntreno();
        await cargarEntreno();
    });
}
</script>

<template>
    <div class="pantalla">
        <header>
            <span class="marca">Pique</span>
            <div class="derecha">
                <RouterLink to="/pique"><Racha /></RouterLink>
                <RouterLink to="/perfil" class="avatar" aria-label="Perfil y ajustes">{{ iniciales }}</RouterLink>
            </div>
        </header>

        <Carga :tareas="[cargarCatalogo, cargarRutina, cargarEntreno]">
            <section v-if="vieneDeAyer" class="tarjeta">
                <p class="texto">Sigues con el entreno del {{ nombreDia.toLowerCase() }}. Cuando lo termines, pasarás al día de hoy.</p>
                <button type="button" class="boton secundario" @click="terminarElDeAyer">Terminar ya</button>
            </section>

            <section v-if="plan.length" class="tarjeta">
                <div class="cabecera">
                    <span class="rotulo">{{ vieneDeAyer ? 'En curso' : 'Hoy' }} · {{ nombreDia }}</span>
                    <span class="ayuda">{{ estaTerminado() ? 'Terminado · ' : '' }}{{ hechos }}/{{ plan.length }} hechos</span>
                </div>
                <h1>{{ titulo }}</h1>
                <div class="barra"><span :style="{ width: `${(hechos / plan.length) * 100}%` }" /></div>

                <ul>
                    <li v-for="uno in plan" :key="uno.ejercicio_id" :class="{ hecho: estaHecho(uno) }">
                        <Circulo
                            :plan="uno"
                            :nombre="buscarEjercicio(uno.ejercicio_id).nombre"
                            @hecho="revisar"
                            @abrir="abrir(uno)"
                            @error="(mensaje) => (error = mensaje)"
                        />
                        <RouterLink to="/entreno" @click="entreno.abierto = uno.ejercicio_id">
                            <span class="nombre">{{ buscarEjercicio(uno.ejercicio_id).nombre }}</span>
                            <span class="ayuda">{{ detalle(uno) }}</span>
                        </RouterLink>
                        <SubirPeso
                            v-if="!estaHecho(uno) && pesoRecomendado(uno)"
                            :peso="pesoRecomendado(uno)"
                            :al-subir="(peso) => subirPeso(uno, peso)"
                        />
                        <QuitarDeHoy
                            v-if="!estaHecho(uno)"
                            :plan="uno"
                            :nombre="buscarEjercicio(uno.ejercicio_id).nombre"
                            @quitado="revisar"
                        />
                    </li>
                </ul>

                <RouterLink to="/entreno" class="boton">{{ textoBoton }}</RouterLink>
            </section>

            <section v-else-if="rutina.dias.length" class="tarjeta">
                <span class="rotulo">Hoy · {{ nombreDia }}</span>
                <h1>Descanso</h1>
                <p class="texto">El músculo crece cuando descansa. Si te apetece entrenar, elige un ejercicio.</p>
                <RouterLink to="/ejercicios?para=hoy" class="boton secundario">Entrenar por libre</RouterLink>
            </section>

            <section v-else class="tarjeta">
                <h1>Monta tu rutina</h1>
                <p class="texto">Elige qué ejercicios haces cada día y aquí verás lo que te toca.</p>
                <RouterLink to="/rutina" class="boton">Crear mi rutina</RouterLink>
            </section>

            <Quitados />

            <p v-if="error" class="error" role="alert">{{ error }}</p>

            <div class="accesos">
                <RouterLink v-for="acceso in ACCESOS" :key="acceso.ruta" :to="acceso.ruta">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                        <path :d="acceso.icono" />
                    </svg>
                    {{ acceso.nombre }}
                </RouterLink>
            </div>
            <BotonLata />
        </Carga>
    </div>
</template>

<style scoped>
header,
.cabecera {
    display: flex;
    align-items: center;
    justify-content: space-between;
}

.derecha {
    display: flex;
    align-items: center;
    gap: 12px;
}

.marca {
    font-family: var(--fuente-titulos);
    font-size: 32px;
    font-style: italic;
    font-weight: 800;
    text-transform: uppercase;
    color: var(--acento);
}

h1 {
    line-height: 1;
}

.barra {
    height: 6px;
    overflow: hidden;
    border-radius: 3px;
    background: #2a2a2f;
}

.barra span {
    display: block;
    height: 100%;
    background: var(--acento);
}

li {
    display: flex;
    align-items: center;
    gap: 4px;
    border-bottom: 1px solid #222226;
}

li a {
    display: flex;
    flex: 1;
    flex-direction: column;
    justify-content: center;
    gap: 2px;
    min-width: 0;
    min-height: 56px;
    padding: 6px 0;
}

.nombre {
    font-size: 14px;
    font-weight: 600;
}

.hecho .nombre {
    color: #a3a3a8;
}

li .ayuda {
    font-variant-numeric: tabular-nums;
}

.accesos {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
}

.accesos a {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 10px 14px;
    border-radius: 14px;
    background: #161618;
    font-family: var(--fuente-titulos);
    font-size: 16px;
    font-weight: 700;
    text-transform: uppercase;
}

.accesos svg {
    color: var(--acento);
}

.texto {
    font-size: 14px;
    line-height: 1.5;
    color: #e6e6e2;
}
</style>
