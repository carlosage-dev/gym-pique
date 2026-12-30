<script setup>
import { ref } from 'vue';

const props = defineProps({
    // Funciones que piden los datos que necesita la pantalla
    tareas: { type: Array, required: true },
});

const lista = ref(false);
const fallo = ref(false);

async function cargar() {
    fallo.value = false;

    try {
        // Se piden todos a la vez y se espera al último
        await Promise.all(props.tareas.map((tarea) => tarea()));
        lista.value = true;
    } catch {
        fallo.value = true;
    }
}

cargar();
</script>

<template>
    <slot v-if="lista" />

    <div v-else-if="fallo" class="tarjeta">
        <p class="ayuda">No se han podido cargar los datos. Revisa la conexión.</p>
        <button type="button" @click="cargar">Reintentar</button>
    </div>

    <p v-else class="tarjeta ayuda">Cargando…</p>
</template>

<style scoped>
button {
    align-self: flex-start;
    font-weight: 700;
    color: var(--acento);
    cursor: pointer;
}
</style>
