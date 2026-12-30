<script setup>
import { ref } from 'vue';
import { kilos } from '../entreno';

const props = defineProps({
    peso: { type: Number, required: true },
    // Una función y no un evento: así se ejecuta aunque cambies de pantalla durante la animación
    alSubir: { type: Function, required: true },
});

const subiendo = ref(false);

function subir() {
    if (subiendo.value) {
        return;
    }

    subiendo.value = true;

    // Primero se ve el estallido y después se cambia el peso
    setTimeout(() => {
        props.alSubir(props.peso);
        subiendo.value = false;
    }, 500);
}
</script>

<template>
    <button
        type="button"
        class="nivel"
        :class="{ subiendo }"
        :aria-label="`Progresión de carga: subir a ${kilos(peso)}`"
        title="Progresión de carga: completaste 12 o más repeticiones en todas las series"
        @click="subir"
    >
        <svg class="flechas" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M5 20l7-7 7 7" />
            <path d="M5 11l7-7 7 7" />
        </svg>
        <span class="peso">{{ kilos(peso) }}</span>
        <svg v-for="numero in 4" :key="numero" class="destello" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12 0c1 8 4 11 12 12-8 1-11 4-12 12-1-8-4-11-12-12 8-1 11-4 12-12z" />
        </svg>
    </button>
</template>

<style scoped>
.nivel {
    /* El color de acento, más o menos transparente */
    --suave: color-mix(in srgb, var(--acento) 16%, #161618);
    --brillo: color-mix(in srgb, var(--acento) 45%, transparent);

    position: relative;
    display: flex;
    flex: none;
    align-items: center;
    gap: 5px;
    height: 40px;
    padding: 0 11px 0 9px;
    border: 1px solid var(--acento);
    border-radius: 12px;
    /* Una franja de luz que cruza el botón */
    background: linear-gradient(110deg, var(--suave) 40%, var(--brillo) 50%, var(--suave) 60%) 100% 0 / 300% 100%;
    color: var(--acento);
    cursor: pointer;
    animation:
        luz 3.2s ease-in-out infinite,
        halo 3.2s ease-in-out infinite;
}

.peso {
    font-size: 13px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
}

/* Las dos flechas se encienden de abajo arriba */
.flechas path {
    animation: ascenso 1.6s ease-in-out infinite;
}

.flechas path:last-child {
    animation-delay: 0.25s;
}

.destello {
    position: absolute;
    width: 10px;
    height: 10px;
    opacity: 0;
    pointer-events: none;
    animation: destello 3.2s ease-in-out infinite;
}

/* Cada destello, en una esquina y con su momento. --x y --y: hacia dónde sale al pulsar */
.destello:nth-of-type(2) {
    --x: 14px;
    --y: -16px;
    top: -5px;
    right: 8px;
    animation-delay: 0.9s;
}

.destello:nth-of-type(3) {
    --x: -14px;
    --y: 14px;
    bottom: -4px;
    left: 12px;
    width: 8px;
    height: 8px;
    animation-delay: 1.5s;
}

.destello:nth-of-type(4) {
    --x: 16px;
    --y: 12px;
    right: -4px;
    bottom: 6px;
    width: 7px;
    height: 7px;
    animation-delay: 2.1s;
}

.destello:nth-of-type(5) {
    --x: -14px;
    --y: -14px;
    top: -3px;
    left: 4px;
    width: 6px;
    height: 6px;
    animation-delay: 0.3s;
}

.subiendo {
    animation: estallido 0.5s ease-out;
}

.subiendo .destello {
    animation: salir 0.5s ease-out;
}

@keyframes luz {
    0%,
    30% {
        background-position: 100% 0;
    }

    70%,
    100% {
        background-position: 0 0;
    }
}

@keyframes halo {
    50% {
        box-shadow: 0 0 14px var(--brillo);
    }
}

@keyframes ascenso {
    0%,
    100% {
        opacity: 0.45;
        transform: translateY(1.5px);
    }

    40% {
        opacity: 1;
        transform: translateY(-1.5px);
    }
}

@keyframes destello {
    0%,
    30%,
    100% {
        opacity: 0;
        transform: scale(0) rotate(0deg);
    }

    15% {
        opacity: 1;
        transform: scale(1) rotate(90deg);
    }
}

@keyframes estallido {
    40% {
        background-color: var(--acento);
        box-shadow: 0 0 26px var(--acento);
        transform: scale(1.12);
    }
}

@keyframes salir {
    0% {
        opacity: 1;
        transform: scale(1);
    }

    100% {
        opacity: 0;
        transform: translate(var(--x), var(--y)) scale(2.2) rotate(180deg);
    }
}

/* Quien tiene desactivadas las animaciones en su móvil lo ve quieto, con dos destellos fijos */
@media (prefers-reduced-motion: reduce) {
    .nivel,
    .nivel * {
        animation: none;
    }

    .destello:nth-of-type(2),
    .destello:nth-of-type(3) {
        opacity: 1;
    }
}
</style>
