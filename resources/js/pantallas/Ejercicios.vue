<script setup>
import { computed, nextTick, ref } from 'vue';
import { useRoute } from 'vue-router';
import { mensajeDe } from '../api';
import {
    MATERIALES,
    cargarCatalogo,
    catalogo,
    elegirGrupo,
    elegirZona,
    filtros,
    grupoPrincipal,
} from '../catalogo';
import Carga from '../componentes/Carga.vue';
import IconoMaterial from '../componentes/IconoMaterial.vue';
import Silueta from '../componentes/Silueta.vue';
import { anadirAHoy, cargarEntreno, estaEnHoy, planDeHoy, quitarDeHoy, sePuedeQuitar } from '../entreno';
import { DIAS } from '../fechas';
import { alternarEjercicio, cargarRutina, diaDe, estaEnDia } from '../rutina';

const ZONAS = [
    { clave: 'superior', nombre: 'Tren superior' },
    { clave: 'inferior', nombre: 'Tren inferior' },
];

const ruta = useRoute();

// Adónde se añaden los ejercicios. Sin destino, es el catálogo normal, sin botones de añadir
const destino = computed(() => {
    // /ejercicios?para=hoy viene del entreno
    if (ruta.query.para === 'hoy') {
        return {
            nombre: 'Hoy',
            volver: '/entreno',
            total: planDeHoy().length,
            tiene: estaEnHoy,
            // Los de la rutina y los que ya tienen series no se quitan desde aquí
            fijo: (id) => estaEnHoy(id) && !sePuedeQuitar(id),
            alternar: (id) => (estaEnHoy(id) ? quitarDeHoy(id) : anadirAHoy(id)),
        };
    }

    // /ejercicios?dia=1 viene de la rutina del lunes
    const dia = DIAS.find((uno) => uno.numero === Number(ruta.query.dia));

    return (
        dia && {
            nombre: dia.nombre,
            volver: '/rutina',
            total: diaDe(dia.numero).ejercicios.length,
            tiene: (id) => estaEnDia(dia.numero, id),
            fijo: () => false,
            alternar: (id) => alternarEjercicio(dia.numero, id),
        }
    );
});

const guardando = ref(false);
const error = ref('');

const buscando = ref(filtros.texto !== '');
const buscador = ref(null);

const gruposDeZona = computed(() => catalogo.grupos.filter((grupo) => grupo.zona === filtros.zona));
const grupoElegido = computed(() => catalogo.grupos.find((grupo) => grupo.id === filtros.grupoId));
const hayTexto = computed(() => filtros.texto.trim() !== '');

// "Tríceps" -> "triceps": así se encuentra aunque escribas sin tildes
function normalizar(texto) {
    return texto
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();
}

const resultados = computed(() => {
    // Si hay texto, se busca en todo el catálogo; si no, mandan los filtros
    if (hayTexto.value) {
        const palabras = normalizar(filtros.texto).trim().split(/\s+/);

        return catalogo.ejercicios.filter((ejercicio) => {
            const texto = normalizar(ejercicio.nombre + ' ' + grupoPrincipal(ejercicio).nombre);

            return palabras.every((palabra) => texto.includes(palabra));
        });
    }

    return catalogo.ejercicios.filter(
        (ejercicio) =>
            grupoPrincipal(ejercicio).id === filtros.grupoId &&
            (filtros.material === null || ejercicio.material === filtros.material),
    );
});

async function alternar(ejercicio) {
    error.value = '';
    guardando.value = true;

    try {
        await destino.value.alternar(ejercicio.id);
    } catch (fallo) {
        error.value = mensajeDe(fallo);
    } finally {
        guardando.value = false;
    }
}

async function alternarBuscador() {
    buscando.value = !buscando.value;
    filtros.texto = '';

    if (buscando.value) {
        // Hasta que Vue no pinta el campo, no se le puede dar el foco
        await nextTick();
        buscador.value.focus();
    }
}
</script>

<template>
    <div class="pantalla" :class="{ anadiendo: destino }">
        <header>
            <h1>Ejercicios</h1>
            <button
                type="button"
                class="lupa"
                :aria-label="buscando ? 'Cerrar el buscador' : 'Buscar ejercicio'"
                :aria-expanded="buscando"
                @click="alternarBuscador"
            >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                    <path v-if="buscando" d="M6 6l12 12M18 6L6 18" />
                    <path v-else d="M4 11a7 7 0 1 0 14 0a7 7 0 1 0-14 0M20 20l-4-4" />
                </svg>
            </button>
        </header>

        <input
            v-if="buscando"
            ref="buscador"
            v-model="filtros.texto"
            type="search"
            placeholder="Nombre o músculo"
            aria-label="Nombre o músculo"
        >

        <Carga :tareas="[cargarCatalogo, cargarRutina, cargarEntreno]">
            <template v-if="!hayTexto">
                <div class="zonas" role="group" aria-label="Tren">
                    <button
                        v-for="zona in ZONAS"
                        :key="zona.clave"
                        type="button"
                        :class="{ elegido: zona.clave === filtros.zona }"
                        :aria-pressed="zona.clave === filtros.zona"
                        @click="elegirZona(zona.clave)"
                    >
                        {{ zona.nombre }}
                    </button>
                </div>

                <Silueta :principal="grupoElegido?.nombre" />

                <div class="grupos" role="group" aria-label="Grupo muscular">
                    <button
                        v-for="grupo in gruposDeZona"
                        :key="grupo.id"
                        type="button"
                        :class="{ elegido: grupo.id === filtros.grupoId }"
                        :aria-pressed="grupo.id === filtros.grupoId"
                        @click="elegirGrupo(grupo.id)"
                    >
                        {{ grupo.nombre }}
                    </button>
                </div>

                <div class="materiales" role="group" aria-label="Material">
                    <button
                        type="button"
                        :class="{ elegido: filtros.material === null }"
                        :aria-pressed="filtros.material === null"
                        @click="filtros.material = null"
                    >
                        Todos
                    </button>
                    <button
                        v-for="(material, clave) in MATERIALES"
                        :key="clave"
                        type="button"
                        :class="{ elegido: clave === filtros.material }"
                        :aria-pressed="clave === filtros.material"
                        @click="filtros.material = clave"
                    >
                        {{ material.nombre }}
                    </button>
                </div>
            </template>

            <ul v-if="resultados.length">
                <li v-for="ejercicio in resultados" :key="ejercicio.id">
                    <RouterLink :to="{ path: `/ejercicios/${ejercicio.id}`, query: ruta.query }">
                        <IconoMaterial :material="ejercicio.material" />
                        <span class="texto">
                            <span class="nombre">{{ ejercicio.nombre }}</span>
                            <span class="detalle">
                                <template v-if="hayTexto">{{ grupoPrincipal(ejercicio).nombre }} · </template>
                                {{ MATERIALES[ejercicio.material].nombre }}
                            </span>
                        </span>
                        <svg v-if="!destino" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true">
                            <path d="M9 6l6 6-6 6" />
                        </svg>
                    </RouterLink>
                    <button
                        v-if="destino"
                        type="button"
                        :class="{ elegido: destino.tiene(ejercicio.id) }"
                        :aria-pressed="destino.tiene(ejercicio.id)"
                        :aria-label="`Añadir ${ejercicio.nombre} a ${destino.nombre.toLowerCase()}`"
                        :disabled="guardando || destino.fijo(ejercicio.id)"
                        @click="alternar(ejercicio)"
                    >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" aria-hidden="true">
                            <path :d="destino.tiene(ejercicio.id) ? 'M5 12l5 5 9-10' : 'M12 5v14M5 12h14'" />
                        </svg>
                    </button>
                </li>
            </ul>

            <p v-else class="aviso">
                {{ hayTexto ? 'No hay ningún ejercicio con ese nombre.' : 'Este grupo no tiene ejercicios con ese material.' }}
            </p>

            <div v-if="destino" class="barra-fija">
                <p>
                    <strong>{{ destino.nombre }}</strong>
                    <span v-if="error" class="error" role="alert">{{ error }}</span>
                    <span v-else class="ayuda">{{ destino.total }} {{ destino.total === 1 ? 'ejercicio' : 'ejercicios' }}</span>
                </p>
                <RouterLink :to="destino.volver" class="boton">Listo</RouterLink>
            </div>
        </Carga>
    </div>
</template>

<style scoped>
header {
    display: flex;
    align-items: center;
    justify-content: space-between;
}

button {
    cursor: pointer;
}

.lupa {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 44px;
    height: 44px;
    border-radius: 12px;
    background: #1c1c1f;
}

input {
    width: 100%;
    height: 46px;
    padding: 0 14px;
    border: 1px solid #2e2e33;
    border-radius: 12px;
    background: #161618;
    font-size: 16px;
    color: #f5f5f2;
    color-scheme: dark;
}

.zonas {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 4px;
    padding: 4px;
    border-radius: 12px;
    background: #161618;
}

.zonas button {
    height: 40px;
    border-radius: 9px;
    font-family: var(--fuente-titulos);
    font-size: 16px;
    font-weight: 700;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: #a3a3a8;
}

.grupos {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
}

.grupos button {
    height: 36px;
    padding: 0 12px;
    border: 1px solid #2e2e33;
    border-radius: 999px;
    background: #161618;
    font-size: 13px;
    font-weight: 600;
}

.zonas .elegido,
.grupos .elegido {
    border-color: var(--acento);
    background: var(--acento);
    color: #0b0b0c;
}

/* Se desliza hacia los lados y llega hasta el borde de la pantalla */
.materiales {
    display: flex;
    gap: 6px;
    margin: 0 -16px;
    padding: 0 16px;
    overflow-x: auto;
    scrollbar-width: none;
}

.materiales button {
    flex: none;
    height: 34px;
    padding: 0 10px;
    border-radius: 8px;
    background: #1c1c1f;
    font-size: 12px;
    font-weight: 600;
    color: #c9c9ce;
}

.materiales .elegido {
    background: #f5f5f2;
    color: #0b0b0c;
}

ul {
    display: flex;
    flex-direction: column;
    gap: 8px;
}

li {
    display: flex;
    align-items: center;
    padding: 8px 14px 8px 8px;
    border-radius: 14px;
    background: #161618;
}

li a {
    display: flex;
    flex: 1;
    align-items: center;
    gap: 12px;
    min-width: 0;
}

li svg {
    flex: none;
    color: var(--acento);
}

li button {
    display: flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: 44px;
    height: 44px;
    border-radius: 50%;
    background: #26262b;
}

li .elegido {
    background: var(--acento);
}

li .elegido svg {
    color: #0b0b0c;
}

li button:disabled.elegido {
    opacity: 0.45;
}

/* Hueco para que la barra de abajo no tape el último ejercicio */
.anadiendo {
    padding-bottom: 72px;
}

.barra-fija p {
    display: flex;
    flex: 1;
    flex-direction: column;
    font-size: 14px;
}

.barra-fija .boton {
    flex: 1;
}

.texto {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 3px;
    min-width: 0;
}

.nombre {
    font-size: 14px;
    font-weight: 600;
}

.detalle {
    font-size: 12px;
    color: #a3a3a8;
}

.aviso {
    padding: 16px;
    border-radius: 14px;
    background: #161618;
    font-size: 13px;
    color: #a3a3a8;
}
</style>
