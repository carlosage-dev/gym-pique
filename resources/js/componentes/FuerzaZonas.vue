<script setup>
import { computed, ref } from 'vue';
import { amigoElegido, borrarAmistad } from '../amigos';
import { mensajeDe } from '../api';
import { buscarEjercicio } from '../catalogo';
import { usarDatos } from '../datos';
import { kilos } from '../entreno';
import { nombreCorto } from '../nombres';
import Aviso from './Aviso.vue';
import Hexagono from './Hexagono.vue';

const props = defineProps({
    // Tu peso (null si no lo has puesto) y tus seis zonas
    peso: { type: Number, default: null },
    zonas: { type: Array, required: true },
});

const emit = defineEmits(['cambio']);

const amigo = computed(() => amigoElegido());
const nombre = computed(() => (amigo.value ? nombreCorto(amigo.value.nombre) : ''));

const { datos, cargando, fallo } = usarDatos(() => (amigo.value ? `/amigos/${amigo.value.id}/progreso` : null));

// null mientras no hay nada que comparar: sin amigo, cargando o si no ha puesto su peso
const rival = computed(() => (!cargando.value && !fallo.value && datos.value?.length ? datos.value : null));

const conDatos = computed(() => props.zonas.some(({ rm }) => rm !== null) || rival.value?.some(({ con_datos }) => con_datos));

// Una fila por zona, con lo tuyo y lo suyo. null = sin datos
const filas = computed(() =>
    props.zonas.map(({ zona, rm, porcentaje }, posicion) => {
        const suya = rival.value?.[posicion];

        return {
            zona,
            mio: rm === null ? null : porcentaje,
            suyo: suya?.con_datos ? suya.porcentaje : null,
        };
    }),
);

const marcador = computed(() => {
    const mias = filas.value.filter(({ mio, suyo }) => (mio ?? 0) > (suyo ?? 0)).length;
    const suyas = filas.value.filter(({ mio, suyo }) => (suyo ?? 0) > (mio ?? 0)).length;

    if (mias === suyas) {
        return `Empate a ${mias}`;
    }

    return mias > suyas ? `Vas ganando ${mias} a ${suyas}` : `Vas perdiendo ${mias} a ${suyas}`;
});

function porcentajeDe(valor) {
    return valor === null ? '–' : `${valor} %`;
}

const aviso = ref(null);
const error = ref('');

async function dejar() {
    error.value = '';

    try {
        await borrarAmistad(amigo.value.id);
        aviso.value?.cerrar();
        emit('cambio');
    } catch (problema) {
        error.value = mensajeDe(problema);
    }
}
</script>

<template>
    <section class="tarjeta">
        <h2 v-if="amigo" class="titulo">Tú vs {{ nombre }}</h2>
        <h2 v-else class="rotulo">Fuerza por zonas</h2>

        <template v-if="!peso">
            <p class="texto">Se calcula según lo que pesas. Pon tu peso en el perfil para verlo.</p>
            <RouterLink to="/perfil" class="boton secundario">Ir al perfil</RouterLink>
        </template>

        <p v-else-if="!conDatos" class="texto">
            Aún no hay datos. Cuentan ejercicios con pesas, como press banca, remo, sentadilla o curl, y las dominadas y los fondos.
        </p>

        <template v-else>
            <p v-if="rival" class="marcador">{{ marcador }}</p>

            <Hexagono :zonas="zonas" :rival="rival" :nombre-rival="nombre" />

            <table v-if="amigo">
                <thead>
                    <tr>
                        <th scope="col">Zona</th>
                        <th scope="col"><span class="muestra" />Tú</th>
                        <th scope="col"><span class="muestra suya" /><span class="corto">{{ nombre }}</span></th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="fila in filas" :key="fila.zona">
                        <th scope="row">{{ fila.zona }}</th>
                        <td :class="{ gana: rival && (fila.mio ?? 0) > (fila.suyo ?? 0) }">{{ porcentajeDe(fila.mio) }}</td>
                        <td :class="{ gana: (fila.suyo ?? 0) > (fila.mio ?? 0) }">{{ porcentajeDe(fila.suyo) }}</td>
                    </tr>
                </tbody>
            </table>

            <ul v-else>
                <li v-for="zona in zonas" :key="zona.zona">
                    <span class="zona">
                        {{ zona.zona }}
                        <span class="ayuda">
                            <template v-if="zona.rm">{{ buscarEjercicio(zona.ejercicio_id).nombre }} · RM {{ kilos(zona.rm) }}</template>
                            <template v-else>Sin datos</template>
                        </span>
                    </span>
                    <span v-if="zona.rm" class="porcentaje">{{ zona.porcentaje }} %</span>
                </li>
            </ul>

            <p class="ayuda">
                {{ amigo ? 'El mejor ejercicio de cada uno' : 'Tu mejor ejercicio' }} en cada zona, en los últimos 3 meses.
                El 100 % es el nivel avanzado para {{ amigo ? 'el peso de cada uno' : 'tu peso' }}.
            </p>
        </template>

        <template v-if="amigo">
            <p v-if="fallo" class="error" role="alert">No se ha podido cargar la fuerza de {{ nombre }}. Revisa la conexión.</p>
            <p v-else-if="datos && !datos.length && !cargando" class="texto">{{ nombre }} no ha puesto su peso en el perfil. Hasta que lo haga, no os podemos comparar.</p>

            <button type="button" class="dejar" @click="aviso.abrir()">Dejar de ser amigos</button>
            <Aviso ref="aviso" :titulo="`¿Dejar de ser amigo de ${nombre}?`">
                <p>Dejaréis de ver los datos del otro. Podéis volver a añadiros cuando queráis.</p>
                <p v-if="error" class="error" role="alert">{{ error }}</p>
                <button type="button" class="boton" @click="dejar">Dejar de ser amigos</button>
                <button type="button" class="boton secundario" @click="aviso.cerrar()">Cancelar</button>
            </Aviso>
        </template>
    </section>
</template>

<style scoped>
.titulo {
    font-family: var(--fuente-titulos);
    font-size: 22px;
    font-weight: 700;
    line-height: 1.1;
    text-transform: uppercase;
    overflow-wrap: anywhere;
}

.marcador {
    font-size: 14px;
    font-weight: 600;
    color: var(--acento);
}

.texto {
    font-size: 14px;
    line-height: 1.5;
    color: #e6e6e2;
}

table {
    width: 100%;
    font-variant-numeric: tabular-nums;
}

th,
td {
    padding: 8px 0;
    border-bottom: 1px solid #222226;
}

thead th {
    width: 30%;
    font-size: 12px;
    font-weight: 600;
    text-align: right;
    color: #a3a3a8;
}

thead th:first-child {
    width: 40%;
    text-align: left;
}

tbody th {
    font-size: 14px;
    font-weight: 600;
    text-align: left;
}

td {
    font-family: var(--fuente-titulos);
    font-size: 20px;
    font-weight: 700;
    text-align: right;
    color: #8c8c92;
}

td.gana {
    color: #f5f5f2;
}

td.gana:nth-child(2) {
    color: var(--acento);
}

.muestra {
    display: inline-block;
    width: 10px;
    height: 10px;
    margin-right: 5px;
    border-radius: 2px;
    background: var(--acento);
}

.muestra.suya {
    border: 1.5px dashed #f5f5f2;
    background: none;
}

.corto {
    display: inline-block;
    max-width: 70px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    vertical-align: bottom;
}

li {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 8px 0;
    border-bottom: 1px solid #222226;
}

.zona {
    font-size: 14px;
    font-weight: 600;
}

.zona .ayuda {
    display: block;
    font-weight: 400;
}

.porcentaje {
    flex: none;
    font-family: var(--fuente-titulos);
    font-size: 22px;
    font-weight: 700;
}

.dejar {
    align-self: flex-start;
    min-height: 44px;
    font-size: 13px;
    font-weight: 600;
    color: #a3a3a8;
    cursor: pointer;
}
</style>
