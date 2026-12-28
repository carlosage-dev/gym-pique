<script setup>
import { ref } from 'vue';

const toques = ref(0);
</script>

<template>
    <main>
        <h1>PIQUE</h1>
        <button @click="toques++">Toques: {{ toques }}</button>
    </main>
</template>

<style scoped>
main {
    min-height: 100vh;
    padding: 24px;
    background: #0b0b0c;
    color: #f5f5f2;
}

h1 {
    color: #e4ff1a;
    font-size: 40px;
}
</style>