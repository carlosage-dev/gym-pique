<script setup>
import { computed } from 'vue';
import { rachaActual } from '../entreno';
import Llama from './Llama.vue';

const racha = computed(() => rachaActual());
</script>

<template>
    <span v-if="racha > 0" class="racha" role="img" :aria-label="`Racha: ${racha} ${racha === 1 ? 'entreno' : 'entrenos seguidos'}`">
        <Llama />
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
</style>
