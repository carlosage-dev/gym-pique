<script setup>
import { computed, ref } from 'vue';
import { diaDeHoy, quitarDeHoy, seriesDeHoy } from '../entreno';
import { estaEnDia } from '../rutina';

const props = defineProps({
    plan: { type: Object, required: true },
    nombre: { type: String, required: true },
});

const emit = defineEmits(['quitado']);

// La etiqueta <dialog> del HTML: showModal() la abre encima de todo y close() la cierra
const aviso = ref(null);

const hechas = computed(() => seriesDeHoy(props.plan.ejercicio_id).length);
const enRutina = computed(() => estaEnDia(diaDeHoy(), props.plan.ejercicio_id));

function quitar() {
    aviso.value.close();
    quitarDeHoy(props.plan.ejercicio_id);
    emit('quitado');
}
</script>

<template>
    <button type="button" class="cruz" :aria-label="`Quitar ${nombre} de hoy`" @click="aviso.showModal()">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
        </svg>
    </button>

    <!-- Al pulsar fuera del cuadro, el clic llega al propio dialog: se cierra sin hacer nada -->
    <dialog ref="aviso" :aria-label="`Quitar ${nombre} de hoy`" @click.self="aviso.close()">
        <div class="cuadro">
            <h2>¿Quitar {{ nombre }} de hoy?</h2>
            <p v-if="hechas">
                Se {{ hechas === 1 ? 'guarda la serie' : `guardan las ${hechas} series` }} que llevas y se da por acabado.
            </p>
            <p v-else>Se quita solo de la lista de hoy.</p>
            <p v-if="enRutina">En tu rutina seguirá igual.</p>

            <button type="button" class="boton" @click="quitar">{{ hechas ? 'Dejarlo aquí' : 'Quitar de hoy' }}</button>
            <button type="button" class="boton secundario" @click="aviso.close()">Cancelar</button>
        </div>
    </dialog>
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

dialog {
    width: calc(100% - 32px);
    max-width: 360px;
    margin: auto;
    border: 1px solid #2e2e33;
    border-radius: 18px;
    background: #161618;
    color: #f5f5f2;
}

dialog::backdrop {
    background: rgb(0 0 0 / 70%);
}

.cuadro {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 20px;
}

h2 {
    font-family: var(--fuente-titulos);
    font-size: 24px;
    font-weight: 700;
    line-height: 1.1;
    text-transform: uppercase;
}

p {
    font-size: 14px;
    line-height: 1.45;
    color: #c9c9ce;
}

.boton:first-of-type {
    margin-top: 6px;
}
</style>
