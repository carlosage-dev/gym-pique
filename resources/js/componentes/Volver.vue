<script setup>
import { useRouter } from 'vue-router';

const props = defineProps({
    // Adónde ir si no hay pantalla anterior (por ejemplo, al abrir un enlace directo)
    a: { type: String, required: true },
    // Con una cruz en lugar de la flecha
    cerrar: { type: Boolean, default: false },
});

const router = useRouter();

function volver() {
    // vue-router guarda aquí la pantalla de la app de la que vienes
    if (window.history.state?.back) {
        router.back();
    } else {
        router.push(props.a);
    }
}
</script>

<template>
    <button type="button" class="volver" :aria-label="cerrar ? 'Cerrar' : 'Volver'" @click="volver">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true">
            <path :d="cerrar ? 'M6 6l12 12M18 6L6 18' : 'M15 6l-6 6 6 6'" />
        </svg>
    </button>
</template>

<style scoped>
button {
    cursor: pointer;
}
</style>
