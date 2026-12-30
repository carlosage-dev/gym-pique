<script setup>
import { computed, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { api } from '../api';
import { buscarEjercicio, cargarCatalogo } from '../catalogo';
import Carga from '../componentes/Carga.vue';
import GraficaLinea from '../componentes/GraficaLinea.vue';
import Hexagono from '../componentes/Hexagono.vue';
import { cargarEntreno, kilos, rachaActual } from '../entreno';

const ruta = useRoute();

const progreso = ref(null);
const elegido = ref(null);
const dias = ref([]);
const fallo = ref(false);

// No se guarda para la próxima vez: después de entrenar, los datos cambian
async function cargarProgreso() {
    progreso.value = await api('GET', '/progreso');

    // /pique?ejercicio=7 viene de la ficha; si no, el que más días ha hecho
    const pedido = Number(ruta.query.ejercicio);
    const { ejercicios } = progreso.value;

    elegido.value = ejercicios.includes(pedido) ? pedido : (ejercicios[0] ?? null);
}

watch(elegido, async (id) => {
    fallo.value = false;

    try {
        const datos = await api('GET', `/ejercicios/${id}/progreso`);

        // Si mientras tanto ha elegido otro, esta respuesta ya no vale
        if (id === elegido.value) {
            dias.value = datos;
        }
    } catch {
        fallo.value = true;
    }
});

const racha = computed(() => rachaActual());
const conDatos = computed(() => progreso.value.zonas.some(({ rm }) => rm !== null));

const opciones = computed(() =>
    progreso.value.ejercicios
        .map((id) => buscarEjercicio(id))
        .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')),
);

// Sin peso no hay RM: en flexiones o planchas se enseñan las repeticiones
const conRm = computed(() => dias.value.some(({ rm }) => rm !== null));
const medida = computed(() => {
    if (!conRm.value) {
        return 'Repeticiones';
    }

    return buscarEjercicio(elegido.value).peso_corporal ? 'RM estimado, con tu peso' : 'RM estimado';
});
const puntos = computed(() =>
    dias.value
        .map(({ fecha, rm, repeticiones }) => ({ fecha, valor: conRm.value ? rm : repeticiones }))
        .filter(({ valor }) => valor !== null),
);

function formato(valor) {
    return conRm.value ? kilos(valor) : `${valor} ${valor === 1 ? 'repe' : 'repes'}`;
}
</script>

<template>
    <div class="pantalla">
        <h1>Tu progreso</h1>

        <Carga :tareas="[cargarCatalogo, cargarEntreno, cargarProgreso]">
            <section v-if="!progreso.ejercicios.length" class="tarjeta">
                <p class="texto">Aquí verás tu racha, tu fuerza por zonas y cómo evoluciona cada ejercicio. Apunta tu primer entreno para empezar.</p>
                <RouterLink to="/" class="boton">Ir a hoy</RouterLink>
            </section>

            <template v-else>
                <section class="tarjeta racha">
                    <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true">
                        <path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-7 1 2 2 3 3 3 0-3 0-5 0-8z" />
                    </svg>
                    <p class="numero">{{ racha }}</p>
                    <p class="ayuda">
                        {{ racha === 1 ? 'entreno' : 'entrenos seguidos' }} sin saltarte un día de tu rutina
                    </p>
                </section>

                <section class="tarjeta">
                    <h2 class="rotulo">Fuerza por zonas</h2>

                    <template v-if="!progreso.peso">
                        <p class="texto">Se calcula según lo que pesas. Pon tu peso en el perfil para verlo.</p>
                        <RouterLink to="/perfil" class="boton secundario">Ir al perfil</RouterLink>
                    </template>

                    <p v-else-if="!conDatos" class="texto">
                        Aún no hay datos. Cuentan ejercicios con pesas, como press banca, remo, sentadilla o curl, y las dominadas y los fondos.
                    </p>

                    <template v-else>
                        <Hexagono :zonas="progreso.zonas" />
                        <ul>
                            <li v-for="zona in progreso.zonas" :key="zona.zona">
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
                            Tu mejor ejercicio de cada zona en los últimos 3 meses. El 100 % es el nivel avanzado de un hombre de tu peso.
                        </p>
                    </template>
                </section>

                <section class="tarjeta">
                    <h2 class="rotulo">{{ medida }}</h2>
                    <select v-model="elegido" aria-label="Ejercicio de la gráfica">
                        <option v-for="ejercicio in opciones" :key="ejercicio.id" :value="ejercicio.id">{{ ejercicio.nombre }}</option>
                    </select>

                    <p v-if="fallo" class="error" role="alert">No se ha podido cargar la gráfica. Revisa la conexión.</p>
                    <GraficaLinea
                        v-else-if="puntos.length"
                        :key="elegido"
                        :puntos="puntos"
                        :formato="formato"
                        :titulo="`${buscarEjercicio(elegido).nombre}, ${medida.toLowerCase()}`"
                    />
                    <p v-if="conRm" class="ayuda">
                        El RM es el peso que podrías levantar una sola vez. Se calcula con tus series y acierta más con 10 repeticiones o menos.
                    </p>
                </section>
            </template>
        </Carga>
    </div>
</template>

<style scoped>
h1 {
    min-height: 48px;
}

.texto {
    font-size: 14px;
    line-height: 1.5;
    color: #e6e6e2;
}

.racha {
    flex-direction: row;
    align-items: center;
    gap: 12px;
}

.racha svg {
    flex: none;
    color: var(--acento);
}

.numero {
    font-family: var(--fuente-titulos);
    font-size: 44px;
    font-weight: 800;
    line-height: 1;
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

select {
    width: 100%;
    height: 46px;
    padding: 0 12px;
    border: 1px solid #2e2e33;
    border-radius: 12px;
    background: #0b0b0c;
    font-size: 16px;
    font-weight: 600;
    color: #f5f5f2;
    color-scheme: dark;
}
</style>
