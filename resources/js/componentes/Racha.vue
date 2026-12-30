<script setup>
import { computed } from 'vue';
import { rachaActual } from '../entreno';

const racha = computed(() => rachaActual());
</script>

<template>
    <span v-if="racha > 0" class="racha" role="img" :aria-label="`Racha: ${racha} ${racha === 1 ? 'entreno' : 'entrenos seguidos'}`">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true">
            <path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-7 1 2 2 3 3 3 0-3 0-5 0-8z" />
        </svg>
        {{ racha }}
    </span>
</template>

<style scoped>
.racha {
    display: flex;
    align-items: center;
    gap: 5px;
    height: 32px;
    padding: 0 11px;
    border-radius: 999px;
    background: #1c1c1f;
    font-size: 14px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
}

svg {
    color: var(--acento);
}
</style>
