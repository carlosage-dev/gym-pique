<script setup>
// Las ocho latas del juego, dando vueltas alrededor de la divina
const COLORES = ['#ffe600', '#3d8bff', '#ff3ea5', '#3ddc4c', '#ff7a1a', '#a66bff', '#f2f2f2', '#ff2f3a'];

// Segundos que tardan en dar una vuelta
const VUELTA = 14;

const LATAS = COLORES.map((color, i) => {
    // En qué parte de la vuelta va cada una: 0 es a la derecha, 0,25 delante, 0,5 a la izquierda y 0,75 detrás
    const parte = i / 8 + 0.03;
    const giro = parte * Math.PI * 2;

    return {
        color,
        parte,
        // Donde se queda si la tarjeta está quieta. En movimiento manda la animación
        x: 60 * Math.cos(giro) + 3 * Math.sin(giro),
        y: 18 * Math.sin(giro) - 9.5 * Math.cos(giro),
    };
});

// Hay dos juegos de latas, uno detrás de la divina y otro delante, y cada una solo se ve en su mitad de la vuelta
function colocar({ parte, x, y }, delante) {
    return {
        transform: `translate(calc(${x} * var(--u)), calc(${y} * var(--u)))`,
        opacity: parte < 0.5 === delante ? 1 : 0,
        animationDelay: `${-parte * VUELTA}s`,
    };
}

// Una pluma de "largo" por "ancho", tumbada hacia la derecha
function pluma(largo, ancho) {
    return `M0 0C${largo * 0.22} ${-ancho * 1.05} ${largo * 0.72} ${-ancho * 1.1} ${largo} ${-ancho * 0.12}Q${largo * 1.03} ${ancho * 0.12} ${largo * 0.94} ${ancho * 0.24}C${largo * 0.68} ${ancho * 0.78} ${largo * 0.28} ${ancho * 0.72} 0 0Z`;
}

const GRANDES = [100, 106, 104, 98, 90, 80, 70, 58].map((largo, i) => {
    const t = i / 7;

    return { d: pluma(largo, 11.5 - 2 * t), donde: `translate(${26 - 20 * t} ${-30 + 42 * t}) rotate(${-84 + 96 * t})` };
});
const CORTAS = [0, 0.2, 0.4, 0.6, 0.8, 1].map((t) => ({
    d: pluma(48 - 12 * t, 8),
    donde: `translate(${21 - 17 * t} ${-24 + 34 * t}) rotate(${-80 + 88 * t})`,
}));

// El gas de la galaxia: [x, y, ancho, alto, degradado, opacidad]
const GAS = [
    [-260, 0, 190, 46, 'azul', 0.8],
    [-90, -8, 200, 54, 'violeta', 1],
    [60, 4, 190, 58, 'rosa', 0.75],
    [210, -4, 190, 48, 'azul', 0.9],
    [30, 0, 150, 40, 'centro', 0.9],
    [-150, 14, 120, 24, 'rosa', 0.5],
    [140, -18, 130, 26, 'violeta', 0.8],
];

// Y el polvo oscuro que la cruza: [x, y, ancho, alto]
const POLVO = [[-33, 1, 19, 5], [-225, -13, 41, 7], [96, 2, 33, 8], [154, 2, 45, 9], [122, -9, 36, 6], [-184, 4, 36, 8], [22, -4, 35, 8], [85, 6, 52, 5], [116, 0, 45, 7], [252, 1, 18, 6], [-20, 14, 35, 10], [243, 10, 42, 8], [246, -2, 22, 9], [-83, -1, 21, 5], [-148, 23, 26, 5], [15, -3, 54, 8], [5, 20, 51, 5], [177, -6, 52, 5], [-107, 13, 27, 9], [144, 7, 35, 6]];

// Las burbujas del líquido: [x, radio, segundos de adelanto]
const BURBUJAS = [
    [22, 4, 0],
    [78, 5, 1.1],
    [36, 3, 2],
    [66, 3, 0.6],
];

// Los destellos: [x, y, tamaño, segundos de adelanto]
const DESTELLOS = [
    [212, 22, 14, 0],
    [305, 29, 12, 0.9],
    [198, 75, 9, 1.7],
    [316, 80, 14, 2.3],
    [280, 12, 10, 1.2],
];

const CUERPO = 'M22 10H78Q80 10 81 13C84 25 96 29 96 44V222Q96 232 88 238L84 243Q82 246 79 246H21Q18 246 16 243L12 238Q4 232 4 222V44C4 29 16 25 19 13Q20 10 22 10Z';
const RAYO = 'M66 58L24 136H47L34 204L80 112H56L76 58Z';

// El brillo de neón son varias líneas, cada vez más anchas y transparentes. Con un desenfoque quedaría
// parecido, pero el móvil tendría que calcularlo en cada fotograma: [grosor, opacidad]
const BRILLO = [
    [46, 0.1],
    [30, 0.16],
    [17, 0.3],
];
</script>

<!--
    Casi todo lo que se mueve va en su propia capa (un <svg> o un <div>) y se anima entero, solo con transform y
    opacity. Así el navegador lo dibuja una vez y la tarjeta gráfica lo mueve, sin volver a pintar lo demás.
-->
<template>
    <div class="cielo">
        <svg viewBox="0 0 660 256" aria-hidden="true">
            <defs>
                <linearGradient id="dv-noche" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stop-color="#04030f" />
                    <stop offset=".55" stop-color="#120a33" />
                    <stop offset="1" stop-color="#070414" />
                </linearGradient>
                <linearGradient id="dv-sombra">
                    <stop offset="0" stop-color="#04030d" stop-opacity=".9" />
                    <stop offset=".6" stop-color="#04030d" stop-opacity=".6" />
                    <stop offset="1" stop-color="#04030d" stop-opacity="0" />
                </linearGradient>
                <radialGradient id="dv-violeta">
                    <stop offset="0" stop-color="#7a3cff" stop-opacity=".55" />
                    <stop offset="1" stop-color="#7a3cff" stop-opacity="0" />
                </radialGradient>
                <radialGradient id="dv-rosa">
                    <stop offset="0" stop-color="#ff3ea5" stop-opacity=".5" />
                    <stop offset="1" stop-color="#ff3ea5" stop-opacity="0" />
                </radialGradient>
                <radialGradient id="dv-azul">
                    <stop offset="0" stop-color="#3d8bff" stop-opacity=".5" />
                    <stop offset="1" stop-color="#3d8bff" stop-opacity="0" />
                </radialGradient>
                <radialGradient id="dv-centro">
                    <stop offset="0" stop-color="#ffe2b0" stop-opacity=".85" />
                    <stop offset=".5" stop-color="#ffb070" stop-opacity=".35" />
                    <stop offset="1" stop-color="#ff8a50" stop-opacity="0" />
                </radialGradient>
                <radialGradient id="dv-polvo">
                    <stop offset="0" stop-color="#05030c" stop-opacity=".75" />
                    <stop offset="1" stop-color="#05030c" stop-opacity="0" />
                </radialGradient>
            </defs>

            <rect width="660" height="256" fill="url(#dv-noche)" />
            <g transform="translate(470 120) rotate(-24)">
                <ellipse v-for="([x, y, rx, ry, color, opacidad], i) in GAS" :key="i" :cx="x" :cy="y" :rx="rx" :ry="ry" :fill="`url(#dv-${color})`" :opacity="opacidad" />
                <ellipse v-for="([x, y, rx, ry], i) in POLVO" :key="i" :cx="x" :cy="y" :rx="rx" :ry="ry" fill="url(#dv-polvo)" />
            </g>

            <!-- Cada estrella es una línea de largo cero con la punta redonda: un punto -->
            <g fill="none" stroke="#fff" stroke-linecap="round">
                <path stroke-width="1" opacity=".6" d="M518.7 24.6h0M404.4 37.2h0M48.7 13.1h0M558 60.5h0M628.2 21.8h0M211 51.5h0M468 133.1h0M509.2 82.8h0M308.4 179.6h0M398.4 102.3h0M92.3 133.5h0M389.7 203.6h0M72.6 201.9h0M125.7 36.5h0M396.7 89.4h0M441 137.3h0M403.6 61.5h0M52.5 87.5h0M268.9 180.5h0M351.6 168.5h0M459.4 196.6h0M91.4 196.7h0M529.3 114.8h0M557.8 95.7h0M172.8 8.2h0M466.3 67.1h0M292.6 182.6h0M620.5 18.3h0M80.7 99.3h0M607.9 94.4h0M245.4 21.4h0M402.6 130.4h0M331.7 168.3h0M637.4 112.3h0M555.9 132.2h0M220.9 192.2h0M49.3 164.4h0M325.2 193.9h0M568.3 126.7h0M637.2 56h0M266.4 155.5h0M637.4 13.1h0M503.6 54.6h0M87.1 107.1h0M459.7 180h0M385.2 138.7h0M351.9 49.2h0M401.9 175.6h0M412.4 74.8h0M344.2 172.4h0M536.8 78.8h0M69.9 118.8h0M229.2 203.7h0M590.9 101.3h0M527.9 9.9h0M393.4 140.3h0M535.6 108.7h0M410.7 144.1h0M69.1 162.9h0M526.3 57.1h0M292.1 181.9h0M462.8 77.6h0M169.6 155.6h0M101 196.1h0M600.6 50h0M419.9 141h0M349.8 203.5h0M161.5 28.5h0M410.5 77.1h0M474.9 144.4h0M493.2 43.6h0M504.2 137.6h0M595.9 37.8h0M248.3 100.8h0M439.9 158h0M618.7 64.3h0M290.1 165h0M468.2 97.9h0M563.7 97.8h0M475.7 126.3h0M341.7 137.4h0M223.5 189.8h0M536.6 99.4h0M389.4 133.2h0M574.2 157.4h0M507.7 41.5h0M19.1 101.3h0M391 50.3h0M267.2 186.3h0M614.6 115h0M399.8 185.1h0M505 24.3h0M519.8 159.3h0M109.3 37.1h0M537.5 61h0M551.9 56.6h0M635 56.8h0M541.5 102h0M447 111.3h0M602.3 97.7h0M503 136.7h0M396.3 171.8h0M593 81.3h0M536.8 82.4h0M349.3 57.6h0M502.1 97.7h0M288.2 187.3h0M110 157.8h0M610.7 118.3h0M135.4 22.5h0M299.3 150.5h0M116.5 153.7h0M87 169.3h0M242.2 156.1h0M127.5 114.5h0M556 23.2h0M406.3 187.7h0M287 80.5h0M204.3 123.5h0M610 92.5h0M359 136.1h0M378.9 95.7h0M337.3 176.9h0M391.1 116.7h0M478.7 128.6h0M407.8 136.3h0M637.4 99.6h0M133.9 171.9h0M138.1 131.2h0M636.7 134.7h0M331 181.6h0M280.8 203.4h0M399.2 80.5h0M350.4 123.6h0M568.1 89.6h0" />
                <path stroke-width="1.5" opacity=".75" d="M474 150.9h0M130.3 165.2h0M391.5 84.4h0M514.6 139.1h0M383.3 158.8h0M182.8 200.3h0M224.1 190h0M18 79h0M364.7 142h0M529.6 90.8h0M619.9 13.6h0M276.6 162.5h0M480.9 83.1h0M302.8 97.6h0M600.4 120h0M375.5 67.2h0M422.4 143.3h0M537.2 13h0M594 80.6h0M87.5 54h0M534 123.5h0M341.7 140.2h0M267.1 191.7h0M368.6 67.7h0M631.7 109.8h0M392.1 157.1h0M391.2 168.4h0M260.3 173.3h0M244.5 188.7h0M610.6 188.2h0M165.4 104.8h0M631.6 28.9h0M318.5 10.8h0M374.9 43.8h0M509 167.3h0M340.2 144.4h0M502.1 157.5h0M459.6 156.8h0M487.6 110.4h0M463.7 194.2h0M357 124.1h0M278.9 110.3h0M469.1 177.5h0M25.3 159h0M55.3 185.3h0M82.1 129.6h0M518.8 113.2h0M55.9 29.7h0M568.6 43.6h0M126.4 135.5h0M616.2 67h0M585.6 75h0M23.5 140h0M268.5 155.7h0M586.6 75.9h0M302.1 198.6h0M279.5 177.1h0M161 8.2h0M297.8 54.8h0M643.6 86.6h0M596.1 44.7h0M540.4 143.4h0M387.4 153.7h0M551.9 148.4h0M507.9 140h0M622.4 155.5h0M399.7 185.4h0M409.2 149.9h0M372.2 187.3h0M358 117h0M570.4 116.4h0M472.7 161.9h0M394.5 99h0M596 117.8h0M397.5 140h0M634.8 27.4h0M402.2 198.1h0M461.4 140.1h0M150.8 153.8h0M209.6 184.3h0M94.9 143.8h0M181.2 148.6h0M29.6 97.4h0M634.4 38.9h0M446.6 158.6h0M433.4 79.7h0M416.9 165h0M424.2 120.5h0" />
                <path stroke-width="2.3" opacity=".9" d="M445.6 114h0M654.7 47.6h0M263.9 20.5h0M168.7 43.6h0M465.7 183h0M89.4 100.9h0M308.7 166.4h0M570.7 86.7h0M312.6 183.7h0M444.1 164.7h0M254.4 109h0M187.1 126.3h0M295.5 130.7h0M495 83.9h0M64.2 190.7h0M510.8 116.5h0M291 116.6h0M416.7 182.1h0M381.8 144.4h0M69.3 18.3h0M524.3 145.5h0M607.9 32h0M39.9 60h0M548.2 59.9h0M369.1 62.1h0M489.9 15.9h0M629.1 16.5h0M512.3 117.8h0M503.2 94h0M469.6 155.3h0M571.8 94.9h0M455.6 104h0M536.7 79.3h0M483 126.4h0M62.1 22.2h0M325.9 112.4h0M509.3 155.4h0M407.8 180.4h0M454.7 22.4h0M415.4 137.6h0M501.9 75.5h0M359.5 127.2h0M173.2 45.6h0M341 171.9h0M640.4 162.4h0M477.8 141h0M380.7 141.2h0M311.2 163.8h0M320.8 202.9h0M214.5 16.8h0M651.5 150.7h0M614 82.7h0M18.3 131.8h0M517.1 79.8h0M254.2 203.4h0M387.6 115.5h0M176.3 46.1h0" />
            </g>

            <rect y="206" width="660" height="50" fill="#05030f" opacity=".6" />
            <g fill="none" stroke="#ffc93c">
                <path opacity=".45" d="M26 206L-1206 256M48 206L-1128 256M70 206L-1050 256M92 206L-972 256M114 206L-894 256M136 206L-816 256M158 206L-738 256M180 206L-660 256M202 206L-582 256M224 206L-504 256M246 206L-426 256M268 206L-348 256M290 206L-270 256M312 206L-192 256M334 206L-114 256M356 206L-36 256M378 206L42 256M400 206L120 256M422 206L198 256M444 206L276 256M466 206L354 256M488 206L432 256M510 206L510 256M532 206L588 256M554 206L666 256M576 206L744 256M598 206L822 256M620 206L900 256M642 206L978 256M664 206L1056 256M686 206L1134 256M708 206L1212 256M730 206L1290 256M752 206L1368 256M774 206L1446 256M796 206L1524 256M818 206L1602 256M840 206L1680 256M862 206L1758 256M884 206L1836 256M906 206L1914 256M928 206L1992 256M950 206L2070 256M972 206L2148 256M994 206L2226 256" />
                <path opacity=".5" stroke-width="1.3" d="M0 208.8H660M0 215.6H660M0 225.9H660M0 239.5H660" />
                <path opacity=".25" stroke-width="7" d="M0 206H660" />
                <path stroke-width="2" d="M0 206H660" />
            </g>
        </svg>

        <!-- La explosión de luz de detrás -->
        <svg class="nova" viewBox="0 0 660 256" aria-hidden="true">
            <defs>
                <radialGradient id="dv-nova">
                    <stop offset="0" stop-color="#fff" />
                    <stop offset=".08" stop-color="#fffbe0" />
                    <stop offset=".22" stop-color="#ffd95a" stop-opacity=".85" />
                    <stop offset=".5" stop-color="#ff9a2a" stop-opacity=".35" />
                    <stop offset="1" stop-color="#ff5aa0" stop-opacity="0" />
                </radialGradient>
                <linearGradient id="dv-destello">
                    <stop offset="0" stop-color="#ffd95a" stop-opacity="0" />
                    <stop offset=".5" stop-color="#fff" />
                    <stop offset="1" stop-color="#ffd95a" stop-opacity="0" />
                </linearGradient>
            </defs>
            <ellipse cx="510" cy="228" rx="150" ry="24" fill="url(#dv-nova)" opacity=".55" />
            <circle cx="510" cy="126" r="165" fill="url(#dv-nova)" />
            <rect x="180" y="123" width="660" height="6" fill="url(#dv-destello)" opacity=".85" />
            <rect x="280" y="117" width="460" height="18" fill="url(#dv-destello)" opacity=".28" />
        </svg>
        <svg class="rayos" viewBox="0 0 660 256" aria-hidden="true">
            <defs>
                <radialGradient id="dv-rayos" gradientUnits="userSpaceOnUse" cx="510" cy="126" r="240">
                    <stop offset="0" stop-color="#fff6c8" stop-opacity=".95" />
                    <stop offset=".45" stop-color="#ffd95a" stop-opacity=".55" />
                    <stop offset="1" stop-color="#ffb03a" stop-opacity="0" />
                </radialGradient>
            </defs>
            <path fill="url(#dv-rayos)" opacity=".62" d="M510 126L719.2 115.9L719.5 124.6ZM510 126L714.5 203.1L713.1 206.7ZM510 126L693.7 292.9L690.1 296.7ZM510 126L632.2 329.2L626.6 332.5ZM510 126L556 327.5L548.3 329.1ZM510 126L479.3 343.9L475.8 343.3ZM510 126L401.6 327.1L393.7 322.6ZM510 126L308.9 312.6L304.7 308.1ZM510 126L300.5 216.8L297.7 210ZM510 126L258.2 125L258.3 118.9ZM510 126L257 38.7L260.1 30.4ZM510 126L352.9 -5.4L355.5 -8.4ZM510 126L408.4 -63L413.9 -65.8ZM510 126L473.1 -126L480.9 -127ZM510 126L555.3 -96.2L560.4 -95.1ZM510 126L644.9 -93.1L649.1 -90.5ZM510 126L693.9 -47.2L699.7 -40.9ZM510 126L735.5 50.5L738.2 59.2Z" />
        </svg>

        <svg viewBox="0 0 660 256" aria-hidden="true">
            <rect width="410" height="256" fill="url(#dv-sombra)" />
        </svg>
    </div>

    <!-- El marco: dos tubos de neón. Y el camino por el que dan vueltas las latas -->
    <svg class="marco" viewBox="0 0 660 256" fill="none" aria-hidden="true">
        <defs>
            <linearGradient id="dv-tubo">
                <stop offset="0" stop-color="#ffe27a" />
                <stop offset=".25" stop-color="#ff3ea5" />
                <stop offset=".5" stop-color="#a66bff" />
                <stop offset=".75" stop-color="#3d8bff" />
                <stop offset="1" stop-color="#ffe27a" />
            </linearGradient>
        </defs>
        <g stroke="#ffc93c">
            <rect x="5" y="5" width="650" height="246" rx="29" stroke-width="22" opacity=".09" />
            <rect x="5" y="5" width="650" height="246" rx="29" stroke-width="13" opacity=".2" />
            <rect x="5" y="5" width="650" height="246" rx="29" stroke-width="5" />
            <rect x="5" y="5" width="650" height="246" rx="29" stroke="#fffbe0" stroke-width="1.8" />
        </g>
        <g stroke="url(#dv-tubo)">
            <rect x="14" y="14" width="632" height="228" rx="20" stroke-width="7" opacity=".28" />
            <rect x="14" y="14" width="632" height="228" rx="20" stroke-width="2.4" />
        </g>
        <g transform="translate(510 134) rotate(-9)">
            <ellipse rx="122" ry="36.6" stroke="#ffd95a" stroke-width="9" opacity=".16" />
            <ellipse rx="122" ry="36.6" stroke="#ffd95a" stroke-width="1.8" opacity=".75" />
            <ellipse rx="138" ry="41.4" stroke="#ff7ad0" stroke-width="1.2" opacity=".5" />
        </g>
    </svg>

    <!-- La luz que recorre el marco -->
    <svg viewBox="0 0 660 256" fill="none" aria-hidden="true">
        <path class="corre" d="M34 5H626Q655 5 655 34V222Q655 251 626 251H34Q5 251 5 222V34Q5 5 34 5Z" stroke="#fff" stroke-width="4" stroke-linecap="round" />
    </svg>

    <template v-for="delante in [false, true]" :key="delante">
        <div class="orbita" :class="delante ? 'delante' : 'detras'">
            <svg v-for="lata in LATAS" :key="lata.color" class="lata" viewBox="-30 -30 160 310" :style="colocar(lata, delante)" aria-hidden="true">
                <g :stroke="lata.color" fill="none">
                    <path :d="CUERPO" stroke-width="40" opacity=".16" />
                    <path :d="CUERPO" stroke-width="22" opacity=".3" />
                    <path :d="CUERPO" stroke-width="9" fill="#0b0b0c" />
                </g>
                <path d="M4 118H96V222Q96 232 88 238L84 243H16L12 238Q4 232 4 222Z" :fill="lata.color" opacity=".5" />
                <path :d="RAYO" :fill="lata.color" />
                <path d="M14 50V200" stroke="#fff" stroke-width="7" opacity=".7" />
            </svg>
        </div>

        <!-- La divina va en medio: después de las de detrás y antes de las de delante -->
        <div v-if="!delante" class="divina">
            <svg v-for="lado in ['derecha', 'izquierda']" :key="lado" class="ala" :class="lado" viewBox="0 0 660 256" aria-hidden="true">
                <defs>
                    <linearGradient id="dv-pluma">
                        <stop offset="0" stop-color="#ffc93c" stop-opacity=".75" />
                        <stop offset="1" stop-color="#ff7ad0" stop-opacity=".12" />
                    </linearGradient>
                </defs>
                <g :transform="`translate(510 130) scale(${lado === 'derecha' ? 0.72 : -0.72} .72) translate(38 4) scale(1.16)`" stroke="#ffc93c" stroke-linejoin="round" fill="none">
                    <g v-for="({ d, donde }, i) in GRANDES" :key="i" :transform="donde">
                        <path :d="d" stroke-width="9" opacity=".12" />
                        <path :d="d" stroke-width="5" opacity=".25" />
                        <path :d="d" stroke-width="2.2" fill="url(#dv-pluma)" />
                        <path :d="d" stroke="#fff" stroke-width=".9" />
                    </g>
                    <path v-for="({ d, donde }, i) in CORTAS" :key="i" :d="d" :transform="donde" stroke="#ffe27a" stroke-width="1.8" fill="#ff9d1e" fill-opacity=".35" />
                </g>
            </svg>

            <svg class="cuerpo" viewBox="-45 -50 190 345" aria-hidden="true">
                <defs>
                    <linearGradient id="dv-liquido" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" stop-color="#fff2a8" />
                        <stop offset="1" stop-color="#ff9d1e" />
                    </linearGradient>
                    <clipPath id="dv-lata"><path :d="CUERPO" /></clipPath>
                </defs>
                <g fill="none" stroke="#ffc93c">
                    <path v-for="[grosor, opacidad] in BRILLO" :key="grosor" :d="CUERPO" :stroke-width="grosor" :opacity="opacidad" />
                </g>
                <path :d="CUERPO" fill="#120b02" />
                <g clip-path="url(#dv-lata)">
                    <path
                        class="ola"
                        fill="url(#dv-liquido)"
                        opacity=".9"
                        d="M-100 112C-80 98 -66 124 -50 112S-20 98 0 112 34 124 50 112 80 98 100 112 134 124 150 112 180 98 200 112V260H-100Z"
                    />
                    <circle v-for="([x, radio, espera], i) in BURBUJAS" :key="i" class="burbuja" :cx="x" cy="215" :r="radio" fill="#fff8d8" :style="{ animationDelay: `-${espera}s` }" />
                </g>
                <path :d="RAYO" stroke="#0b0b0c" stroke-width="9" stroke-linejoin="round" />
                <path :d="RAYO" fill="#fffef2" />
                <path d="M66 58L24 136H33L74 58Z" fill="#ffe27a" />
                <text x="50" y="232" text-anchor="middle">TPFIT</text>
                <g fill="none" stroke="#ffe27a">
                    <path :d="CUERPO" stroke-width="6" />
                    <path :d="CUERPO" stroke="#fffbe0" stroke-width="2.4" />
                    <path d="M7 32Q50 41 93 32" stroke-width="3" />
                    <ellipse cx="50" cy="10" rx="29" ry="6" fill="#120b02" stroke-width="3.5" />
                </g>
                <ellipse cx="50" cy="10" rx="9" ry="2.4" fill="#fff" />
                <path d="M14 52V212" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".85" />
                <!-- La aureola -->
                <g fill="none" stroke="#ffc93c">
                    <ellipse cx="50" cy="-21" rx="42" ry="10.5" stroke-width="22" opacity=".14" />
                    <ellipse cx="50" cy="-21" rx="42" ry="10.5" stroke-width="13" opacity=".3" />
                    <ellipse cx="50" cy="-21" rx="42" ry="10.5" stroke="#ffd95a" stroke-width="6" />
                    <ellipse cx="50" cy="-21" rx="42" ry="10.5" stroke="#fff" stroke-width="2.4" />
                </g>
            </svg>
        </div>
    </template>

    <svg v-for="([x, y, lado, espera], i) in DESTELLOS" :key="i" class="destello" viewBox="-10 -10 20 20" :style="{ '--x': x, '--y': y, '--lado': lado, animationDelay: `-${espera}s` }" aria-hidden="true">
        <path d="M0 10L-0.9 0.9L-10 0L-0.9 -0.9L0 -10L0.9 -0.9L10 0L0.9 0.9Z" fill="#fff" />
    </svg>

    <svg viewBox="0 0 660 256" aria-hidden="true">
        <rect x="106" y="217" width="200" height="30" rx="15" fill="#0a0518" />
        <g fill="none" stroke="#ff3ea5">
            <rect x="106" y="217" width="200" height="30" rx="15" stroke-width="9" opacity=".25" />
            <rect x="106" y="217" width="200" height="30" rx="15" stroke="#ff7ad0" stroke-width="2.6" />
        </g>
        <text class="placa" x="206" y="239.5" text-anchor="middle">LATA DIVINA</text>
    </svg>
</template>

<style scoped>
/* --u es "un píxel del boceto" y la pone TarjetaUsuario: la tarjeta mide 330 × 128 */
.cielo {
    position: absolute;
    inset: 0;
    overflow: hidden;
    border-radius: calc(15 * var(--u));
}

svg {
    overflow: visible;
}

.nova {
    animation: late 2.6s ease-in-out infinite;
}

.rayos {
    transform-origin: 77.3% 49.2%;
    animation: gira 70s linear infinite;
}

.orbita,
.divina {
    position: absolute;
    inset: 0;
}

/* Van con dos clases para ganar a TarjetaUsuario, que hace que cada <svg> ocupe toda la tarjeta */
.orbita .lata {
    inset: calc(53.9 * var(--u)) auto auto calc(248.2 * var(--u));
    width: calc(13.6 * var(--u));
    height: calc(26.3 * var(--u));
}

.delante .lata {
    animation:
        orbita 14s linear infinite,
        primera-mitad 14s step-end infinite;
}

.detras .lata {
    animation:
        orbita 14s linear infinite,
        segunda-mitad 14s step-end infinite;
}

.divina {
    animation: flota 3.4s ease-in-out infinite;
}

.derecha {
    transform-origin: 81.4% 51.9%;
    animation: bate 2.2s ease-in-out infinite;
}

.izquierda {
    transform-origin: 73.1% 51.9%;
    animation: bate 2.2s ease-in-out infinite;
    --hacia: -1;
}

.divina .cuerpo {
    inset: calc(2 * var(--u)) auto auto calc(220.8 * var(--u));
    width: calc(68.4 * var(--u));
    height: calc(124.2 * var(--u));
}

.ola {
    animation: ola 3s linear infinite;
}

.burbuja {
    animation: sube 3.2s ease-in infinite;
}

.corre {
    stroke-dasharray: 70 1678.3;
    animation: corre 6s linear infinite;
}

.cielo ~ .destello {
    inset: calc((var(--y) - var(--lado) / 2) * var(--u)) auto auto calc((var(--x) - var(--lado) / 2) * var(--u));
    width: calc(var(--lado) * var(--u));
    height: calc(var(--lado) * var(--u));
    animation: brilla 2.8s ease-in-out infinite;
}

text {
    font-family: var(--fuente-titulos);
    font-size: 29px;
    font-style: italic;
    font-weight: 800;
    fill: #3a1c00;
}

.placa {
    font-size: 21px;
    font-style: normal;
    letter-spacing: 3px;
    fill: #ffe27a;
}

@keyframes late {
    50% {
        opacity: 0.72;
    }
}

@keyframes gira {
    to {
        transform: rotate(360deg);
    }
}

@keyframes flota {
    50% {
        transform: translateY(calc(-3 * var(--u)));
    }
}

@keyframes bate {
    50% {
        transform: rotate(calc(8deg * var(--hacia, 1)));
    }
}

@keyframes ola {
    to {
        transform: translateX(100px);
    }
}

@keyframes sube {
    0% {
        opacity: 0;
    }
    20% {
        opacity: 0.9;
    }
    100% {
        opacity: 0;
        transform: translateY(-95px);
    }
}

@keyframes corre {
    to {
        stroke-dashoffset: -1748.3;
    }
}

@keyframes brilla {
    50% {
        opacity: 0.15;
        transform: scale(0.4);
    }
}

@keyframes primera-mitad {
    0% {
        opacity: 1;
    }
    50% {
        opacity: 0;
    }
}

@keyframes segunda-mitad {
    0% {
        opacity: 0;
    }
    50% {
        opacity: 1;
    }
}

/* Una vuelta a la elipse, inclinada 9 grados. Delante se ven más grandes, y detrás, más pequeñas */
@keyframes orbita {
    0% {
        transform: translate(calc(60.2 * var(--u)), calc(-9.5 * var(--u))) scale(1.00);
    }
    4.2% {
        transform: translate(calc(58.9 * var(--u)), calc(-4.5 * var(--u))) scale(1.05);
    }
    8.3% {
        transform: translate(calc(53.6 * var(--u)), calc(0.8 * var(--u))) scale(1.10);
    }
    12.5% {
        transform: translate(calc(44.6 * var(--u)), calc(6 * var(--u))) scale(1.14);
    }
    16.7% {
        transform: translate(calc(32.6 * var(--u)), calc(10.9 * var(--u))) scale(1.17);
    }
    20.8% {
        transform: translate(calc(18.4 * var(--u)), calc(15 * var(--u))) scale(1.19);
    }
    25% {
        transform: translate(calc(2.9 * var(--u)), calc(18.1 * var(--u))) scale(1.20);
    }
    29.2% {
        transform: translate(calc(-12.8 * var(--u)), calc(19.9 * var(--u))) scale(1.19);
    }
    33.3% {
        transform: translate(calc(-27.6 * var(--u)), calc(20.4 * var(--u))) scale(1.17);
    }
    37.5% {
        transform: translate(calc(-40.6 * var(--u)), calc(19.5 * var(--u))) scale(1.14);
    }
    41.7% {
        transform: translate(calc(-50.7 * var(--u)), calc(17.3 * var(--u))) scale(1.10);
    }
    45.8% {
        transform: translate(calc(-57.5 * var(--u)), calc(13.9 * var(--u))) scale(1.05);
    }
    50% {
        transform: translate(calc(-60.2 * var(--u)), calc(9.5 * var(--u))) scale(1.00);
    }
    54.2% {
        transform: translate(calc(-58.9 * var(--u)), calc(4.5 * var(--u))) scale(0.95);
    }
    58.3% {
        transform: translate(calc(-53.6 * var(--u)), calc(-0.8 * var(--u))) scale(0.90);
    }
    62.5% {
        transform: translate(calc(-44.6 * var(--u)), calc(-6 * var(--u))) scale(0.86);
    }
    66.7% {
        transform: translate(calc(-32.6 * var(--u)), calc(-10.9 * var(--u))) scale(0.83);
    }
    70.8% {
        transform: translate(calc(-18.4 * var(--u)), calc(-15 * var(--u))) scale(0.81);
    }
    75% {
        transform: translate(calc(-2.9 * var(--u)), calc(-18.1 * var(--u))) scale(0.80);
    }
    79.2% {
        transform: translate(calc(12.8 * var(--u)), calc(-19.9 * var(--u))) scale(0.81);
    }
    83.3% {
        transform: translate(calc(27.6 * var(--u)), calc(-20.4 * var(--u))) scale(0.83);
    }
    87.5% {
        transform: translate(calc(40.6 * var(--u)), calc(-19.5 * var(--u))) scale(0.86);
    }
    91.7% {
        transform: translate(calc(50.7 * var(--u)), calc(-17.3 * var(--u))) scale(0.90);
    }
    95.8% {
        transform: translate(calc(57.5 * var(--u)), calc(-13.9 * var(--u))) scale(0.95);
    }
    100% {
        transform: translate(calc(60.2 * var(--u)), calc(-9.5 * var(--u))) scale(1.00);
    }
}
</style>
