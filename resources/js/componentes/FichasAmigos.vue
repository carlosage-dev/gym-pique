<script setup>
import { computed } from 'vue';
import { amigoElegido, amigos } from '../amigos';
import { inicialesDe } from '../nombres';
import Llama from './Llama.vue';

const elegido = computed(() => amigoElegido()?.id);

// Al tocar el que ya estaba elegido, te quedas solo con lo tuyo
function elegir(id) {
    amigos.elegido = id === elegido.value ? null : id;
}
</script>

<template>
    <ul v-if="amigos.lista.length" aria-label="Amigos">
        <li v-for="amigo in amigos.lista" :key="amigo.id">
            <button type="button" :aria-pressed="amigo.id === elegido" :class="{ elegido: amigo.id === elegido }" @click="elegir(amigo.id)">
                <span class="iniciales" aria-hidden="true">{{ inicialesDe(amigo.nombre) }}</span>
                <span class="nombre">{{ amigo.nombre }}</span>
                <span class="ayuda racha"><Llama :tamano="13" /> Racha {{ amigo.racha }}</span>
            </button>
        </li>
    </ul>
</template>

<style scoped>
ul {
    display: flex;
    gap: 8px;
    overflow-x: auto;
}

li {
    flex: none;
}

button {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 6px;
    width: 116px;
    padding: 10px;
    border: 1.5px solid #26262b;
    border-radius: 14px;
    background: #161618;
    text-align: left;
    cursor: pointer;
}

.elegido {
    border-color: var(--acento);
}

.iniciales {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    border-radius: 50%;
    background: #2e2e33;
    font-size: 12px;
    font-weight: 700;
}

.nombre {
    width: 100%;
    overflow: hidden;
    font-size: 14px;
    font-weight: 600;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.racha {
    display: flex;
    align-items: center;
    gap: 4px;
}
</style>
