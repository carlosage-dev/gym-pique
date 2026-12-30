<script setup>
import { numero } from '../kcal';

defineProps({
    alimento: { type: Object, required: true },
    // Ya está en la comida
    puesto: { type: Boolean, default: false },
});

const emit = defineEmits(['elegir']);
</script>

<template>
    <li>
        <button type="button" :disabled="puesto" @click="emit('elegir')">
            <span class="texto">
                <span class="nombre">
                    {{ alimento.nombre }}
                    <span v-if="alimento.preparacion || alimento.marca" class="detalle">{{ alimento.preparacion ?? alimento.marca }}</span>
                </span>
                <span class="valores">
                    <b>{{ numero(alimento.kcal) }} kcal</b> · P {{ numero(alimento.proteinas, 1) }} · H {{ numero(alimento.hidratos, 1) }} · G
                    {{ numero(alimento.grasas, 1) }} <span class="cada">/ 100 g</span>
                </span>
            </span>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" role="img" :aria-label="puesto ? 'Ya está en la comida' : 'Añadir'">
                <path :d="puesto ? 'M5 13l4 4L19 7' : 'M12 5v14M5 12h14'" />
            </svg>
        </button>
    </li>
</template>

<style scoped>
li {
    border-bottom: 1px solid #222226;
}

li:last-child {
    border-bottom: 0;
}

button {
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    padding: 10px 0;
    text-align: left;
    cursor: pointer;
}

button:disabled {
    cursor: default;
    opacity: 0.55;
}

.texto {
    flex: 1;
    min-width: 0;
}

.nombre {
    display: block;
    font-size: 14px;
    font-weight: 600;
    overflow-wrap: anywhere;
}

.detalle {
    font-weight: 400;
    color: var(--acento);
}

.valores {
    display: block;
    margin-top: 2px;
    font-size: 12px;
    font-variant-numeric: tabular-nums;
    color: #a3a3a8;
}

.valores b {
    font-weight: 600;
    color: #f5f5f2;
}

.cada {
    white-space: nowrap;
}

svg {
    flex: none;
    color: var(--acento);
}
</style>
