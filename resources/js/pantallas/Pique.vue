<script setup>
import { computed, ref } from 'vue';
import { useRoute } from 'vue-router';
import { amigos, cargarAmigos } from '../amigos';
import { api } from '../api';
import { buscarEjercicio, cargarCatalogo } from '../catalogo';
import AnadirAmigo from '../componentes/AnadirAmigo.vue';
import Carga from '../componentes/Carga.vue';
import FichasAmigos from '../componentes/FichasAmigos.vue';
import FuerzaZonas from '../componentes/FuerzaZonas.vue';
import GraficaLinea from '../componentes/GraficaLinea.vue';
import Llama from '../componentes/Llama.vue';
import Ranking from '../componentes/Ranking.vue';
import Solicitudes from '../componentes/Solicitudes.vue';
import { usarDatos } from '../datos';
import { cargarEntreno, kilos, rachaActual } from '../entreno';

const ruta = useRoute();

const progreso = ref(null);
const elegido = ref(null);

// No se guarda para la próxima vez: después de entrenar, los datos cambian
async function cargarProgreso() {
    progreso.value = await api('GET', '/progreso');

    // Se respeta el que ya estaba elegido; si no, el de /pique?ejercicio=7, que viene
    // de la ficha; y si no, el primero, que es el que más días ha hecho
    const { ejercicios } = progreso.value;

    elegido.value = [elegido.value, Number(ruta.query.ejercicio)].find((id) => ejercicios.includes(id)) ?? ejercicios[0] ?? null;
}

// Al ganar o perder un amigo cambian los ejercicios que se pueden elegir
function amigosCambiados() {
    // Si falla, se queda la lista que había
    cargarProgreso().catch(() => {});
}

const { datos: dias, cargando, fallo } = usarDatos(() => (elegido.value ? `/ejercicios/${elegido.value}/progreso` : null));

const racha = computed(() => rachaActual());

const opciones = computed(() =>
    progreso.value.ejercicios
        .map((id) => buscarEjercicio(id))
        .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')),
);

// Sin peso no hay RM: en flexiones o planchas se enseñan las repeticiones
const conRm = computed(() => (dias.value ?? []).some(({ rm }) => rm !== null));
const medida = computed(() => {
    if (!conRm.value) {
        return 'Repeticiones';
    }

    return buscarEjercicio(elegido.value).peso_corporal ? 'RM estimado, con tu peso' : 'RM estimado';
});
const puntos = computed(() =>
    (dias.value ?? [])
        .map(({ fecha, rm, repeticiones }) => ({ fecha, valor: conRm.value ? rm : repeticiones }))
        .filter(({ valor }) => valor !== null),
);

function formato(valor) {
    return conRm.value ? kilos(valor) : `${valor} ${valor === 1 ? 'repe' : 'repes'}`;
}
</script>

<template>
    <div class="pantalla">
        <header>
            <h1>Pique</h1>
            <AnadirAmigo @cambio="amigosCambiados" />
        </header>

        <Carga :tareas="[cargarCatalogo, cargarEntreno, cargarAmigos, cargarProgreso]">
            <Solicitudes @cambio="amigosCambiados" />

            <FichasAmigos />
            <section v-if="!amigos.lista.length && !amigos.recibidas.length && !amigos.enviadas.length" class="tarjeta">
                <p class="texto">Aún no tienes a nadie con quien picarte. Añade a un amigo con su email y comparad fuerza y racha.</p>
            </section>

            <section v-if="!progreso.ejercicios.length" class="tarjeta">
                <p class="texto">Aquí verás tu racha, tu fuerza por zonas y cómo evoluciona cada ejercicio. Apunta tu primer entreno para empezar.</p>
                <RouterLink to="/" class="boton">Ir a hoy</RouterLink>
            </section>

            <template v-else>
                <section class="tarjeta racha">
                    <Llama :tamano="34" />
                    <p class="numero">{{ racha }}</p>
                    <p class="ayuda">
                        {{ racha === 1 ? 'entreno' : 'entrenos seguidos' }} sin saltarte un día de tu rutina
                    </p>
                </section>

                <FuerzaZonas :peso="progreso.peso" :zonas="progreso.zonas" @cambio="amigosCambiados" />

                <section class="tarjeta">
                    <h2 class="rotulo">{{ puntos.length ? medida : 'Ejercicio' }}</h2>
                    <select v-model="elegido" aria-label="Ejercicio de la gráfica">
                        <option v-for="ejercicio in opciones" :key="ejercicio.id" :value="ejercicio.id">{{ ejercicio.nombre }}</option>
                    </select>

                    <p v-if="fallo" class="error" role="alert">No se ha podido cargar la gráfica. Revisa la conexión.</p>
                    <div v-else-if="puntos.length" class="grafica" :class="{ cargando }">
                        <GraficaLinea
                            :key="elegido"
                            :puntos="puntos"
                            :formato="formato"
                            :titulo="`${buscarEjercicio(elegido).nombre}, ${medida.toLowerCase()}`"
                        />
                        <p v-if="conRm" class="ayuda">
                            El RM es el peso que podrías levantar una sola vez. Se calcula con tus series y acierta más con 10 repeticiones o menos.
                        </p>
                    </div>
                    <p v-else-if="!cargando" class="ayuda">Tú todavía no lo has hecho.</p>

                    <!-- Con otra lista de amigos cambia la key, y Vue lo crea de nuevo: así se vuelve a pedir -->
                    <Ranking v-if="amigos.lista.length" :key="amigos.lista.map(({ id }) => id).join()" :ejercicio-id="elegido" />
                </section>
            </template>
        </Carga>
    </div>
</template>

<style scoped>
header {
    display: flex;
    align-items: center;
    justify-content: space-between;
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

.numero {
    font-family: var(--fuente-titulos);
    font-size: 44px;
    font-weight: 800;
    line-height: 1;
}

.grafica {
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.cargando {
    opacity: 0.5;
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
