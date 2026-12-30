<script setup>
import { computed, ref } from 'vue';
import { mensajeDe } from '../api';
import { buscarEjercicio, cargarCatalogo, grupoPrincipal } from '../catalogo';
import Carga from '../componentes/Carga.vue';
import Contador from '../componentes/Contador.vue';
import Semana from '../componentes/Semana.vue';
import SubirPeso from '../componentes/SubirPeso.vue';
import { cargarEntreno, kilos, pesoDe, pesoRecomendado } from '../entreno';
import { DIAS, duracion } from '../fechas';
import {
    cargarRutina,
    diaDe,
    guardarDia,
    minutosDia,
    planificarPeso,
    rutina,
    tituloAutomatico,
    tituloDia,
} from '../rutina';

const dia = computed(() => diaDe(rutina.diaElegido));
const nombreDia = computed(() => DIAS[rutina.diaElegido - 1].nombre);
const otrosDias = computed(() => rutina.dias.filter((otro) => otro.dia_semana !== rutina.diaElegido));

// Mientras se edita se trabaja con una copia: si cancela, no ha cambiado nada
const borrador = ref(null);
const guardando = ref(false);
const error = ref('');

function elegirDia(numero) {
    borrador.value = null;
    error.value = '';
    rutina.diaElegido = numero;
}

function editar() {
    borrador.value = {
        nombre: dia.value.nombre,
        descanso_ejercicios: dia.value.descanso_ejercicios,
        ejercicios: dia.value.ejercicios.map((plan) => ({ ...plan })),
    };
}

async function intentar(accion) {
    error.value = '';
    guardando.value = true;

    try {
        await accion();
    } catch (fallo) {
        error.value = mensajeDe(fallo);
    } finally {
        guardando.value = false;
    }
}

function guardar(datos) {
    intentar(async () => {
        await guardarDia(rutina.diaElegido, datos);
        borrador.value = null;
    });
}

function subir(posicion) {
    const [plan] = borrador.value.ejercicios.splice(posicion, 1);

    borrador.value.ejercicios.splice(posicion - 1, 0, plan);
}

function quitar(posicion) {
    borrador.value.ejercicios.splice(posicion, 1);
}
</script>

<template>
    <div class="pantalla">
        <header>
            <h1>Mi rutina</h1>
            <button v-if="dia.ejercicios.length && !borrador" type="button" class="editar" @click="editar">Editar día</button>
        </header>

        <Carga :tareas="[cargarCatalogo, cargarRutina, cargarEntreno]">
            <Semana :elegidos="[rutina.diaElegido]" @elegir="elegirDia" />

            <div class="dia">
                <div>
                    <p class="rotulo">{{ nombreDia }}</p>
                    <h2>{{ tituloDia(rutina.diaElegido) }}</h2>
                </div>
                <p v-if="dia.ejercicios.length" class="ayuda">
                    {{ dia.ejercicios.length }} {{ dia.ejercicios.length === 1 ? 'ejercicio' : 'ejercicios' }} ·
                    ~{{ minutosDia(rutina.diaElegido) }} min
                </p>
            </div>

            <!-- Editando el día -->
            <form v-if="borrador" @submit.prevent="guardar(borrador)">
                <section class="tarjeta">
                    <label>
                        Nombre del día
                        <input v-model="borrador.nombre" type="text" maxlength="40" :placeholder="tituloAutomatico(rutina.diaElegido)">
                    </label>
                    <Contador v-model="borrador.descanso_ejercicios" etiqueta="Descanso entre ejercicios" tiempo :paso="15" :max="600" />
                </section>

                <section v-for="(plan, posicion) in borrador.ejercicios" :key="plan.ejercicio_id" class="tarjeta">
                    <div class="cabecera">
                        <span class="nombre">{{ buscarEjercicio(plan.ejercicio_id).nombre }}</span>
                        <button v-if="posicion > 0" type="button" aria-label="Subir un puesto" @click="subir(posicion)">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true">
                                <path d="M12 19V5M5 12l7-7 7 7" />
                            </svg>
                        </button>
                        <button type="button" aria-label="Quitar del día" @click="quitar(posicion)">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true">
                                <path d="M6 6l12 12M18 6L6 18" />
                            </svg>
                        </button>
                    </div>
                    <div class="contadores">
                        <Contador v-model="plan.series_objetivo" etiqueta="Series" :min="1" :max="10" />
                        <Contador v-model="plan.repeticiones_objetivo" etiqueta="Repes" :min="1" :max="300" />
                        <Contador v-model="plan.peso_objetivo" etiqueta="Peso (kg), opcional" :paso="2.5" />
                        <Contador v-model="plan.descanso_objetivo" etiqueta="Descanso entre series" tiempo :paso="15" :max="600" />
                    </div>
                </section>

                <p v-if="!borrador.ejercicios.length" class="tarjeta">Si guardas sin ejercicios, será un día de descanso.</p>
                <p v-if="error" class="error" role="alert">{{ error }}</p>

                <button class="boton" :disabled="guardando">Guardar</button>
                <button type="button" class="boton secundario" @click="elegirDia(rutina.diaElegido)">Cancelar</button>
            </form>

            <!-- Viendo el día -->
            <template v-else>
                <ul v-if="dia.ejercicios.length" class="tarjeta">
                    <li v-for="plan in dia.ejercicios" :key="plan.ejercicio_id">
                        <RouterLink :to="`/ejercicios/${plan.ejercicio_id}`">
                            <span class="nombre">
                                {{ buscarEjercicio(plan.ejercicio_id).nombre }}
                                <span class="detalle">
                                    {{ grupoPrincipal(buscarEjercicio(plan.ejercicio_id)).nombre }} · Descanso {{ duracion(plan.descanso_objetivo) }}
                                </span>
                            </span>
                            <span class="objetivo">
                                {{ plan.series_objetivo }}×{{ plan.repeticiones_objetivo }}
                                <template v-if="pesoRecomendado(plan)"> · {{ kilos(pesoDe(plan)) }}</template>
                            </span>
                            <span v-if="pesoDe(plan) > 0 && !pesoRecomendado(plan)" class="peso">{{ kilos(pesoDe(plan)) }}</span>
                        </RouterLink>
                        <SubirPeso
                            v-if="pesoRecomendado(plan)"
                            :peso="pesoRecomendado(plan)"
                            :al-subir="(peso) => intentar(() => planificarPeso(rutina.diaElegido, plan.ejercicio_id, peso))"
                        />
                    </li>
                    <li v-if="dia.ejercicios.length > 1" class="entre">
                        <span>Descanso entre ejercicios</span>
                        <span>{{ duracion(dia.descanso_ejercicios) }}</span>
                    </li>
                </ul>

                <section v-else class="tarjeta">
                    <p>Día de descanso. Si quieres entrenar, añade ejercicios.</p>
                    <div v-if="otrosDias.length" class="copiar">
                        <button
                            v-for="otro in otrosDias"
                            :key="otro.dia_semana"
                            type="button"
                            :disabled="guardando"
                            @click="guardar(otro)"
                        >
                            Copiar el {{ DIAS[otro.dia_semana - 1].nombre.toLowerCase() }}
                        </button>
                    </div>
                </section>

                <p v-if="error" class="error" role="alert">{{ error }}</p>

                <RouterLink :to="`/ejercicios?dia=${rutina.diaElegido}`" class="anadir">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true">
                        <path d="M12 5v14M5 12h14" />
                    </svg>
                    Añadir ejercicio
                </RouterLink>
            </template>
        </Carga>
    </div>
</template>

<style scoped>
header,
.cabecera {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
}

header {
    min-height: 48px;
}

button {
    cursor: pointer;
}

.editar {
    height: 40px;
    padding: 0 14px;
    border: 1px solid #2e2e33;
    border-radius: 12px;
    background: #161618;
    font-size: 13px;
    font-weight: 600;
}

.dia {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 8px;
}

.dia .ayuda {
    flex: none;
    padding-bottom: 4px;
}

h2 {
    font-family: var(--fuente-titulos);
    font-size: 30px;
    font-weight: 700;
    line-height: 1.05;
    text-transform: uppercase;
}

form {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

label {
    display: flex;
    flex-direction: column;
    gap: 4px;
    font-size: 11px;
    font-weight: 600;
    color: #a3a3a8;
}

label input {
    height: 44px;
    padding: 0 12px;
    border: 1px solid #2e2e33;
    border-radius: 10px;
    background: #0b0b0c;
    font-size: 16px;
    color: #f5f5f2;
}

.cabecera button {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    border-radius: 10px;
    background: #202024;
}

.contadores {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
}

ul.tarjeta {
    gap: 0;
    padding: 4px 14px;
}

li {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 0;
    border-bottom: 1px solid #222226;
}

li:last-child {
    border-bottom: 0;
}

li a {
    display: flex;
    flex: 1;
    align-items: center;
    gap: 10px;
    min-width: 0;
}

.entre {
    justify-content: space-between;
    font-size: 13px;
    color: #a3a3a8;
}

.nombre {
    flex: 1;
    font-size: 14px;
    font-weight: 600;
}

.detalle {
    display: block;
    margin-top: 2px;
    font-size: 12px;
    font-weight: 400;
    color: #a3a3a8;
}

.objetivo {
    font-size: 13px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    color: #c9c9ce;
}

.peso {
    min-width: 58px;
    padding: 6px 8px;
    border-radius: 8px;
    background: #202024;
    font-size: 14px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    text-align: center;
}

section p {
    font-size: 14px;
    line-height: 1.5;
}

.copiar {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
}

.copiar button {
    height: 40px;
    padding: 0 12px;
    border-radius: 10px;
    background: #26262b;
    font-size: 13px;
    font-weight: 600;
}

.anadir {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    height: 48px;
    border: 1.5px dashed #3a3a40;
    border-radius: 12px;
    font-size: 14px;
    font-weight: 600;
}

.anadir svg {
    color: var(--acento);
}
</style>
