<script setup>
import { onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { amigos, cargarAmigos, cargarSolicitudes, vaciarAmigos } from './amigos';
import { prepararSonido } from './avisos';
import NuevoLogro from './componentes/NuevoLogro.vue';
import { vaciarCrono } from './crono';
import { cargarEntreno, entreno, vaciarEntreno } from './entreno';
import { fechaDeHoy } from './fechas';
import { cargarComidas, kcal, vaciarKcal } from './kcal';
import { vaciarRuleta } from './ruleta';
import { vaciarRutina } from './rutina';
import { aplicarAcento, sesion } from './sesion';
import { constancia, revisarLogros, vaciarConstancia } from './tarjetas';

const router = useRouter();

const PESTANAS = [
    { ruta: '/', nombre: 'Hoy', icono: 'M3 11l9-7 9 7v9h-6v-6H9v6H3z' },
    { ruta: '/ejercicios', nombre: 'Ejercicios', icono: 'M6 7v10M18 7v10M3 9v6M21 9v6M6 12h12' },
    { ruta: '/rutina', nombre: 'Rutina', icono: 'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM3 10h18M8 3v4M16 3v4' },
    { ruta: '/kcal', nombre: 'Kcal', icono: 'M6 2v7a2 2 0 0 0 4 0V2M8 11v11M17 22V2c-2.5 1.5-3 5-3 8h3' },
    { ruta: '/pique', nombre: 'Pique', icono: 'M12 2l9 5v10l-9 5-9-5V7z' },
];

const rutaActual = useRoute();

const pestanaActiva = ref('/ejercicios');

watch(
    () => rutaActual.fullPath,
    () => {
        const { dia, para } = rutaActual.query;
        let pestana = rutaActual.meta.pestana ?? rutaActual.path;

        // Está eligiendo ejercicios para su rutina (?dia=1) o para el entreno de hoy (?para=hoy)
        if (dia) {
            pestana = '/rutina';
        } else if (para === 'hoy') {
            pestana = '/';
        }

        if (pestana !== 'anterior') {
            pestanaActiva.value = pestana;
        }
    },
    { immediate: true },
);

// Al volver a la app (o desbloquear el móvil) puede que ya sea otro día
onMounted(() => {
    // Hasta que no se toca la página, el navegador no deja que suene nada
    document.addEventListener('click', prepararSonido);

    document.addEventListener('visibilitychange', () => {
        if (!document.hidden && entreno.fecha) {
            // Si no hay conexión no pasa nada: se quedan los datos que había
            cargarEntreno().catch(() => {});

            // Las rachas de los amigos solo se ven en Pique; para el punto bastan las solicitudes
            (rutaActual.path === '/pique' ? cargarAmigos : cargarSolicitudes)().catch(() => {});

            if (constancia.revisada !== fechaDeHoy()) {
                revisarLogros().catch(() => {});
            }
        }

        if (!document.hidden && kcal.fecha) {
            cargarComidas().catch(() => {});
        }
    });
});

// Cada vez que cambia el color del usuario (al entrar, guardar o salir), se aplica
watch(() => sesion.usuario?.color_acento, aplicarAcento, { immediate: true });

// Si deja de haber usuario (cierra sesión o caduca), se olvidan sus datos y se va al login
watch(
    () => sesion.usuario,
    (usuario) => {
        if (!usuario) {
            vaciarRutina();
            vaciarEntreno();
            vaciarCrono();
            vaciarRuleta();
            vaciarKcal();
            vaciarAmigos();
            vaciarConstancia();
            router.push('/login');
        }
    },
);
</script>

<template>
    <main>
        <RouterView />
    </main>

    <NuevoLogro />

    <nav v-if="!$route.meta.publica && !$route.meta.sinPestanas" aria-label="Secciones">
        <RouterLink
            v-for="pestana in PESTANAS"
            :key="pestana.ruta"
            :to="pestana.ruta"
            :class="{ activa: pestana.ruta === pestanaActiva }"
        >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true">
                <path :d="pestana.icono" />
            </svg>
            {{ pestana.nombre }}
            <span v-if="pestana.ruta === '/pique' && amigos.recibidas.length" class="punto" role="img" aria-label="Tienes solicitudes de amistad" />
        </RouterLink>
    </nav>
</template>

<style scoped>
main {
    min-height: 100vh;
    padding: 24px 16px 100px;
    background: #0b0b0c;
    color: #f5f5f2;
}

nav {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    display: flex;
    height: 76px;
    border-top: 1px solid #26262b;
    background: #111113;
}

nav a {
    position: relative;
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    padding-top: 10px;
    font-size: 11px;
    font-weight: 600;
    color: #a3a3a8;
}

nav a.activa {
    color: var(--acento);
}

.punto {
    position: absolute;
    top: 7px;
    left: calc(50% + 9px);
    width: 10px;
    height: 10px;
    border: 2px solid #111113;
    border-radius: 50%;
    background: var(--acento);
}
</style>
