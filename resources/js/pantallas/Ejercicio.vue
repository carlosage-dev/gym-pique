<script setup>
import { computed, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { mensajeDe } from '../api';
import { MATERIALES, buscarEjercicio, cargarCatalogo, grupoPrincipal, gruposSecundarios } from '../catalogo';
import Carga from '../componentes/Carga.vue';
import Semana from '../componentes/Semana.vue';
import Silueta from '../componentes/Silueta.vue';
import Volver from '../componentes/Volver.vue';
import { traer } from '../cola';
import { anadirAHoy, cargarEntreno, entreno, estaEnHoy, resumenSeries } from '../entreno';
import { DIAS, fechaCorta } from '../fechas';
import { alternarEjercicio, cargarRutina, estaEnDia } from '../rutina';

const ruta = useRoute();
const router = useRouter();

// El id llega en la dirección como texto; en el catálogo es un número
const id = Number(ruta.params.id);

// Solo si viene de "Otro ejercicio", en el entreno. Desde el catálogo no sale el botón
const paraHoy = ruta.query.para === 'hoy';

// null = no se ha podido pedir, porque no hay conexión
const registro = ref([]);
const guardando = ref(false);
const error = ref('');

const ejercicio = computed(() => buscarEjercicio(id));
const principal = computed(() => grupoPrincipal(ejercicio.value));
const secundarios = computed(() => gruposSecundarios(ejercicio.value));
const pasos = computed(() => ejercicio.value.tecnica.split('\n'));
const susDias = computed(() => DIAS.map((dia) => dia.numero).filter((numero) => estaEnDia(numero, id)));

// Si el ejercicio no tiene vídeo propio, se abre la búsqueda en YouTube
const enlaceVideo = computed(() => {
    const busqueda = encodeURIComponent(`${ejercicio.value.nombre} técnica gimnasio`);

    return ejercicio.value.video ?? `https://www.youtube.com/results?search_query=${busqueda}`;
});

async function cargarRegistro() {
    await cargarCatalogo();

    // Si el ejercicio no existe, no hay nada que pedir
    if (!ejercicio.value) {
        return;
    }

    try {
        registro.value = await traer(`/ejercicios/${id}/registro`);
    } catch (fallo) {
        if (!fallo.sinConexion) {
            throw fallo;
        }

        // La técnica y los días están en el móvil: se enseñan igual
        registro.value = null;
    }
}

function anadir() {
    anadirAHoy(id);
    entreno.abierto = id;
    router.push('/entreno');
}

async function alternar(numero) {
    if (guardando.value) {
        return;
    }

    error.value = '';
    guardando.value = true;

    try {
        await alternarEjercicio(numero, id);
    } catch (fallo) {
        error.value = mensajeDe(fallo);
    } finally {
        guardando.value = false;
    }
}
</script>

<template>
    <div class="pantalla" :class="{ 'con-barra': paraHoy }">
        <header>
            <Volver a="/ejercicios" />
            <div v-if="ejercicio">
                <h1>{{ ejercicio.nombre }}</h1>
                <p class="ayuda">
                    {{ principal.nombre }} · {{ MATERIALES[ejercicio.material].nombre }} · Tren {{ principal.zona }}
                </p>
            </div>
        </header>

        <Carga :tareas="[cargarRegistro, cargarRutina, cargarEntreno]">
            <p v-if="!ejercicio" class="tarjeta">Ese ejercicio no existe.</p>

            <template v-else>
                <Silueta :principal="principal.nombre" :secundarios="secundarios.map((grupo) => grupo.nombre)" />

                <ul class="grupos">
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
                    <a :href="enlaceVideo" class="boton secundario" target="_blank" rel="noopener">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                            <path d="M7 4l13 8-13 8z" />
                        </svg>
                        {{ ejercicio.video ? 'Ver vídeo' : 'Buscar vídeo en YouTube' }}
                    </a>
                </section>

                <section class="tarjeta">
                    <h2 class="rotulo">En mi rutina</h2>
                    <p class="ayuda">Pulsa los días en los que quieres hacerlo.</p>
                    <Semana :elegidos="susDias" @elegir="alternar" />
                    <p v-if="error" class="error" role="alert">{{ error }}</p>
                </section>

                <section class="tarjeta">
                    <h2 class="rotulo">Tu registro</h2>
                    <p v-if="!registro" class="ayuda">Para verlo hace falta conexión.</p>
                    <dl v-else-if="registro.length">
                        <div v-for="dia in registro" :key="dia.id">
                            <dt>{{ fechaCorta(dia.fecha) }}</dt>
                            <dd>{{ resumenSeries(dia.series) }}</dd>
                        </div>
                    </dl>
                    <p v-else class="ayuda">Aún no lo has hecho. Aquí verás tus últimos cinco días.</p>
                    <RouterLink v-if="registro?.length" :to="`/pique?ejercicio=${id}`" class="boton secundario">Ver mi progreso</RouterLink>
                </section>

                <div v-if="paraHoy" class="barra-fija">
                    <button type="button" class="boton" @click="anadir">
                        {{ estaEnHoy(id) ? 'Ya está en hoy: ver entreno' : 'Añadir ejercicio a hoy' }}
                    </button>
                </div>
            </template>
        </Carga>
    </div>
</template>

<style scoped>
header {
    display: flex;
    align-items: center;
    gap: 12px;
}

.con-barra {
    padding-bottom: 72px;
}

.barra-fija .boton {
    flex: 1;
}

h1 {
    font-size: 30px;
    line-height: 1;
}

header .ayuda {
    margin-top: 4px;
}

.grupos {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
}

.grupos li {
    padding: 5px 12px;
    border: 1px solid #2e2e33;
    border-radius: 999px;
    font-size: 13px;
    font-weight: 600;
}

.grupos .principal {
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

dl div {
    display: flex;
    justify-content: space-between;
    gap: 16px;
    padding: 5px 0;
    font-size: 13px;
}

dt {
    flex: none;
    color: #a3a3a8;
}

dd {
    font-variant-numeric: tabular-nums;
    text-align: right;
}
</style>
