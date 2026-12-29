<script setup>
import { computed, ref } from 'vue';
import { useRoute } from 'vue-router';
import { MATERIALES, cargarCatalogo, catalogo, grupoPrincipal, gruposSecundarios } from '../catalogo';
import Silueta from '../componentes/Silueta.vue';

const ruta = useRoute();
const fallo = ref(false);

async function cargar() {
    fallo.value = false;

    try {
        await cargarCatalogo();
    } catch {
        fallo.value = true;
    }
}

cargar();

// El id llega en la dirección como texto; en el catálogo es un número
const ejercicio = computed(() => catalogo.ejercicios.find((uno) => uno.id === Number(ruta.params.id)));
const principal = computed(() => grupoPrincipal(ejercicio.value));
const secundarios = computed(() => gruposSecundarios(ejercicio.value));
const pasos = computed(() => ejercicio.value.tecnica.split('\n'));

// Si el ejercicio no tiene vídeo propio, se abre la búsqueda en YouTube
const enlaceVideo = computed(() => {
    const busqueda = encodeURIComponent(`${ejercicio.value.nombre} técnica gimnasio`);

    return ejercicio.value.video ?? `https://www.youtube.com/results?search_query=${busqueda}`;
});
</script>

<template>
    <div class="pantalla">
        <header>
            <RouterLink to="/ejercicios" class="volver" aria-label="Volver a ejercicios">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true">
                    <path d="M15 6l-6 6 6 6" />
                </svg>
            </RouterLink>
            <div v-if="ejercicio">
                <h1>{{ ejercicio.nombre }}</h1>
                <p class="ayuda">
                    {{ principal.nombre }} · {{ MATERIALES[ejercicio.material].nombre }} · Tren {{ principal.zona }}
                </p>
            </div>
        </header>

        <div v-if="fallo" class="tarjeta">
            <p>No se ha podido cargar el ejercicio.</p>
            <button type="button" class="reintentar" @click="cargar">Reintentar</button>
        </div>

        <p v-else-if="!catalogo.cargado" class="tarjeta">Cargando ejercicio…</p>

        <p v-else-if="!ejercicio" class="tarjeta">Ese ejercicio no existe.</p>

        <template v-else>
            <Silueta :principal="principal.nombre" :secundarios="secundarios.map((grupo) => grupo.nombre)" />

            <ul>
                <li class="principal">{{ principal.nombre }} · principal</li>
                <li v-for="grupo in secundarios" :key="grupo.id">{{ grupo.nombre }}</li>
            </ul>

            <section class="tarjeta">
                <h2 class="rotulo">Técnica</h2>
                <ol>
                    <li v-for="(paso, indice) in pasos" :key="indice">
                        <span class="numero" aria-hidden="true">{{ indice + 1 }}</span>
                        {{ paso }}
                    </li>
                </ol>
            </section>

            <a :href="enlaceVideo" class="video" target="_blank" rel="noopener">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M7 4l13 8-13 8z" />
                </svg>
                {{ ejercicio.video ? 'Ver vídeo' : 'Buscar vídeo en YouTube' }}
            </a>
        </template>
    </div>
</template>

<style scoped>
header {
    display: flex;
    align-items: center;
    gap: 12px;
}

h1 {
    font-size: 30px;
    line-height: 1;
}

.ayuda {
    margin-top: 4px;
}

ul {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
}

ul li {
    padding: 5px 12px;
    border: 1px solid #2e2e33;
    border-radius: 999px;
    font-size: 13px;
    font-weight: 600;
}

ul .principal {
    border-color: var(--acento);
    background: var(--acento);
    font-weight: 700;
    color: #0b0b0c;
}

ol {
    display: flex;
    flex-direction: column;
    gap: 10px;
}

ol li {
    display: flex;
    align-items: baseline;
    gap: 10px;
    font-size: 14px;
}

.numero {
    flex: none;
    width: 14px;
    font-family: var(--fuente-titulos);
    font-size: 17px;
    font-weight: 800;
    color: var(--acento);
}

.video {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    height: 52px;
    border-radius: 14px;
    background: var(--acento);
    font-family: var(--fuente-titulos);
    font-size: 18px;
    font-weight: 800;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: #0b0b0c;
}

.reintentar {
    align-self: flex-start;
    font-weight: 700;
    color: var(--acento);
    cursor: pointer;
}
</style>
