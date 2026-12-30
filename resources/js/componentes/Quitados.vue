<script setup>
import { computed } from 'vue';
import { buscarEjercicio } from '../catalogo';
import { entreno } from '../entreno';

const nombres = computed(() => entreno.quitados.map((id) => buscarEjercicio(id).nombre).join(', '));

function recuperar() {
    entreno.quitados = [];
    // Vuelve a haber algo pendiente
    entreno.terminado = false;
}
</script>

<template>
    <div v-if="entreno.quitados.length" class="quitados">
        <p class="ayuda">Quitado de hoy: {{ nombres }}</p>
        <button type="button" @click="recuperar">Recuperar</button>
    </div>
</template>

<style scoped>
.quitados {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 0 4px;
}

p {
    flex: 1;
}

button {
    height: 44px;
    font-size: 13px;
    font-weight: 700;
    color: var(--acento);
    cursor: pointer;
}
</style>
