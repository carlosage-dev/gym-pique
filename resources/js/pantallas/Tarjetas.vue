<script setup>
import { computed, ref } from 'vue';
import { mensajeDe } from '../api';
import Carga from '../componentes/Carga.vue';
import TarjetaUsuario from '../componentes/TarjetaUsuario.vue';
import Volver from '../componentes/Volver.vue';
import { fechaCorta } from '../fechas';
import { nombreCorto } from '../nombres';
import { sesion } from '../sesion';
import { cargarConstancia, constancia, elegirTarjeta, estaDesbloqueada, LATA_DIVINA, LOGROS, TARJETAS } from '../tarjetas';

const error = ref('');
const enviando = ref(false);

// Primero las gratis (logro null), después un grupo por cada logro de constancia y, al final, la del minijuego
const grupos = computed(() =>
    [null, ...Object.keys(LOGROS), LATA_DIVINA].map((logro) => ({
        logro,
        titulo: { null: 'Gratis', [LATA_DIVINA]: 'Minijuego' }[logro] ?? `${LOGROS[logro]} sin fallar`,
        tarjetas: Object.keys(TARJETAS).filter((clave) => constancia.requisitos[clave] === logro),
    })),
);

// El siguiente logro que le queda por conseguir
const siguiente = computed(() => Object.keys(LOGROS).find((logro) => !(logro in constancia.conseguidos)));

// Lo que falta para ganarla
function pendiente(logro) {
    return logro === LATA_DIVINA ? 'Caza la lata divina' : faltan(logro);
}

function faltan(logro) {
    const dias = Math.max(1, constancia.metas[logro] - constancia.dias);

    return dias === 1 ? 'Te falta 1 día' : `Te faltan ${dias} días`;
}

async function elegir(clave) {
    error.value = '';
    enviando.value = true;

    try {
        await elegirTarjeta(clave);
    } catch (fallo) {
        error.value = mensajeDe(fallo);
    } finally {
        enviando.value = false;
    }
}
</script>

<template>
    <div class="pantalla">
        <header>
            <Volver a="/perfil" />
            <h1>Mi tarjeta</h1>
        </header>
        <p class="ayuda">Así te ven tus amigos en el ranking. Casi todas usan el color de tu perfil.</p>

        <Carga :tareas="[cargarConstancia]">
            <section class="tarjeta">
                <h2 class="rotulo">Constancia</h2>
                <p class="dias">
                    <strong>{{ constancia.dias }}</strong> {{ constancia.dias === 1 ? 'día' : 'días' }} sin saltarte tu rutina
                </p>

                <template v-if="siguiente">
                    <progress :value="constancia.dias" :max="constancia.metas[siguiente]" :aria-label="`Camino a ${LOGROS[siguiente]}`" />
                    <p class="ayuda">{{ faltan(siguiente) }} para cumplir {{ LOGROS[siguiente] }}. Las tarjetas que ya tienes no se pierden.</p>
                </template>
                <p v-else class="ayuda">Un año entero. Las tienes todas.</p>

                <p v-if="constancia.descanso" class="ayuda descanso">
                    <strong>Semana de descanso gastada.</strong> Tendrás otra el {{ fechaCorta(constancia.descanso) }}. Hasta entonces, si fallas un día la cuenta vuelve a cero.
                </p>
                <p v-else class="ayuda descanso">
                    <strong>Tienes una semana de descanso.</strong> Si fallas un día empieza sola: durante 7 días la cuenta se para, pero no vuelve a cero. Hay una cada 3 meses.
                </p>
            </section>

            <p v-if="error" class="error" role="alert">{{ error }}</p>

            <section v-for="grupo in grupos" :key="grupo.logro ?? 'gratis'" class="grupo">
                <div class="cabecera">
                    <h2>{{ grupo.titulo }}</h2>
                    <span v-if="grupo.logro" class="ayuda">
                        {{ constancia.conseguidos[grupo.logro] ? `Conseguido el ${fechaCorta(constancia.conseguidos[grupo.logro])}` : pendiente(grupo.logro) }}
                    </span>
                </div>

                <ul>
                    <!-- Solo se mueve la que lleva: todas a la vez van a tirones en los móviles con unos años -->
                    <li v-for="clave in grupo.tarjetas" :key="clave" :class="{ bloqueada: !estaDesbloqueada(clave), elegida: sesion.usuario?.tarjeta === clave }">
                        <TarjetaUsuario
                            :tarjeta="clave"
                            :color="sesion.usuario?.color_acento"
                            :puesto="1"
                            :nombre="nombreCorto(sesion.usuario?.name ?? '')"
                            valor="100"
                            unidad="kg"
                            entera
                            :quieta="sesion.usuario?.tarjeta !== clave"
                        />
                        <div class="pie">
                            <span class="nombre">{{ TARJETAS[clave].nombre }} <span class="ayuda">{{ TARJETAS[clave].tema }}</span></span>
                            <span v-if="!estaDesbloqueada(clave)" class="estado">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true">
                                    <path d="M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3" />
                                </svg>
                                Bloqueada
                            </span>
                            <button v-else type="button" :disabled="enviando" :aria-pressed="sesion.usuario?.tarjeta === clave" :aria-label="`Usar ${TARJETAS[clave].nombre}`" @click="elegir(clave)">
                                {{ sesion.usuario?.tarjeta === clave ? 'La llevas' : 'Usar' }}
                            </button>
                        </div>
                    </li>
                </ul>
            </section>
        </Carga>
    </div>
</template>

<style scoped>
header {
    display: flex;
    align-items: center;
    gap: 12px;
}

.dias {
    font-size: 14px;
}

.dias strong {
    margin-right: 4px;
    font-family: var(--fuente-titulos);
    font-size: 34px;
    font-weight: 800;
    line-height: 1;
}

.descanso {
    padding-top: 10px;
    border-top: 1px solid #26262b;
}

.descanso strong {
    font-weight: 600;
    color: #f5f5f2;
}

progress {
    width: 100%;
    height: 8px;
    border: 0;
    border-radius: 4px;
    overflow: hidden;
    background: #26262b;
    accent-color: var(--acento);
}

progress::-webkit-progress-bar {
    background: #26262b;
}

progress::-webkit-progress-value {
    background: var(--acento);
}

progress::-moz-progress-bar {
    background: var(--acento);
}

.grupo {
    display: flex;
    flex-direction: column;
    gap: 14px;
    padding-top: 12px;
}

.cabecera {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 12px;
}

h2:not(.rotulo) {
    font-family: var(--fuente-titulos);
    font-size: 22px;
    font-weight: 700;
    text-transform: uppercase;
}

ul {
    display: flex;
    flex-direction: column;
    gap: 22px;
}

li {
    position: relative;
}

.bloqueada .tarjeta-usuario {
    filter: grayscale(0.9) brightness(0.55);
}

.pie {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    min-height: 44px;
    margin-top: 6px;
    font-size: 14px;
    font-weight: 600;
}

.nombre .ayuda {
    margin-left: 4px;
    font-weight: 400;
}

.estado {
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: 13px;
    color: #a3a3a8;
}

.pie button {
    height: 36px;
    padding: 0 16px;
    border-radius: 10px;
    background: #26262b;
    font-size: 13px;
    font-weight: 700;
    cursor: pointer;
}

/* El botón ocupa también la tarjeta: se puede tocar en cualquier sitio */
.pie button::after {
    content: '';
    position: absolute;
    inset: 0;
}

.elegida .pie button {
    background: var(--acento);
    color: #0b0b0c;
}
</style>
