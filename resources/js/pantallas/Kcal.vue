<script setup>
import { computed } from 'vue';
import Carga from '../componentes/Carga.vue';
import Nutrientes from '../componentes/Nutrientes.vue';
import { cargarComidas, kcal, nombreComida, numero, sumar } from '../kcal';
import { sesion } from '../sesion';

const objetivo = computed(() => sesion.usuario?.objetivo_kcal ?? null);

// flatMap junta en una sola lista los alimentos de todas las comidas
const alimentosDeHoy = computed(() => kcal.comidas.flatMap((comida) => comida.alimentos));
const total = computed(() => Math.round(sumar(alimentosDeHoy.value, 'kcal')));

// Positivo: las que quedan. Negativo: las que se ha pasado
const quedan = computed(() => objetivo.value - total.value);

// Si se pasa, la barra entera es lo que ha comido, y lo que sobra del objetivo va a rayas
const largoBarra = computed(() => Math.max(objetivo.value, total.value));

function porcentaje(cantidad) {
    return `${(cantidad / largoBarra.value) * 100}%`;
}

// "Pechuga de pollo 150 g · Arroz blanco 100 g"
function resumen(comida) {
    return comida.alimentos.map((alimento) => `${alimento.nombre} ${numero(alimento.gramos)} g`).join(' · ');
}
</script>

<template>
    <div class="pantalla">
        <h1>Kcal</h1>

        <Carga :tareas="[cargarComidas]">
            <section class="tarjeta">
                <h2 class="rotulo">Hoy</h2>
                <p class="total">
                    <b>{{ numero(total) }}</b>
                    <template v-if="objetivo"> / {{ numero(objetivo) }}</template> kcal
                </p>

                <template v-if="objetivo">
                    <div class="barra" role="img" :aria-label="`${numero(total)} de ${numero(objetivo)} kcal`">
                        <!-- Un tramo por comida -->
                        <span
                            v-for="comida in kcal.comidas"
                            :key="comida.id"
                            class="tramo"
                            :style="{ width: porcentaje(sumar(comida.alimentos, 'kcal')) }"
                        />
                        <span v-if="quedan < 0" class="exceso" :style="{ left: porcentaje(objetivo) }" />
                    </div>

                    <p v-if="quedan >= 0" class="ayuda">Quedan {{ numero(quedan) }} kcal</p>
                    <p v-else class="pasado" role="status">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">
                            <path d="M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M12 11v5M12 7.6v.1" />
                        </svg>
                        <span>Te has pasado <b>{{ numero(-quedan) }} kcal</b> de tu objetivo. Es solo un dato.</span>
                    </p>
                </template>
                <RouterLink v-else to="/perfil" class="ayuda enlace">Pon tu objetivo de kcal en el perfil para ver la barra</RouterLink>

                <Nutrientes v-if="alimentosDeHoy.length" :alimentos="alimentosDeHoy" />
            </section>

            <section v-if="kcal.comidas.length" class="tarjeta">
                <h2 class="rotulo">Comidas de hoy</h2>
                <ul>
                    <li v-for="(comida, posicion) in kcal.comidas" :key="comida.id">
                        <RouterLink :to="`/kcal/comida/${comida.id}`">
                            <span class="texto">
                                <span class="nombre">{{ nombreComida(comida, posicion) }}</span>
                                <span class="ayuda">{{ resumen(comida) }}</span>
                            </span>
                            <span class="kcal">{{ numero(sumar(comida.alimentos, 'kcal')) }} kcal</span>
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" role="img" aria-label="Editar">
                                <path d="M9 6l6 6-6 6" />
                            </svg>
                        </RouterLink>
                    </li>
                </ul>
            </section>

            <RouterLink to="/kcal/comida" class="boton">
                {{ kcal.nueva.alimentos.length ? 'Seguir con la comida a medias' : 'Nueva comida' }}
            </RouterLink>

            <p class="ayuda nota">
                TuPiqueFit solo suma lo que apuntas: no te dice cuánto comer. Para eso, consulta a un dietista-nutricionista. Las comidas
                son del día y mañana se empieza de cero.
            </p>
        </Carga>
    </div>
</template>

<style scoped>
.total {
    font-size: 16px;
    color: #a3a3a8;
}

.total b {
    font-family: var(--fuente-titulos);
    font-size: 54px;
    font-weight: 700;
    line-height: 1;
    font-variant-numeric: tabular-nums;
    color: #f5f5f2;
}

.barra {
    position: relative;
    display: flex;
    height: 14px;
    border-radius: 7px;
    background: #26262b;
    /* Recorta los tramos con las esquinas redondeadas de la barra */
    overflow: hidden;
}

.tramo {
    flex: none;
    border-right: 2px solid #161618;
    background: var(--acento);
    transition: width 0.4s ease;
}

.exceso {
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    border-left: 3px solid #161618;
    background: repeating-linear-gradient(135deg, transparent 0 4px, rgb(0 0 0 / 55%) 4px 8px);
}

.pasado {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 12px;
    border: 1px solid var(--acento);
    border-radius: 12px;
    font-size: 14px;
    line-height: 1.4;
}

.pasado svg {
    flex: none;
    color: var(--acento);
}

.enlace {
    text-decoration: underline;
}

li {
    border-bottom: 1px solid #222226;
}

li:last-child {
    border-bottom: 0;
}

li a {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 0;
}

li:last-child a {
    padding-bottom: 0;
}

.texto {
    flex: 1;
    min-width: 0;
}

.nombre {
    display: block;
    font-size: 15px;
    font-weight: 600;
    overflow-wrap: anywhere;
}

.kcal {
    flex: none;
    font-size: 14px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
}

li svg {
    flex: none;
    color: #a3a3a8;
}

.nota {
    line-height: 1.5;
}
</style>
