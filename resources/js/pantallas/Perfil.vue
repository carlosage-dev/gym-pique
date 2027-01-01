<script setup>
import { computed, onUnmounted, reactive, ref, watch } from 'vue';
import { mensajeDe } from '../api';
import { enviar, olvidarPendientes, pendientes } from '../cola';
import Aviso from '../componentes/Aviso.vue';
import BorrarCuenta from '../componentes/BorrarCuenta.vue';
import EnTuMovil from '../componentes/EnTuMovil.vue';
import { aplicarAcento, guardarPerfil, iniciales, logout, sesion } from '../sesion';
import { TARJETAS } from '../tarjetas';

// Los mismos siete colores que acepta PerfilController
const COLORES = [
    { nombre: 'Amarillo flúor', hex: '#E4FF1A' },
    { nombre: 'Naranja', hex: '#FF6A13' },
    { nombre: 'Azul', hex: '#18C8FF' },
    { nombre: 'Rosa', hex: '#FF4FB8' },
    { nombre: 'Morado', hex: '#B26BFF' },
    { nombre: 'Verde', hex: '#3DFF8B' },
    { nombre: 'Rojo', hex: '#FF3B3B' },
];

const KCAL_MIN = 1200;
const KCAL_MAX = 5000;
const KCAL_INICIAL = 2600;

// Copia de los datos del usuario: hasta que no se guarda, no se toca la sesión
const datos = reactive({
    name: sesion.usuario.name,
    fecha_nacimiento: sesion.usuario.fecha_nacimiento,
    peso: sesion.usuario.peso,
    altura: sesion.usuario.altura,
    color_acento: sesion.usuario.color_acento,
    objetivo_kcal: sesion.usuario.objetivo_kcal,
});

const errores = ref({});
const enviando = ref(false);
const guardado = ref(false);

const nombreColor = computed(() => COLORES.find((color) => color.hex === datos.color_acento)?.nombre);

const kcalVisible = computed(() =>
    datos.objetivo_kcal === null
        ? 'Sin fijar'
        : datos.objetivo_kcal.toLocaleString('es-ES', { useGrouping: 'always' }),
);

function cambiarKcal(cantidad) {
    if (datos.objetivo_kcal === null) {
        datos.objetivo_kcal = KCAL_INICIAL;
        return;
    }

    datos.objetivo_kcal = Math.min(KCAL_MAX, Math.max(KCAL_MIN, datos.objetivo_kcal + cantidad));
}

// El color se ve al momento; si sales sin guardar, vuelve el que tenías
watch(() => datos.color_acento, aplicarAcento);
onUnmounted(() => aplicarAcento(sesion.usuario?.color_acento));

// Al tocar cualquier dato, desaparece el "Guardado"
watch(datos, () => {
    guardado.value = false;
});

function mostrarFallo(error) {
    errores.value = error.errores ?? {
        general: [mensajeDe(error, error.sinConexion ? 'Para esto hace falta conexión.' : 'Algo ha fallado. Espera un momento e inténtalo otra vez.')],
    };
}

async function guardar() {
    errores.value = {};
    guardado.value = false;
    enviando.value = true;

    try {
        await guardarPerfil(datos);
        guardado.value = true;
    } catch (error) {
        mostrarFallo(error);
    } finally {
        enviando.value = false;
    }
}

const avisoSalir = ref(null);
const saliendo = ref(false);

// Si queda algo por enviar se intenta antes. Si no se puede, se avisa: al salir se perdería
async function salir() {
    saliendo.value = true;
    await enviar();
    saliendo.value = false;

    if (pendientes.value.length) {
        avisoSalir.value.abrir();
    } else {
        cerrarSesion();
    }
}

async function cerrarSesion() {
    avisoSalir.value.cerrar();
    errores.value = {};
    saliendo.value = true;

    try {
        await logout(olvidarPendientes);
    } catch (error) {
        mostrarFallo(error);
    } finally {
        saliendo.value = false;
    }
}
</script>

<template>
    <div class="pantalla">
        <header>
            <RouterLink to="/" class="volver" aria-label="Volver a Hoy">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true">
                    <path d="M15 6l-6 6 6 6" />
                </svg>
            </RouterLink>
            <h1>Perfil</h1>
        </header>

        <section class="tarjeta persona">
            <span class="avatar grande">{{ iniciales }}</span>
            <div>
                <p class="nombre">{{ sesion.usuario?.name }}</p>
                <p class="ayuda">{{ sesion.usuario?.email }}</p>
            </div>
        </section>

        <RouterLink to="/tarjetas" class="tarjeta enlace">
            <span>
                <span class="nombre">Mi tarjeta del ranking</span>
                <span class="ayuda">{{ TARJETAS[sesion.usuario?.tarjeta]?.nombre }}</span>
            </span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true">
                <path d="M9 6l6 6-6 6" />
            </svg>
        </RouterLink>

        <form @submit.prevent="guardar">
            <section class="tarjeta">
                <h2 class="rotulo">Mis datos</h2>

                <label>
                    Nombre
                    <input v-model="datos.name" type="text" autocomplete="name" maxlength="255" required>
                </label>
                <p v-if="errores.name" class="error">{{ errores.name[0] }}</p>

                <div class="fila">
                    <label>
                        Peso (kg)
                        <input v-model="datos.peso" type="number" inputmode="decimal" step="any" min="20" max="400" placeholder="kg">
                    </label>
                    <label>
                        Estatura (cm)
                        <input v-model="datos.altura" type="number" inputmode="numeric" min="100" max="250" placeholder="cm">
                    </label>
                </div>
                <p v-if="errores.peso" class="error">Peso: {{ errores.peso[0] }}</p>
                <p v-if="errores.altura" class="error">Estatura: {{ errores.altura[0] }}</p>

                <label>
                    Fecha de nacimiento
                    <input v-model="datos.fecha_nacimiento" type="date" autocomplete="bday">
                </label>
                <p v-if="errores.fecha_nacimiento" class="error">{{ errores.fecha_nacimiento[0] }}</p>

                <p class="ayuda">El peso se usa para el gráfico de fuerza relativa.</p>
            </section>

            <section class="tarjeta">
                <div class="cabecera">
                    <h2 class="rotulo">Color de la app</h2>
                    <span class="ayuda">{{ nombreColor }}</span>
                </div>

                <div class="colores">
                    <button
                        v-for="color in COLORES"
                        :key="color.hex"
                        type="button"
                        :class="{ elegido: color.hex === datos.color_acento }"
                        :style="{ background: color.hex }"
                        :aria-label="color.nombre"
                        :aria-pressed="color.hex === datos.color_acento"
                        @click="datos.color_acento = color.hex"
                    />
                </div>
                <p v-if="errores.color_acento" class="error">{{ errores.color_acento[0] }}</p>
            </section>

            <section class="tarjeta">
                <div class="cabecera">
                    <div>
                        <p class="objetivo">Objetivo diario</p>
                        <p class="ayuda">Tu tope de kcal. Lo decides tú</p>
                    </div>
                    <div class="contador">
                        <button type="button" aria-label="Bajar objetivo" @click="cambiarKcal(-100)">−</button>
                        <span>{{ kcalVisible }}</span>
                        <button type="button" aria-label="Subir objetivo" @click="cambiarKcal(100)">+</button>
                    </div>
                </div>
                <p v-if="errores.objetivo_kcal" class="error">{{ errores.objetivo_kcal[0] }}</p>
            </section>

            <p v-if="guardado" class="guardado" role="status">Cambios guardados</p>

            <button class="guardar" :disabled="enviando">Guardar cambios</button>
        </form>

        <p v-if="errores.general" class="error" role="alert">{{ errores.general[0] }}</p>

        <EnTuMovil />

        <button type="button" class="salir" :disabled="saliendo" @click="salir">Cerrar sesión</button>
        <BorrarCuenta />

        <Aviso ref="avisoSalir" titulo="Hay cambios sin enviar">
            <p>Lo último que has apuntado todavía no ha llegado al servidor. Si cierras sesión ahora, se pierde.</p>
            <button type="button" class="boton" @click="avisoSalir.cerrar()">Me espero</button>
            <button type="button" class="boton secundario" @click="cerrarSesion">Cerrar sesión y perderlo</button>
        </Aviso>
    </div>
</template>

<style scoped>
.enlace {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
}

.enlace .ayuda {
    display: block;
}

form {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

header {
    display: flex;
    align-items: center;
    gap: 12px;
}

.persona {
    flex-direction: row;
    align-items: center;
    gap: 14px;
}

.persona div {
    min-width: 0;
    overflow-wrap: anywhere;
}

.avatar.grande {
    width: 60px;
    height: 60px;
    font-family: var(--fuente-titulos);
    font-size: 22px;
    font-weight: 800;
}

.nombre {
    font-family: var(--fuente-titulos);
    font-size: 22px;
    font-weight: 700;
    line-height: 1.2;
    text-transform: uppercase;
}

.fila {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
}

label {
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
    font-size: 12px;
    font-weight: 600;
    color: #a3a3a8;
}

input {
    width: 100%;
    height: 44px;
    padding: 0 10px;
    border: 1px solid #2e2e33;
    border-radius: 10px;
    background: #0b0b0c;
    font-size: 16px;
    color: #f5f5f2;
    color-scheme: dark;
}

.cabecera {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
}

.colores {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    gap: 6px;
}

.colores button {
    aspect-ratio: 1;
    max-width: 48px;
    border: 3px solid transparent;
    border-radius: 50%;
    cursor: pointer;
}

.colores .elegido {
    border-color: #f5f5f2;
}

.objetivo {
    font-size: 14px;
    font-weight: 700;
}

.contador {
    display: flex;
    align-items: center;
    gap: 10px;
}

.contador button {
    width: 40px;
    height: 40px;
    border-radius: 10px;
    background: #26262b;
    font-size: 18px;
    font-weight: 700;
    cursor: pointer;
}

.contador span {
    min-width: 66px;
    font-family: var(--fuente-titulos);
    font-size: 20px;
    font-weight: 800;
    text-align: center;
}

.guardar,
.salir {
    height: 46px;
    border-radius: 14px;
    font-weight: 700;
    cursor: pointer;
}

.guardar {
    background: var(--acento);
    font-weight: 800;
    text-transform: uppercase;
    color: #0b0b0c;
}

.guardar:disabled {
    opacity: 0.5;
}

.salir {
    background: #161618;
}

.guardado,
.error {
    font-size: 13px;
}

.guardado {
    text-align: center;
    color: var(--acento);
}

.error {
    color: #ff6b6b;
}
</style>
