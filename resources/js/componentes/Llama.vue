<script setup>
defineProps({
    tamano: { type: Number, default: 15 },
});
</script>

<template>
    <svg :width="tamano" :height="tamano" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true">
        <path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-7 1 2 2 3 3 3 0-3 0-5 0-8z" />
    </svg>
</template>

<style scoped>
svg {
    flex: none;
    color: var(--acento);
}
</style>
