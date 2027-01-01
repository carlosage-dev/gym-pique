<script setup>
import { computed, reactive, ref, watch } from 'vue';
import { mensajeDe } from '../api';
import { buscarEjercicio } from '../catalogo';
import {
    ajustar,
    borrarSeries,
    diaDeHoy,
    entreno,
    estaHecho,
    guardarSeries,
    kilos,
    parejaDe,
    pesoRecomendado,
    propuesta,
    resumenSeries,
    seriesAnteriores,
    seriesDeHoy,
    tocaDropset,
} from '../entreno';
import { estaEnDia, planificarPeso } from '../rutina';
import Circulo from './Circulo.vue';
import Contador from './Contador.vue';
import QuitarDeHoy from './QuitarDeHoy.vue';
import SubirPeso from './SubirPeso.vue';
import Tecnica from './Tecnica.vue';

const props = defineProps({
    plan: { type: Object, required: true },
    abierto: { type: Boolean, default: false },
});

// hecha: ha apuntado una serie. marcado: ha pulsado el círculo. quitado: ha pulsado la cruz
const emit = defineEmits(['abrir', 'hecha', 'marcado', 'quitado']);

const ejercicio = computed(() => buscarEjercicio(props.plan.ejercicio_id));
const hechas = computed(() => seriesDeHoy(props.plan.ejercicio_id));
const anteriores = computed(() => seriesAnteriores(props.plan.ejercicio_id));
const hecho = computed(() => estaHecho(props.plan));
const pareja = computed(() => parejaDe(props.plan));
const recomendado = computed(() => (hechas.value.length ? null : pesoRecomendado(props.plan)));

const nueva = reactive({ peso_kg: '', repeticiones: '' });
const guardando = ref(false);
const error = ref('');

// Cada vez que se guarda o se borra una serie, o cambia el peso planificado, se prepara la siguiente
watch(
    [() => hechas.value.length, () => props.plan.peso_objetivo],
    () => {
        const { peso_kg, repeticiones } = propuesta(props.plan, hechas.value.length, hechas.value.at(-1));

        Object.assign(nueva, { peso_kg, repeticiones });
    },
    { immediate: true },
);

function intentar(accion) {
    error.value = '';

    try {
        accion();
    } catch (fallo) {
        error.value = mensajeDe(fallo);

        return;
    }

    // Se guarda al momento, así que dos toques sin querer apuntarían dos series
    guardando.value = true;
    setTimeout(() => (guardando.value = false), 500);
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
    intentar(() => {
        guardarSeries(props.plan.ejercicio_id, [nueva]);
        emit('hecha');
    });
}
</script>

<template>
    <section class="tarjeta" :class="{ hecho }">
        <div class="cabecera">
            <Circulo
                :plan="plan"
                :nombre="ejercicio.nombre"
                :escrito="nueva"
                @hecho="emit('marcado')"
                @abrir="abierto || emit('abrir')"
                @error="(mensaje) => (error = mensaje)"
            />
            <button type="button" class="titulo" :aria-expanded="abierto" @click="emit('abrir')">
                <span class="nombre">{{ ejercicio.nombre }}</span>
                <span class="ayuda estado">
                    {{ hechas.length }}/{{ plan.series_objetivo }} series
                    <Tecnica v-if="pareja">Superserie</Tecnica>
                    <Tecnica v-if="plan.dropset">Dropset</Tecnica>
                </span>
            </button>
            <SubirPeso v-if="recomendado" :peso="recomendado" :al-subir="subirPeso" />
            <QuitarDeHoy v-if="!hecho" :plan="plan" :nombre="ejercicio.nombre" @quitado="emit('quitado')" />
        </div>

        <p v-if="error && !abierto" class="error" role="alert">{{ error }}</p>

        <template v-if="abierto">
            <p class="ayuda">
                Objetivo: {{ plan.series_objetivo }}×{{ plan.repeticiones_objetivo }}
                <template v-if="plan.peso_objetivo"> · {{ kilos(plan.peso_objetivo) }}</template>
                <template v-if="anteriores.length"> · Última vez: {{ resumenSeries(anteriores) }}</template>
            </p>

            <p v-if="pareja && !hecho" class="ayuda">
                Superserie con {{ buscarEjercicio(pareja.ejercicio_id).nombre }}: una serie de cada uno sin parar y descansas
                después de los dos.
            </p>
            <p v-if="tocaDropset(plan)" class="ayuda">Dropset: baja el peso y sigue sin descansar hasta que no puedas más.</p>
            <p v-else-if="plan.dropset && !hecho" class="ayuda">La última serie es el dropset: con menos peso y sin descansar.</p>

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
                        @click="intentar(() => borrarSeries([serie.id]))"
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
                <p v-if="entreno.faltaPeso === plan.ejercicio_id && nueva.peso_kg === ''" class="error" role="alert">
                    Pon el peso que has usado y vuelve a pulsar el círculo.
                </p>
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
    gap: 4px;
    margin: -8px 0;
}

.titulo {
    display: flex;
    flex: 1;
    flex-direction: column;
    justify-content: center;
    gap: 2px;
    min-width: 0;
    min-height: 44px;
    text-align: left;
    cursor: pointer;
}

.nombre {
    font-size: 15px;
    font-weight: 600;
}

.estado {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 2px 6px;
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
