<script setup>
import { prepararSonido, sonar } from '../avisos';
import { preferencias } from '../crono';

async function alternar() {
    preferencias.alarmaDescanso = !preferencias.alarmaDescanso;

    // Al marcarla da el mismo toque que al acabar el descanso, para saber cómo suena
    if (preferencias.alarmaDescanso) {
        await prepararSonido();
        sonar(1);
    }
}
</script>

<template>
    <button
        type="button"
        role="switch"
        :aria-checked="preferencias.alarmaDescanso"
        aria-label="Alarma al acabar el descanso"
        :title="`Alarma del descanso: ${preferencias.alarmaDescanso ? 'puesta' : 'quitada'}`"
        @click="alternar"
    >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 21h4" />
            <path v-if="!preferencias.alarmaDescanso" d="M4 4l16 16" />
        </svg>
    </button>
</template>

<style scoped>
button {
    display: flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: 44px;
    height: 44px;
    /* La lleva a la derecha de la cabecera */
    margin-left: auto;
    border-radius: 12px;
    background: #1c1c1f;
    color: #8c8c92;
    cursor: pointer;
}

[aria-checked='true'] {
    background: var(--acento);
    color: #0b0b0c;
}
</style>
