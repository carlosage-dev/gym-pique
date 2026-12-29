<script setup>
import { iniciales, sesion } from '../sesion';
</script>

<template>
    <header>
        <span class="marca">Pique</span>
        <RouterLink to="/perfil" class="avatar" aria-label="Perfil y ajustes">{{ iniciales }}</RouterLink>
    </header>

    <h1>Hola, {{ sesion.usuario?.name }}</h1>
</template>

<style scoped>
header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 20px;
}

.marca {
    font-family: var(--fuente-titulos);
    font-size: 32px;
    font-style: italic;
    font-weight: 800;
    text-transform: uppercase;
    color: var(--acento);
}
</style>
