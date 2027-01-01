<script setup>
import { ref } from 'vue';
import { mensajeDe } from '../api';
import { desmarcarHecho, entreno, estaHecho, marcadasDe, marcarHecho, seriesQueFaltan } from '../entreno';

const props = defineProps({
    plan: { type: Object, required: true },
    nombre: { type: String, required: true },
    // Lo que hay escrito en los contadores, para usarlo en la próxima serie
    escrito: { type: Object, default: null },
});

// abrir: hace falta ver el ejercicio (falta el peso, o las series se apuntaron una a una)
const emit = defineEmits(['hecho', 'abrir', 'error']);

const guardando = ref(false);

function pulsar() {
    const hecho = estaHecho(props.plan);
    const series = seriesQueFaltan(props.plan, props.escrito);

    if (hecho && !marcadasDe(props.plan).length) {
        emit('abrir');

        return;
    }

    if (!hecho && series.some((serie) => serie.peso_kg === '')) {
        entreno.faltaPeso = props.plan.ejercicio_id;
        emit('abrir');

        return;
    }

    emit('error', '');

    try {
        if (hecho) {
            desmarcarHecho(props.plan);
        } else {
            marcarHecho(props.plan, series);
            emit('hecho');
        }
    } catch (error) {
        emit('error', mensajeDe(error));
    }

    // Se guarda al momento, así que dos toques sin querer lo marcarían y lo desmarcarían
    guardando.value = true;
    setTimeout(() => (guardando.value = false), 500);
}
</script>

<template>
    <button
        type="button"
        class="circulo"
        :class="{ hecho: estaHecho(plan) }"
        :aria-pressed="estaHecho(plan)"
        :aria-label="`${nombre}: hecho`"
        :disabled="guardando"
        @click="pulsar"
    >
        <span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" aria-hidden="true">
                <path d="M5 12l5 5 9-10" />
            </svg>
        </span>
    </button>
</template>

<style scoped>
/* El botón mide 44 px para acertar con el dedo, aunque el círculo sea más pequeño */
.circulo {
    display: flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: 44px;
    height: 44px;
    margin-left: -9px;
    cursor: pointer;
}

span {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 26px;
    height: 26px;
    border: 2px solid #55555c;
    border-radius: 50%;
    color: transparent;
    transition:
        background 0.15s,
        transform 0.15s;
}

.circulo:active span {
    transform: scale(0.88);
}

.hecho span {
    border-color: var(--acento);
    background: var(--acento);
    color: #0b0b0c;
}
</style>
