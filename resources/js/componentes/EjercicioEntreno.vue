<script setup>
import { computed, reactive, ref, watch } from 'vue';
import { mensajeDe } from '../api';
import { buscarEjercicio } from '../catalogo';
import {
    ajustar,
    borrarSerie,
    diaDeHoy,
    entreno,
    estaHecho,
    guardarSerie,
    kilos,
    pesoRecomendado,
    resumenSeries,
    seriesAnteriores,
    seriesDeHoy,
} from '../entreno';
import { estaEnDia, planificarPeso } from '../rutina';
import Contador from './Contador.vue';
import SubirPeso from './SubirPeso.vue';

const props = defineProps({
    plan: { type: Object, required: true },
    abierto: { type: Boolean, default: false },
});

const emit = defineEmits(['abrir', 'hecha']);

const ejercicio = computed(() => buscarEjercicio(props.plan.ejercicio_id));
const hechas = computed(() => seriesDeHoy(props.plan.ejercicio_id));
const anteriores = computed(() => seriesAnteriores(props.plan.ejercicio_id));
const hecho = computed(() => estaHecho(props.plan));
const recomendado = computed(() => (hechas.value.length ? null : pesoRecomendado(props.plan)));

const nueva = reactive({ peso_kg: '', repeticiones: '' });
const guardando = ref(false);
const error = ref('');

// Lo previsto para cada serie: lo planificado en la rutina o, si no hay peso, lo de la última vez
function previsto(numero) {
    const { peso_objetivo, repeticiones_objetivo } = props.plan;

    if (peso_objetivo !== null) {
        return { peso_kg: peso_objetivo, repeticiones: repeticiones_objetivo };
    }

    return (
        anteriores.value[numero] ?? {
            peso_kg: ejercicio.value.material === 'sin_maquina' ? 0 : '',
            repeticiones: repeticiones_objetivo,
        }
    );
}

// Con qué se rellena la siguiente serie
function propuesta() {
    const numero = hechas.value.length;
    const previa = hechas.value[numero - 1];
    const siguiente = previsto(numero);

    // Si en la serie anterior cambió el peso previsto, se sigue con el nuevo
    if (previa && (siguiente.peso_kg === '' || previa.peso_kg !== previsto(numero - 1).peso_kg)) {
        return previa;
    }

    return siguiente;
}

// Cada vez que se guarda o se borra una serie, o cambia el peso planificado, se prepara la siguiente
watch(
    () => [hechas.value.length, props.plan.peso_objetivo],
    () => {
        const { peso_kg, repeticiones } = propuesta();

        Object.assign(nueva, { peso_kg, repeticiones });
    },
    { immediate: true },
);

async function intentar(accion) {
    error.value = '';
    guardando.value = true;

    try {
        await accion();
    } catch (fallo) {
        error.value = mensajeDe(fallo);
    } finally {
        guardando.value = false;
    }
}

// Las series y el descanso se cambian solo para hoy: la rutina se queda igual
const series = computed({
    get: () => props.plan.series_objetivo,
    set: (cantidad) => {
        ajustar(props.plan.ejercicio_id, { series_objetivo: cantidad });
        // Al bajar hasta las que ya lleva, queda hecho: que no se cierre mientras lo toca
        entreno.abierto = props.plan.ejercicio_id;
    },
});

const descanso = computed({
    get: () => props.plan.descanso_objetivo,
    set: (segundos) => ajustar(props.plan.ejercicio_id, { descanso_objetivo: segundos }),
});

function subirPeso(peso) {
    if (estaEnDia(diaDeHoy(), props.plan.ejercicio_id)) {
        intentar(() => planificarPeso(diaDeHoy(), props.plan.ejercicio_id, peso));
    } else {
        nueva.peso_kg = peso;
    }
}

function guardar() {
    intentar(async () => {
        await guardarSerie({ ejercicio_id: props.plan.ejercicio_id, ...nueva });
        emit('hecha');
    });
}
</script>

<template>
    <section class="tarjeta" :class="{ hecho }">
        <div class="cabecera">
            <button type="button" class="titulo" :aria-expanded="abierto" @click="emit('abrir')">
                <span class="marca" aria-hidden="true">
                    <svg v-if="hecho" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5">
                        <path d="M5 12l5 5 9-10" />
                    </svg>
                </span>
                <span class="nombre">{{ ejercicio.nombre }}</span>
                <span class="ayuda">{{ hechas.length }}/{{ plan.series_objetivo }} series</span>
            </button>
            <SubirPeso v-if="recomendado" :peso="recomendado" :al-subir="subirPeso" />
        </div>

        <template v-if="abierto">
            <p class="ayuda">
                Objetivo: {{ plan.series_objetivo }}×{{ plan.repeticiones_objetivo }}
                <template v-if="plan.peso_objetivo"> · {{ kilos(plan.peso_objetivo) }}</template>
                <template v-if="anteriores.length"> · Última vez: {{ resumenSeries(anteriores) }}</template>
            </p>

            <ol v-if="hechas.length">
                <li v-for="(serie, indice) in hechas" :key="serie.id">
                    <span class="numero">{{ indice + 1 }}</span>
                    <span class="datos">
                        <template v-if="serie.peso_kg > 0">{{ kilos(serie.peso_kg) }} × </template>{{ serie.repeticiones }} repes
                    </span>
                    <button
                        type="button"
                        :disabled="guardando"
                        :aria-label="`Borrar la serie ${indice + 1}`"
                        @click="intentar(() => borrarSerie(serie.id))"
                    >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
                            <path d="M6 6l12 12M18 6L6 18" />
                        </svg>
                    </button>
                </li>
            </ol>

            <form @submit.prevent="guardar">
                <div class="contadores">
                    <Contador v-model="nueva.peso_kg" etiqueta="Peso (kg)" :paso="2.5" />
                    <Contador v-model="nueva.repeticiones" etiqueta="Repeticiones" :min="1" />
                </div>
                <div class="contadores">
                    <Contador v-model="series" etiqueta="Series de hoy" solo-botones :min="Math.max(1, hechas.length)" :max="20" />
                    <Contador v-model="descanso" etiqueta="Descanso entre series" tiempo :paso="15" :max="600" />
                </div>
                <p v-if="error" class="error" role="alert">{{ error }}</p>
                <button class="boton" :class="{ secundario: hecho }" :disabled="guardando">
                    {{ hecho ? 'Añadir otra serie' : `Serie ${hechas.length + 1} hecha` }}
                </button>
                <RouterLink :to="`/ejercicios/${plan.ejercicio_id}`" class="tecnica">Técnica y vídeo</RouterLink>
            </form>
        </template>
    </section>
</template>

<style scoped>
.cabecera {
    display: flex;
    align-items: center;
    gap: 12px;
}

.titulo {
    display: flex;
    flex: 1;
    align-items: center;
    gap: 12px;
    min-width: 0;
    min-height: 28px;
    text-align: left;
    cursor: pointer;
}

.marca {
    display: flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: 22px;
    height: 22px;
    border: 2px solid #3a3a40;
    border-radius: 50%;
}

.hecho .marca {
    border-color: var(--acento);
    background: var(--acento);
    color: #0b0b0c;
}

.nombre {
    flex: 1;
    font-size: 15px;
    font-weight: 600;
}

.hecho .nombre {
    color: #a3a3a8;
}

li {
    display: flex;
    align-items: center;
    gap: 12px;
    border-bottom: 1px solid #222226;
}

.numero {
    width: 14px;
    font-family: var(--fuente-titulos);
    font-size: 17px;
    font-weight: 800;
    color: var(--acento);
}

.datos {
    flex: 1;
    font-size: 14px;
    font-variant-numeric: tabular-nums;
}

li button {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    color: #a3a3a8;
    cursor: pointer;
}

form {
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.contadores {
    display: flex;
    gap: 10px;
}

.tecnica {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 44px;
    border: 1px solid #2e2e33;
    border-radius: 10px;
    font-size: 13px;
    font-weight: 600;
}
</style>
