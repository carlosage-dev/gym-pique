<script setup>
import { watch } from 'vue';
import { useRouter } from 'vue-router';
import { aplicarAcento, sesion } from './sesion';

const router = useRouter();

// Cada vez que cambia el color del usuario (al entrar, guardar o salir), se aplica
watch(() => sesion.usuario?.color_acento, aplicarAcento, { immediate: true });

// Si deja de haber usuario (cierra sesión o caduca), se va al login
watch(
    () => sesion.usuario,
    (usuario) => {
        if (!usuario) {
            router.push('/login');
        }
    },
);
</script>

<template>
    <main>
        <RouterView />
    </main>

    <nav v-if="!$route.meta.publica">
        <RouterLink to="/">Hoy</RouterLink>
        <RouterLink to="/ejercicios">Ejercicios</RouterLink>
        <RouterLink to="/rutina">Rutina</RouterLink>
        <RouterLink to="/kcal">Kcal</RouterLink>
        <RouterLink to="/pique">Pique</RouterLink>
    </nav>
</template>

<style scoped>
main {
    min-height: 100vh;
    padding: 24px 16px 88px;
    background: #0b0b0c;
    color: #f5f5f2;
}

nav {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    display: flex;
    height: 64px;
    background: #161618;
}

nav a {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 13px;
    color: #a3a3a8;
}

nav a.router-link-exact-active {
    color: var(--acento);
}
</style>
