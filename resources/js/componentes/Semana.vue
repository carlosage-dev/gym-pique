<script setup>
import { DIAS } from '../fechas';
import { etiquetaDia, tituloDia } from '../rutina';

defineProps({
    // Números de los días que salen marcados
    elegidos: { type: Array, default: () => [] },
});

// Avisa a la pantalla de qué día se ha pulsado
const emit = defineEmits(['elegir']);
</script>

<template>
    <div class="semana" role="group" aria-label="Días de la semana">
        <button
            v-for="dia in DIAS"
            :key="dia.numero"
            type="button"
            :class="{ elegido: elegidos.includes(dia.numero), descanso: etiquetaDia(dia.numero) === 'DESC' }"
            :aria-pressed="elegidos.includes(dia.numero)"
            :aria-label="`${dia.nombre}: ${tituloDia(dia.numero)}`"
            @click="emit('elegir', dia.numero)"
        >
            <span class="letra">{{ dia.letra }}</span>
            <span class="etiqueta">{{ etiquetaDia(dia.numero) }}</span>
        </button>
    </div>
</template>

<style scoped>
.semana {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    gap: 5px;
}

button {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 3px;
    height: 56px;
    border: 1px solid #26262b;
    border-radius: 12px;
    background: #161618;
    cursor: pointer;
}

.descanso {
    color: #8c8c92;
}

.elegido {
    border-color: var(--acento);
    background: var(--acento);
    color: #0b0b0c;
}

.letra {
    font-family: var(--fuente-titulos);
    font-size: 18px;
    font-weight: 700;
    line-height: 1;
}

.etiqueta {
    font-size: 9px;
    font-weight: 600;
    letter-spacing: 0.02em;
    /* En móviles estrechos no caben los dos músculos seguidos: van uno debajo del otro */
    max-width: 100%;
    line-height: 1.1;
    text-align: center;
}
</style>
