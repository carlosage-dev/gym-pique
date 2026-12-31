<template>
    <!-- El botón del minijuego: una lata de neón tumbada, a todo el ancho -->
    <RouterLink to="/minijuego" class="lata">
        <!-- preserveAspectRatio="none" deja que se estire con la pantalla, y vector-effect, que las líneas no engorden -->
        <svg viewBox="0 0 358 84" preserveAspectRatio="none" fill="none" stroke="currentColor" aria-hidden="true">
            <path
                fill="#0b0b0c"
                stroke="none"
                d="M14 17V67Q14 69 17 70C28 73 30 80 44 80H332Q340 80 345 74L349 69Q352 67 352 64V20Q352 17 349 15L345 10Q340 4 332 4H44C30 4 28 11 17 14Q14 15 14 17Z"
            />
            <path
                fill="currentColor"
                stroke="none"
                opacity=".42"
                d="M14 50C40 40 58 58 90 49S146 41 178 50 236 58 268 48 320 42 352 49V64Q352 67 349 69L345 74Q340 80 332 80H44C30 80 28 73 17 70Q14 69 14 67Z"
            />
            <path stroke-width="2" vector-effect="non-scaling-stroke" d="M14 50C40 40 58 58 90 49S146 41 178 50 236 58 268 48 320 42 352 49" />
            <g stroke-width="2">
                <circle cx="64" cy="63" r="4" />
                <circle cx="82" cy="70" r="2.5" />
                <circle cx="272" cy="70" r="2.5" />
                <circle cx="296" cy="62" r="5" />
                <circle cx="314" cy="70" r="3" />
            </g>
            <g class="contorno">
                <path
                    stroke-width="3.5"
                    vector-effect="non-scaling-stroke"
                    d="M14 17V67Q14 69 17 70C28 73 30 80 44 80H332Q340 80 345 74L349 69Q352 67 352 64V20Q352 17 349 15L345 10Q340 4 332 4H44C30 4 28 11 17 14Q14 15 14 17Z"
                />
                <path stroke-width="2.5" vector-effect="non-scaling-stroke" d="M36 7Q28 42 36 77M338 6Q345 42 338 78" />
                <ellipse cx="13" cy="42" rx="6" ry="25" fill="#0b0b0c" stroke-width="2.5" vector-effect="non-scaling-stroke" />
            </g>
            <ellipse cx="13" cy="42" rx="2.2" ry="8" fill="#fff" stroke="none" />
            <path stroke="#fff" stroke-opacity=".75" stroke-width="2.5" stroke-linecap="round" vector-effect="non-scaling-stroke" d="M52 12H326" />
        </svg>

        <span>
            <svg class="rayo" viewBox="22 56 60 150" aria-hidden="true">
                <path fill="currentColor" d="M66 58L24 136H47L34 204L80 112H56L76 58Z" />
                <path fill="#fff" fill-opacity=".6" d="M66 58L24 136H33L74 58Z" />
            </svg>
            Minijuego
        </span>
    </RouterLink>
</template>

<style scoped>
.lata {
    position: relative;
    display: block;
    height: 84px;
    font-family: var(--fuente-titulos);
    font-size: 34px;
    font-style: italic;
    font-weight: 800;
    text-transform: uppercase;
    transition: transform 0.12s;
}

.lata:active {
    transform: scale(0.98);
}

svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    overflow: visible;
    color: var(--acento);
}

.contorno {
    filter: drop-shadow(0 0 5px var(--acento));
}

span {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    padding-left: 12px;
    text-shadow: 0 2px 0 #0b0b0c;
}

.rayo {
    position: static;
    width: 26px;
    height: 48px;
}

@media (prefers-reduced-motion: reduce) {
    .lata {
        transition: none;
    }
}
</style>
