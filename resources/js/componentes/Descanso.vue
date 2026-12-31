<script setup>
import { computed } from 'vue';
import { entreno, pararDescanso } from '../entreno';
import { duracion } from '../fechas';
import { alargar, estaParada, quedaDe, seguir } from '../reloj';

const queda = computed(() => quedaDe(entreno.descanso));
const enPausa = computed(() => entreno.descanso.pausa !== null);
</script>

<template>
    <div v-if="!estaParada(entreno.descanso)" class="barra-fija" role="timer" :aria-label="entreno.descanso.titulo">
        <span class="linea" :style="{ width: `${(queda / entreno.descanso.duracion) * 100}%` }" />
        <RouterLink to="/crono?modo=descanso" class="texto">
            <span class="rotulo">{{ entreno.descanso.titulo }}</span>
            <span class="tiempo">{{ duracion(Math.ceil(queda / 1000)) }}</span>
        </RouterLink>
        <button v-if="enPausa" type="button" @click="seguir(entreno.descanso)">Seguir</button>
        <template v-else>
            <button type="button" aria-label="Quitar 15 segundos" @click="alargar(entreno.descanso, -15)">−15</button>
            <button type="button" aria-label="Añadir 15 segundos" @click="alargar(entreno.descanso, 15)">+15</button>
        </template>
        <button type="button" @click="pararDescanso">Saltar</button>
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
