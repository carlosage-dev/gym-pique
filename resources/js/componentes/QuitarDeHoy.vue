<script setup>
import { computed, ref } from 'vue';
import { diaDeHoy, quitarDeHoy, seriesDeHoy } from '../entreno';
import { estaEnDia } from '../rutina';
import Aviso from './Aviso.vue';

const props = defineProps({
    plan: { type: Object, required: true },
    nombre: { type: String, required: true },
});

const emit = defineEmits(['quitado']);

const aviso = ref(null);

const hechas = computed(() => seriesDeHoy(props.plan.ejercicio_id).length);
const enRutina = computed(() => estaEnDia(diaDeHoy(), props.plan.ejercicio_id));

function quitar() {
    aviso.value.cerrar();
    quitarDeHoy(props.plan.ejercicio_id);
    emit('quitado');
}
</script>

<template>
    <button type="button" class="cruz" :aria-label="`Quitar ${nombre} de hoy`" @click="aviso.abrir()">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
        </svg>
    </button>

    <Aviso ref="aviso" :titulo="`¿Quitar ${nombre} de hoy?`">
        <p v-if="hechas">
            Se {{ hechas === 1 ? 'guarda la serie' : `guardan las ${hechas} series` }} que llevas y se da por acabado.
        </p>
        <p v-else>Se quita solo de la lista de hoy.</p>
        <p v-if="enRutina">En tu rutina seguirá igual.</p>

        <button type="button" class="boton" @click="quitar">{{ hechas ? 'Dejarlo aquí' : 'Quitar de hoy' }}</button>
        <button type="button" class="boton secundario" @click="aviso.cerrar()">Cancelar</button>
    </Aviso>
</template>

<style scoped>
.cruz {
    display: flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 44px;
    margin-right: -12px;
    color: #8c8c92;
    cursor: pointer;
}
</style>
