<script setup>
import { computed, ref } from 'vue';
import { activarNotificaciones } from '../avisos';
import FilaAjuste from '../componentes/FilaAjuste.vue';
import Volver from '../componentes/Volver.vue';
import {
    alternarLibre,
    crono,
    empezarHiit,
    MODOS,
    pasarFase,
    preferencias,
    reiniciarLibre,
    tiempoLibre,
} from '../crono';
import { duracion } from '../fechas';
import { estaParada, pausar, quedaDe, seguir } from '../reloj';

const AVISOS = { alarma: 'Alarma', notificacion: 'Notificación' };
const FASES = { trabajo: 'Trabajo', descanso: 'Descanso', fin: 'Terminado' };

const esHiit = computed(() => preferencias.modo === 'hiit');
const { cuenta } = crono.hiit;

const parada = computed(() => (esHiit.value ? estaParada(cuenta) : crono.libre.desde === null && !crono.libre.acumulado));
const corriendo = computed(() => (esHiit.value ? cuenta.fin !== null : crono.libre.desde !== null));

// Lo que se ve dentro del aro
const vista = computed(() => {
    if (!esHiit.value) {
        return {
            fase: 'Cronómetro',
            tiempo: Math.floor(tiempoLibre() / 1000),
            texto: corriendo.value ? 'En marcha' : parada.value ? 'Sin límite de tiempo' : 'En pausa',
            parte: 1,
        };
    }

    const { fase, ronda } = crono.hiit;

    if (fase === 'fin') {
        return { fase: FASES.fin, tiempo: 0, texto: `${ronda} ${ronda === 1 ? 'ronda' : 'rondas'}`, parte: 0 };
    }

    const queda = quedaDe(cuenta);

    return {
        fase: FASES[fase ?? 'trabajo'],
        texto: `Ronda ${ronda} / ${preferencias.rondas}`,
        ...(parada.value
            ? { tiempo: preferencias.trabajo, parte: 1 }
            : { tiempo: Math.ceil(queda / 1000), parte: queda / cuenta.duracion }),
    };
});

const textoPrincipal = computed(() => {
    if (corriendo.value) {
        return 'Pausa';
    }

    return parada.value ? 'Empezar' : 'Seguir';
});

function principal() {
    if (!esHiit.value) {
        alternarLibre();
    } else if (corriendo.value) {
        pausar(cuenta);
    } else if (parada.value) {
        empezarHiit();
    } else {
        seguir(cuenta);
    }
}

// Vuelve al principio. Si estaba en pausa, se queda en pausa
function reiniciar() {
    if (!esHiit.value) {
        reiniciarLibre();

        return;
    }

    const seguira = corriendo.value;

    empezarHiit();

    if (!seguira) {
        pausar(cuenta);
    }
}

// Pasa a la fase siguiente. Si estaba en pausa, se queda en pausa
function saltar() {
    const seguira = corriendo.value;

    pasarFase();

    if (!seguira && !parada.value) {
        pausar(cuenta);
    }
}

const problema = ref('');

async function elegirAviso(aviso) {
    problema.value = aviso === 'notificacion' ? await activarNotificaciones() : '';
    preferencias.aviso = problema.value ? 'alarma' : aviso;
}
</script>

<template>
    <div class="pantalla">
        <header>
            <h1>Cronómetro</h1>
            <Volver a="/" cerrar />
        </header>

        <div class="modos" role="group" aria-label="Modo">
            <button
                v-for="(nombre, clave) in MODOS"
                :key="clave"
                type="button"
                :class="{ elegido: clave === preferencias.modo }"
                :aria-pressed="clave === preferencias.modo"
                @click="preferencias.modo = clave"
            >
                {{ nombre }}
            </button>
        </div>

        <!-- El aro es un degradado que da la vuelta: acento hasta donde queda tiempo y gris el resto -->
        <div
            class="aro"
            role="timer"
            :style="{ background: `conic-gradient(var(--acento) ${vista.parte * 360}deg, #202024 0deg)` }"
        >
            <div>
                <span class="rotulo">{{ vista.fase }}</span>
                <span class="tiempo">{{ duracion(vista.tiempo) }}</span>
                <span class="texto">{{ vista.texto }}</span>
            </div>
        </div>

        <template v-if="esHiit">
            <section class="ajustes">
                <FilaAjuste v-model="preferencias.trabajo" etiqueta="Trabajo" :paso="5" :min="5" :max="120" :formato="(valor) => `${valor} s`" />
                <FilaAjuste v-model="preferencias.descanso" etiqueta="Descanso" :paso="5" :min="5" :max="120" :formato="(valor) => `${valor} s`" />
                <FilaAjuste v-model="preferencias.rondas" etiqueta="Rondas" :min="1" :max="30" />
            </section>

            <div class="aviso">
                <span>Aviso al terminar</span>
                <div class="modos" role="group" aria-label="Aviso al terminar">
                    <button
                        v-for="(nombre, clave) in AVISOS"
                        :key="clave"
                        type="button"
                        :class="{ elegido: clave === preferencias.aviso }"
                        :aria-pressed="clave === preferencias.aviso"
                        @click="elegirAviso(clave)"
                    >
                        {{ nombre }}
                    </button>
                </div>
            </div>
            <p v-if="problema" class="ayuda" role="alert">{{ problema }}</p>
            <p class="ayuda">Deja la app abierta y en pantalla para oír los cambios. Con el móvil bloqueado o en otra app pueden no sonar.</p>
        </template>

        <div class="mandos">
            <button type="button" aria-label="Reiniciar" :disabled="parada" @click="reiniciar">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
                    <path d="M4 12a8 8 0 1 0 2.3-5.7M4 4v5h5" />
                </svg>
            </button>
            <button type="button" class="principal" :aria-label="textoPrincipal" @click="principal">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path :d="corriendo ? 'M6 5h4v14H6zM14 5h4v14h-4z' : 'M7 4l13 8-13 8z'" />
                </svg>
            </button>
            <button type="button" aria-label="Saltar" :disabled="parada || !esHiit" @click="saltar">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M5 5l10 7-10 7zM17 5h2v14h-2z" />
                </svg>
            </button>
        </div>
    </div>
</template>

<style scoped>
header,
.aviso {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
}

button {
    cursor: pointer;
}

.modos {
    display: flex;
    gap: 4px;
    padding: 4px;
    border-radius: 12px;
    background: #161618;
}

.modos button {
    flex: 1;
    height: 40px;
    border-radius: 9px;
    font-family: var(--fuente-titulos);
    font-size: 16px;
    font-weight: 700;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: #a3a3a8;
}

.modos .elegido {
    background: var(--acento);
    color: #0b0b0c;
}

.aro {
    display: flex;
    flex: none;
    align-self: center;
    width: 240px;
    height: 240px;
    padding: 14px;
    border-radius: 50%;
}

.aro div {
    display: flex;
    flex: 1;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 4px;
    border-radius: 50%;
    background: #0b0b0c;
}

.tiempo {
    font-family: var(--fuente-titulos);
    font-size: 76px;
    font-weight: 800;
    line-height: 1;
    font-variant-numeric: tabular-nums;
}

.texto {
    max-width: 160px;
    font-size: 13px;
    line-height: 1.3;
    text-align: center;
    color: #a3a3a8;
}

.ajustes {
    padding: 0 14px;
    border-radius: 18px;
    background: #161618;
}

.aviso {
    font-size: 13px;
    color: #c9c9ce;
}

.aviso button {
    padding: 0 12px;
    font-family: inherit;
    font-size: 13px;
    font-weight: 600;
    letter-spacing: 0;
    text-transform: none;
}

.aviso .elegido {
    background: #f5f5f2;
}

.mandos {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 22px;
    padding: 4px 0;
}

.mandos button {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 52px;
    height: 52px;
    border-radius: 50%;
    background: #1c1c1f;
}

.mandos button:disabled {
    cursor: default;
    opacity: 0.35;
}

.mandos .principal {
    width: 72px;
    height: 72px;
    background: var(--acento);
    color: #0b0b0c;
}
</style>
