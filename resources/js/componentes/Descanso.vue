<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { entreno } from '../entreno';
import { duracion } from '../fechas';

const ahora = ref(Date.now());
let reloj;

// Se compara con la hora de fin, no se restan segundos: así va bien
// aunque el móvil se bloquee y pause la página
onMounted(() => {
    reloj = setInterval(() => {
        ahora.value = Date.now();
    }, 250);
});
onUnmounted(() => clearInterval(reloj));

const queda = computed(() => {
    const { fin, duracion: total } = entreno.descanso;

    return fin === null ? 0 : Math.min(total, fin - ahora.value);
});

function ajustar(segundos) {
    const { descanso } = entreno;

    descanso.fin += segundos * 1000;
    // Al alargarlo, la barra vuelve a estar llena
    descanso.duracion = Math.max(descanso.duracion, descanso.fin - Date.now());
}

function saltar() {
    entreno.descanso.fin = null;
}
</script>

<template>
    <div v-if="queda > 0" class="barra-fija" role="timer" :aria-label="entreno.descanso.titulo">
        <span class="linea" :style="{ width: `${(queda / entreno.descanso.duracion) * 100}%` }" />
        <span class="texto">
            <span class="rotulo">{{ entreno.descanso.titulo }}</span>
            <span class="tiempo">{{ duracion(Math.ceil(queda / 1000)) }}</span>
        </span>
        <button type="button" aria-label="Quitar 15 segundos" @click="ajustar(-15)">−15</button>
        <button type="button" aria-label="Añadir 15 segundos" @click="ajustar(15)">+15</button>
        <button type="button" @click="saltar">Saltar</button>
    </div>
</template>

<style scoped>
.texto {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-width: 0;
}

.rotulo {
    font-size: 10px;
}

.tiempo {
    font-family: var(--fuente-titulos);
    font-size: 30px;
    font-weight: 800;
    line-height: 1;
    font-variant-numeric: tabular-nums;
}

button {
    height: 44px;
    padding: 0 12px;
    border-radius: 10px;
    background: #2e2e33;
    font-size: 13px;
    font-weight: 700;
    cursor: pointer;
}

.linea {
    position: absolute;
    top: 0;
    left: 0;
    height: 3px;
    background: var(--acento);
}
</style>
