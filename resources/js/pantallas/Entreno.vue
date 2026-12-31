<script setup>
import { computed, nextTick, ref } from 'vue';
import { useRouter } from 'vue-router';
import { mensajeDe } from '../api';
import { cargarCatalogo } from '../catalogo';
import Carga from '../componentes/Carga.vue';
import Campana from '../componentes/Campana.vue';
import Descanso from '../componentes/Descanso.vue';
import EjercicioEntreno from '../componentes/EjercicioEntreno.vue';
import Quitados from '../componentes/Quitados.vue';
import {
    cargarEntreno,
    diaDeHoy,
    empezarDescanso,
    entreno,
    estaHecho,
    estaTerminado,
    kilos,
    pararDescanso,
    parejaDe,
    planDeHoy,
    terminarEntreno,
    tocaDropset,
} from '../entreno';
import { cargarRutina, diaDe, tituloDia } from '../rutina';

const router = useRouter();
const error = ref('');

const plan = computed(() => planDeHoy());
const hechos = computed(() => plan.value.filter(estaHecho).length);
const volumen = computed(() => entreno.series.reduce((total, serie) => total + serie.peso_kg * serie.repeticiones, 0));
const titulo = computed(() => (diaDe(diaDeHoy()).ejercicios.length ? tituloDia(diaDeHoy()) : 'Entreno libre'));

// Mientras no elija ninguno, se abre el primero sin terminar
const abierto = computed(() => {
    if (entreno.abierto !== undefined) {
        return entreno.abierto;
    }

    return plan.value.find((uno) => !estaHecho(uno))?.ejercicio_id ?? null;
});

function abrir(id) {
    entreno.abierto = abierto.value === id ? null : id;
}

// Ha apuntado una serie con el botón: empieza el descanso que toque
function serieHecha(actual) {
    // La última serie de un dropset va seguida, también dentro de una superserie
    if (tocaDropset(actual)) {
        pararDescanso();

        return;
    }

    const pareja = parejaDe(actual);
    const pendiente = pareja && !estaHecho(pareja);
    const puesto = (uno) => plan.value.findIndex((otro) => otro.ejercicio_id === uno.ejercicio_id);

    // En una superserie, del primero se pasa al segundo sin parar...
    if (pendiente && puesto(actual) < puesto(pareja)) {
        pararDescanso();
        desplegar(pareja.ejercicio_id);

        return;
    }

    // ...y después del segundo se descansa y se vuelve al primero
    if (pendiente) {
        empezarDescanso('Entre series', actual.descanso_objetivo);
        desplegar(pareja.ejercicio_id);

        return;
    }

    if (!estaHecho(actual)) {
        empezarDescanso('Entre series', actual.descanso_objetivo);

        return;
    }

    empezarDescanso('Entre ejercicios', diaDe(diaDeHoy()).descanso_ejercicios);
    pasarAlSiguiente();
}

// Ha marcado el ejercicio entero con el círculo: va por libre, así que no hay cuenta atrás
function marcado(actual) {
    pararDescanso();

    // Solo se despliega el siguiente si tenía abierto el que acaba de marcar
    if (abierto.value === actual.ejercicio_id || plan.value.every(estaHecho)) {
        pasarAlSiguiente();
    }
}

// Si lo que queda en la lista ya está hecho, el entreno se da por terminado
function quitado() {
    if (plan.value.length && plan.value.every(estaHecho)) {
        pasarAlSiguiente();
    }
}

async function pasarAlSiguiente() {
    const siguiente = plan.value.find((uno) => !estaHecho(uno));

    // No queda ninguno: entreno terminado, y ya no hace falta descansar
    if (!siguiente) {
        pararDescanso();
        entreno.abierto = null;
        await terminar();

        return;
    }

    desplegar(siguiente.ejercicio_id);
}

async function desplegar(id) {
    entreno.abierto = id;

    // Se espera a que se despliegue para llevarlo al centro de la pantalla
    await nextTick();
    document.getElementById(`ejercicio-${id}`)?.scrollIntoView({ block: 'center' });
}

async function terminar() {
    error.value = '';

    try {
        await terminarEntreno();
    } catch (fallo) {
        error.value = mensajeDe(fallo);
    }
}

async function terminarYSalir() {
    await terminar();

    if (!error.value) {
        router.push('/');
    }
}
</script>

<template>
    <div class="pantalla">
        <header>
            <RouterLink to="/" class="volver" aria-label="Volver a Hoy">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true">
                    <path d="M15 6l-6 6 6 6" />
                </svg>
            </RouterLink>
            <h1>Entreno</h1>
            <Campana />
        </header>

        <Carga :tareas="[cargarCatalogo, cargarRutina, cargarEntreno]">
            <div class="resumen">
                <p class="dia">{{ titulo }}</p>
                <p class="ayuda">
                    {{ hechos }}/{{ plan.length }} ejercicios ·
                    {{ entreno.series.length }} {{ entreno.series.length === 1 ? 'serie' : 'series' }}
                    <template v-if="volumen > 0"> · {{ kilos(Math.round(volumen)) }} movidos</template>
                </p>
            </div>

            <EjercicioEntreno
                v-for="uno in plan"
                :id="`ejercicio-${uno.ejercicio_id}`"
                :key="uno.ejercicio_id"
                :plan="uno"
                :abierto="uno.ejercicio_id === abierto"
                @abrir="abrir(uno.ejercicio_id)"
                @hecha="serieHecha(uno)"
                @marcado="marcado(uno)"
                @quitado="quitado"
            />
            <Quitados />

            <p v-if="plan.length && hechos === plan.length" class="fin" role="status">¡Entreno completado!</p>
            <p v-if="!plan.length" class="tarjeta">Hoy no te toca nada. Añade un ejercicio y entrena por libre.</p>

            <RouterLink to="/ejercicios?para=hoy" class="boton secundario">Otro ejercicio</RouterLink>
            <button v-if="entreno.series.length && !estaTerminado()" type="button" class="boton secundario" @click="terminarYSalir">
                Terminar entreno
            </button>
            <p v-if="error" class="error" role="alert">{{ error }}</p>

            <Descanso />
        </Carga>
    </div>
</template>

<style scoped>
header {
    display: flex;
    align-items: center;
    gap: 12px;
}

/* Hueco para que la barra de descanso no tape el final */
.pantalla {
    padding-bottom: 64px;
}

.dia {
    font-family: var(--fuente-titulos);
    font-size: 24px;
    font-weight: 700;
    line-height: 1.1;
    text-transform: uppercase;
}

.fin {
    padding: 8px 0;
    font-family: var(--fuente-titulos);
    font-size: 24px;
    font-style: italic;
    font-weight: 800;
    text-align: center;
    text-transform: uppercase;
    color: var(--acento);
}
</style>
