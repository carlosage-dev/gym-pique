<script setup>
import { computed, ref, watch } from 'vue';
import { mensajeDe } from '../api';
import { alimentos, buscarProductos } from '../kcal';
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

const texto = ref('');
const estado = ref(null);

// Los de Open Food Facts. null = todavía no se han pedido
const productos = ref(null);
const buscando = ref(false);
const error = ref('');

const busqueda = computed(() => texto.value.trim());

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

// Al cambiar el texto, los productos que había ya no son de esa búsqueda
watch(busqueda, () => {
    productos.value = null;
    error.value = '';
});

// Solo al pulsar el botón: Open Food Facts no permite buscar a cada letra
async function buscar() {
    const pedido = busqueda.value;

    if (pedido.length < 3 || buscando.value) {
        return;
    }

    error.value = '';
    buscando.value = true;

    try {
        const lista = await buscarProductos(pedido);

        // Si mientras tanto ha escrito otra cosa, esta respuesta ya no vale
        if (pedido === busqueda.value) {
            productos.value = lista;
        }
    } catch (fallo) {
        error.value = mensajeDe(fallo, 'No se ha podido buscar. Revisa la conexión e inténtalo otra vez.');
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
    <form class="tarjeta" role="search" @submit.prevent="buscar">
        <input
            v-model="texto"
            type="search"
            maxlength="60"
            placeholder="Busca un alimento"
            aria-label="Busca un alimento"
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

            <template v-if="productos">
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
                <p v-else class="ayuda">No hay ninguno con ese nombre. Prueba con menos palabras o sin la marca.</p>
                <p class="ayuda">
                    Datos de
                    <a href="https://world.openfoodfacts.org" target="_blank" rel="noopener">Open Food Facts</a>, que los rellena
                    la gente. Compáralos con la etiqueta.
                </p>
            </template>

            <button v-else-if="busqueda.length > 2" class="boton secundario" :disabled="buscando">
                {{ buscando ? 'Buscando…' : 'Buscar en productos de supermercado' }}
            </button>

            <p v-if="error" class="error" role="alert">{{ error }}</p>
        </template>
    </form>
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
