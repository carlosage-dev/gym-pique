<script setup>
import { MATERIALES } from '../catalogo';

defineProps({
    material: { type: String, required: true },
});
</script>

<template>
    <span class="icono">
        <svg
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            aria-hidden="true"
        >
            <path :d="MATERIALES[material].icono" />
        </svg>
    </span>
</template>

<style scoped>
.icono {
    display: flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: 48px;
    height: 48px;
    border-radius: 12px;
    background: #202024;
    color: var(--acento);
}
</style>
