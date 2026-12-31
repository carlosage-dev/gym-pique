<script setup>
import { COLORES } from '../minijuego/dibujos';
import { NIVELES } from '../minijuego/juego';

/*
 * Lo que se ve encima de las latas mientras se juega: puntos, tiempo, la lata que toca y el nivel.
 */
defineProps({
    // El estado de la partida, tal como lo da minijuego/juego.js
    estado: { type: Object, required: true },
    mensaje: { type: String, required: true },
    // { '#FFE600': 'data:image/png...', ... }: el dibujo de cada lata
    dibujos: { type: Object, required: true },
});
</script>

<template>
    <div class="arriba">
        <div class="fila">
            <p class="dato">
                {{ estado.puntos }}<small v-if="estado.combo > 1">x{{ estado.combo }}</small>
            </p>
            <p class="dato tiempo" :class="{ poco: estado.segundos <= 10 }" role="timer" aria-label="Segundos que quedan">
                {{ Math.ceil(estado.segundos) }}
            </p>
            <!-- Aquí van los botones de silenciar y salir -->
            <div class="botones"><slot /></div>
        </div>

        <div class="pedida" :style="{ '--color': estado.objetivo.hex }">
            <!-- Están las ocho puestas y solo se enseña una: cambiar la imagen en cada acierto daría tirones -->
            <img v-for="{ hex } in COLORES" v-show="hex === estado.objetivo.hex" :key="hex" :src="dibujos[hex]" alt="" />
            <p>
                Pulsa la lata <strong>{{ estado.objetivo.nombre }}</strong>
            </p>
        </div>

        <p class="mensaje" aria-live="polite">{{ mensaje }}</p>
    </div>

    <div class="nivel">
        <b>Nivel {{ estado.nivel }}</b>
        <i v-for="n in NIVELES" :key="n" :class="{ lleno: n <= estado.nivel }" />
    </div>
</template>

<style scoped>
/* Todo se mide en cqw (1cqw = la centésima parte del ancho del juego), igual que las latas: así siempre encajan */
.arriba {
    position: absolute;
    top: 0;
    right: 0;
    left: 0;
    display: flex;
    flex-direction: column;
    gap: 2cqw;
    padding: 3cqw 3.5cqw 0;
    font-family: var(--fuente-titulos);
    /* Los toques pasan de largo y llegan a las latas */
    pointer-events: none;
}

.fila {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: center;
    gap: 2cqw;
}

.dato {
    font-size: 9.5cqw;
    font-weight: 800;
    font-variant-numeric: tabular-nums;
    line-height: 1;
}

small {
    margin-left: 1.5cqw;
    font-size: 5.5cqw;
    color: #ffd84d;
}

.tiempo {
    min-width: 21cqw;
    padding: 1cqw 3cqw;
    border: 2px solid var(--acento);
    border-radius: 999px;
    background: rgb(8 5 18 / 80%);
    text-align: center;
}

.poco {
    background: var(--acento);
    color: #0b0b0c;
}

.botones {
    display: flex;
    justify-content: flex-end;
    gap: 1.5cqw;
    pointer-events: auto;
}

.pedida {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 3cqw;
    height: 21cqw;
    border: 3px solid var(--color);
    border-radius: 4.5cqw;
    background: rgb(8 5 18 / 82%);
    font-size: 5.6cqw;
    font-weight: 700;
    line-height: 1;
    text-transform: uppercase;
}

img {
    width: auto;
    height: 23cqw;
    margin: -1cqw 0;
}

strong {
    display: block;
    margin-top: 0.8cqw;
    font-size: 11cqw;
    font-style: italic;
    font-weight: 800;
    line-height: 0.95;
    color: var(--color);
}

.mensaje {
    min-height: 8cqw;
    font-size: 7cqw;
    font-style: italic;
    font-weight: 800;
    line-height: 1.1;
    text-align: center;
    text-shadow:
        0 0 6px #04030d,
        0 2px 0 #04030d;
}

.nivel {
    position: absolute;
    right: 4cqw;
    bottom: 3.5cqw;
    left: 4cqw;
    display: flex;
    align-items: center;
    gap: 1.6cqw;
    font-family: var(--fuente-titulos);
    font-size: 5.2cqw;
    line-height: 1;
    text-transform: uppercase;
    pointer-events: none;
}

b {
    margin-right: 1.5cqw;
    font-weight: 800;
}

i {
    flex: 1;
    height: 2cqw;
    border-radius: 9px;
    background: rgb(255 255 255 / 20%);
}

.lleno {
    background: var(--acento);
}
</style>
