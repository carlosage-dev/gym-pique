<script setup>
import { computed, ref, watch } from 'vue';
import { conexion } from '../conexion';

const props = defineProps({
    // Funciones que piden los datos que necesita la pantalla
    tareas: { type: Array, required: true },
});

const lista = ref(false);
// '', 'conexion' (no se ha podido llegar al servidor) u 'otro'
const fallo = ref('');

async function cargar() {
    fallo.value = '';

    try {
        // Se piden todos a la vez y se espera al último
        await Promise.all(props.tareas.map((tarea) => tarea()));
        lista.value = true;
    } catch (error) {
        fallo.value = error.sinConexion ? 'conexion' : 'otro';
    }
}

cargar();

const texto = computed(() => {
    if (fallo.value === 'otro') {
        return 'No se han podido cargar los datos.';
    }

    return {
        red: 'Esto necesita conexión. En cuanto vuelva, se cargará solo.',
        dormido: 'El servidor se está despertando, tarda un minuto. Se cargará solo.',
        caido: 'El servidor no contesta. En cuanto vuelva, se cargará solo.',
    }[conexion.motivo];
});

// En cuanto vuelve la conexión, se carga sola
watch(
    () => conexion.hay,
    (hay) => hay && fallo.value && cargar(),
);
</script>

<template>
    <slot v-if="lista" />

    <div v-else-if="fallo" class="tarjeta">
        <p class="ayuda">{{ texto }}</p>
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
