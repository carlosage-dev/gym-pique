<script setup>
import { computed, ref } from 'vue';
import { activarNotificaciones, permiso } from '../avisos';
import { preferencias } from '../crono';
import { esApple, pwa } from '../pwa';

const problema = ref('');

// Se pregunta una sola vez. En iPhone no, porque allí no puede avisar
const preguntar = computed(
    () => pwa.registro && !esApple && permiso.value === 'default' && preferencias.alarmaDescanso && !preferencias.sinNotificaciones,
);

async function activar() {
    problema.value = await activarNotificaciones();
}
</script>

<template>
    <section v-if="preguntar" class="tarjeta">
        <p>¿Te aviso con una notificación si acaba el descanso y estás en otra app?</p>
        <div>
            <button type="button" class="boton" @click="activar">Sí, avísame</button>
            <button type="button" class="boton secundario" @click="preferencias.sinNotificaciones = true">No</button>
        </div>
    </section>
    <p v-else-if="problema" class="ayuda" role="status">{{ problema }}</p>
</template>

<style scoped>
section {
    font-size: 14px;
    line-height: 1.45;
}

div {
    display: grid;
    grid-template-columns: 2fr 1fr;
    gap: 8px;
}
</style>
