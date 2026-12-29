<script setup>
import { useRouter } from 'vue-router';
import { logout, sesion } from '../sesion';

const router = useRouter();

async function salir() {
    await logout();
    router.push('/login');
}
</script>

<template>
    <h1>Hola, {{ sesion.usuario?.name }}</h1>
    <button @click="salir">Cerrar sesión</button>
</template>