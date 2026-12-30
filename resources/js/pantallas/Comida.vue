<script setup>
import { computed, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { mensajeDe } from '../api';
import Aviso from '../componentes/Aviso.vue';
import BuscadorAlimentos from '../componentes/BuscadorAlimentos.vue';
import Carga from '../componentes/Carga.vue';
import Contador from '../componentes/Contador.vue';
import Nutrientes from '../componentes/Nutrientes.vue';
import Volver from '../componentes/Volver.vue';
import { borrarComida, cargarAlimentos, cargarComidas, guardarComida, kcal, nombreComida, numero, sumar } from '../kcal';

const ruta = useRoute();
const router = useRouter();

// /kcal/comida es una nueva y /kcal/comida/5 cambia la 5
const id = Number(ruta.params.id) || null;

const comida = ref(null);
const guardando = ref(false);
const error = ref('');
const avisoBorrar = ref(null);

// El nombre que tendrá si no escribe ninguno
const nombreAutomatico = computed(() => {
    const posicion = kcal.comidas.findIndex((una) => una.id === id);

    return nombreComida({}, posicion === -1 ? kcal.comidas.length : posicion);
});

async function preparar() {
    await Promise.all([cargarAlimentos(), cargarComidas()]);

    if (!id) {
        // Es la misma que está en kcal.js: si sale sin guardar, al volver sigue como la dejó
        comida.value = kcal.nueva;

        return;
    }

    const guardada = kcal.comidas.find((una) => una.id === id);

    // Ya no existe: la ha borrado o era de otro día
    if (!guardada) {
        return router.replace('/kcal');
    }

    // Una copia: si sale sin guardar, no ha cambiado nada
    comida.value = { nombre: guardada.nombre, alimentos: guardada.alimentos.map((alimento) => ({ ...alimento })) };
}

function anadir(alimento) {
    comida.value.alimentos.push({ ...alimento, gramos: 100 });
}

function quitar(posicion) {
    comida.value.alimentos.splice(posicion, 1);
}

async function intentar(accion) {
    error.value = '';
    guardando.value = true;

    try {
        await accion();
        // replace en vez de push: el botón atrás no vuelve a una comida ya guardada
        await router.replace('/kcal');
    } catch (fallo) {
        error.value = mensajeDe(fallo);
    } finally {
        guardando.value = false;
    }
}

function borrar() {
    avisoBorrar.value.cerrar();
    intentar(() => borrarComida(id));
}
</script>

<template>
    <div class="pantalla">
        <header>
            <Volver a="/kcal" />
            <h1>{{ id ? 'Editar comida' : 'Nueva comida' }}</h1>
        </header>

        <Carga :tareas="[preparar]">
            <template v-if="comida">
                <label class="tarjeta">
                    Nombre
                    <input v-model="comida.nombre" type="text" maxlength="40" :placeholder="nombreAutomatico" autocomplete="off">
                </label>

                <BuscadorAlimentos :puestos="comida.alimentos.map((alimento) => alimento.id)" @elegir="anadir" />

                <form v-if="comida.alimentos.length" @submit.prevent="intentar(() => guardarComida(id, comida))">
                    <section class="tarjeta">
                        <h2 class="rotulo">En esta comida</h2>
                        <ul>
                            <li v-for="(alimento, posicion) in comida.alimentos" :key="alimento.id">
                                <div class="cabecera">
                                    <span class="nombre">
                                        {{ alimento.nombre }}
                                        <span v-if="alimento.preparacion || alimento.marca" class="detalle">{{ alimento.preparacion ?? alimento.marca }}</span>
                                    </span>
                                    <button type="button" :aria-label="`Quitar ${alimento.nombre}`" @click="quitar(posicion)">
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true">
                                            <path d="M6 6l12 12M18 6L6 18" />
                                        </svg>
                                    </button>
                                </div>
                                <div class="cantidad">
                                    <Contador v-model="alimento.gramos" etiqueta="Gramos" :paso="10" :min="1" :max="5000" />
                                    <p><b>{{ numero(sumar([alimento], 'kcal')) }}</b> kcal</p>
                                </div>
                            </li>
                        </ul>
                    </section>

                    <section class="tarjeta">
                        <p class="total">
                            <span class="rotulo">Total</span>
                            <span><b>{{ numero(sumar(comida.alimentos, 'kcal')) }}</b> kcal</span>
                        </p>
                        <Nutrientes :alimentos="comida.alimentos" />
                    </section>

                    <p v-if="error" class="error" role="alert">{{ error }}</p>

                    <button class="boton" :disabled="guardando">Guardar comida</button>
                </form>

                <p v-else-if="id" class="tarjeta ayuda">Sin alimentos no se puede guardar. Si no la quieres, bórrala.</p>

                <button v-if="id" type="button" class="boton secundario" :disabled="guardando" @click="avisoBorrar.abrir()">Borrar comida</button>

                <Aviso ref="avisoBorrar" titulo="¿Borrar esta comida?">
                    <p>Dejará de contar en las kcal de hoy.</p>
                    <button type="button" class="boton" @click="borrar">Borrar</button>
                    <button type="button" class="boton secundario" @click="avisoBorrar.cerrar()">Cancelar</button>
                </Aviso>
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

label {
    gap: 6px;
    font-size: 12px;
    font-weight: 600;
    color: #a3a3a8;
}

label input {
    height: 46px;
    padding: 0 14px;
    border: 1px solid #2e2e33;
    border-radius: 12px;
    background: #0b0b0c;
    font-size: 16px;
    color: #f5f5f2;
}

form {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

li {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 12px 0;
    border-bottom: 1px solid #222226;
}

li:first-child {
    padding-top: 0;
}

li:last-child {
    padding-bottom: 0;
    border-bottom: 0;
}

.cabecera {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
}

.cabecera button {
    display: flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    border-radius: 10px;
    background: #202024;
    cursor: pointer;
}

.nombre {
    min-width: 0;
    font-size: 14px;
    font-weight: 600;
    overflow-wrap: anywhere;
}

.detalle {
    font-weight: 400;
    color: var(--acento);
}

.cantidad {
    display: flex;
    align-items: flex-end;
    gap: 16px;
}

.cantidad p {
    flex: none;
    width: 92px;
    font-size: 13px;
    line-height: 44px;
    text-align: right;
    color: #a3a3a8;
}

b {
    font-family: var(--fuente-titulos);
    font-size: 22px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    color: #f5f5f2;
}

.total {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    font-size: 14px;
    color: #a3a3a8;
}

.total b {
    font-size: 34px;
    line-height: 1;
}
</style>
