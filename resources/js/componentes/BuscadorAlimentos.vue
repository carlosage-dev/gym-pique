<script setup>
import { computed, onUnmounted, ref, watch } from 'vue';
import { api, mensajeDe } from '../api';
import { usarDatos } from '../datos';
import { alimentos } from '../kcal';
import { coincide, normalizar } from '../texto';
import FilaAlimento from './FilaAlimento.vue';

const props = defineProps({
    // Los ids de los que ya están en la comida
    puestos: { type: Array, required: true },
});

const emit = defineEmits(['elegir']);

// Las claves son las de la columna "estado". Crudo incluye lo que está en seco, y hecho es plancha, horno o frito
const ESTADOS = [
    { clave: null, nombre: 'Todos' },
    { clave: 'crudo', nombre: 'Crudo' },
    { clave: 'cocido', nombre: 'Cocido' },
    { clave: 'hecho', nombre: 'Hecho' },
];

const MAXIMO = 10;

// Lo que hay que esperar sin que escriba para buscar en el servidor, en milisegundos
const PAUSA = 300;

const texto = ref('');
const estado = ref(null);

const busqueda = computed(() => texto.value.trim());

// Los productos de nuestra base de datos se buscan solos, cuando deja de escribir un momento.
// Con menos de tres letras saldrían miles
const pedida = ref('');
let espera;

const { datos: guardados, fallo } = usarDatos(() =>
    pedida.value.length > 2 ? `/alimentos/productos?buscar=${encodeURIComponent(pedida.value)}` : null,
);

// Los que se piden a Open Food Facts con el botón. null = no se han pedido
const nuevos = ref(null);
const buscando = ref(false);
const error = ref('');

watch(busqueda, (escrito) => {
    clearTimeout(espera);
    espera = setTimeout(() => (pedida.value = escrito), PAUSA);

    // Los de antes ya no son de esta búsqueda
    nuevos.value = null;
    error.value = '';
});

// Si sale de la pantalla antes de que acabe la pausa, ya no hay que buscar
onUnmounted(() => clearTimeout(espera));

const productos = computed(() => {
    const lista = guardados.value ?? [];
    const ids = lista.map((producto) => producto.id);

    return [...lista, ...(nuevos.value ?? []).filter((producto) => !ids.includes(producto.id))];
});

const encontrados = computed(() => {
    const inicio = normalizar(busqueda.value);
    const lista = alimentos.lista.filter(
        (alimento) =>
            (estado.value === null || alimento.estado === estado.value) &&
            coincide(`${alimento.nombre} ${alimento.preparacion ?? ''}`, busqueda.value),
    );

    // Primero el que se llama justo así ("sal"), después los que empiezan así ("salmón") y luego los demás
    const puesto = ({ nombre }) => {
        const normalizado = normalizar(nombre);

        return normalizado === inicio ? 0 : normalizado.startsWith(inicio) ? 1 : 2;
    };

    return lista.sort((uno, otro) => puesto(uno) - puesto(otro));
});

// Con botón, porque Open Food Facts limita las búsquedas
async function buscarFuera() {
    const pedido = busqueda.value;

    error.value = '';
    buscando.value = true;

    try {
        const lista = await api('GET', `/alimentos/open-food-facts?buscar=${encodeURIComponent(pedido)}`);

        // Si mientras tanto ha escrito otra cosa, esta respuesta ya no vale
        if (pedido === busqueda.value) {
            nuevos.value = lista;
        }
    } catch (motivo) {
        error.value = mensajeDe(motivo, 'No se ha podido buscar. Revisa la conexión e inténtalo otra vez.');
    } finally {
        buscando.value = false;
    }
}

function elegir(alimento) {
    emit('elegir', alimento);
    texto.value = '';
}
</script>

<template>
    <section class="tarjeta" role="search">
        <input
            v-model="texto"
            type="search"
            maxlength="60"
            placeholder="Alimento o código de barras"
            aria-label="Alimento o código de barras"
            autocomplete="off"
            enterkeyhint="search"
        >

        <p v-if="!busqueda" class="ayuda">
            Elígelo como lo hayas pesado: 100 g de arroz en seco no tienen las mismas kcal que 100 g ya cocido.
        </p>

        <template v-else>
            <div class="estados" role="group" aria-label="Cómo está">
                <button
                    v-for="uno in ESTADOS"
                    :key="uno.nombre"
                    type="button"
                    :class="{ elegido: uno.clave === estado }"
                    :aria-pressed="uno.clave === estado"
                    @click="estado = uno.clave"
                >
                    {{ uno.nombre }}
                </button>
            </div>

            <ul v-if="encontrados.length">
                <FilaAlimento
                    v-for="alimento in encontrados.slice(0, MAXIMO)"
                    :key="alimento.id"
                    :alimento="alimento"
                    :puesto="puestos.includes(alimento.id)"
                    @elegir="elegir(alimento)"
                />
            </ul>
            <p v-else class="ayuda">No está entre los alimentos comunes.</p>
            <p v-if="encontrados.length > MAXIMO" class="ayuda">
                Hay {{ encontrados.length - MAXIMO }} más. Escribe otra palabra para afinar.
            </p>

            <template v-if="busqueda.length > 2 && estado === null">
                <h3 class="rotulo">Productos de supermercado</h3>
                <ul v-if="productos.length">
                    <FilaAlimento
                        v-for="producto in productos"
                        :key="producto.id"
                        :alimento="producto"
                        :puesto="puestos.includes(producto.id)"
                        @elegir="elegir(producto)"
                    />
                </ul>
                <p v-else-if="fallo" class="ayuda">No se han podido cargar. Revisa la conexión.</p>
                <p v-else-if="guardados" class="ayuda">No hay ninguno con datos fiables. Prueba con menos palabras.</p>

                <p v-if="productos.length" class="ayuda">
                    ¿Varios parecidos? Escribe el código de barras del envase. Los datos son de
                    <a href="https://world.openfoodfacts.org" target="_blank" rel="noopener">Open Food Facts</a> y los rellena la
                    gente: compáralos con la etiqueta.
                </p>

                <button v-if="!nuevos" type="button" class="boton secundario" :disabled="buscando" @click="buscarFuera">
                    {{ buscando ? 'Buscando…' : 'Buscar más en Open Food Facts' }}
                </button>
                <p v-else class="ayuda">Open Food Facts no tiene más con datos fiables.</p>
            </template>

            <p v-if="error" class="error" role="alert">{{ error }}</p>
        </template>
    </section>
</template>

<style scoped>
input {
    height: 46px;
    padding: 0 14px;
    border: 1px solid #2e2e33;
    border-radius: 12px;
    background: #0b0b0c;
    font-size: 16px;
}

.estados {
    display: flex;
    gap: 6px;
    overflow-x: auto;
    scrollbar-width: none;
}

.estados button {
    flex: none;
    height: 36px;
    padding: 0 12px;
    border-radius: 18px;
    background: #202024;
    font-size: 13px;
    font-weight: 600;
    color: #c9c9ce;
    cursor: pointer;
}

.estados button.elegido {
    background: var(--acento);
    color: #0b0b0c;
}

.boton {
    font-size: 16px;
    letter-spacing: 0.03em;
}

a {
    text-decoration: underline;
}
</style>
