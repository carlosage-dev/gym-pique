<script setup>
const props = defineProps({
    principal: { type: String, default: '' },
    secundarios: { type: Array, default: () => [] },
});

// Devuelve la clase CSS con la que se pinta cada músculo
function tono(grupo) {
    if (grupo === props.principal) {
        return 'principal';
    }

    return props.secundarios.includes(grupo) ? 'secundario' : 'musculo';
}
</script>

<template>
    <div class="siluetas" role="img" :aria-label="`Músculo principal: ${principal}`">
        <figure>
            <svg viewBox="0 0 120 240" aria-hidden="true">
                <g class="base">
                    <circle cx="60" cy="20" r="13" />
                    <rect x="54" y="32" width="12" height="9" />
                    <circle cx="22" cy="128" r="5" />
                    <circle cx="98" cy="128" r="5" />
                    <rect x="44" y="108" width="32" height="13" rx="5" />
                    <circle cx="50" cy="181" r="5" />
                    <circle cx="70" cy="181" r="5" />
                    <rect x="43" y="225" width="14" height="7" rx="3" />
                    <rect x="63" y="225" width="14" height="7" rx="3" />
                </g>
                <g :class="tono('Hombros')">
                    <ellipse cx="35" cy="50" rx="12" ry="9" />
                    <ellipse cx="85" cy="50" rx="12" ry="9" />
                </g>
                <g :class="tono('Pecho')">
                    <rect x="41" y="43" width="18" height="22" rx="6" />
                    <rect x="61" y="43" width="18" height="22" rx="6" />
                </g>
                <rect :class="tono('Abdomen')" x="46" y="67" width="28" height="40" rx="6" />
                <g :class="tono('Bíceps')">
                    <ellipse cx="28" cy="76" rx="7" ry="14" />
                    <ellipse cx="92" cy="76" rx="7" ry="14" />
                </g>
                <g :class="tono('Antebrazo')">
                    <ellipse cx="24" cy="108" rx="6" ry="15" />
                    <ellipse cx="96" cy="108" rx="6" ry="15" />
                </g>
                <g :class="tono('Cuádriceps')">
                    <rect x="42" y="122" width="16" height="54" rx="8" />
                    <rect x="62" y="122" width="16" height="54" rx="8" />
                </g>
                <g :class="tono('Gemelos')">
                    <ellipse cx="50" cy="205" rx="6" ry="17" />
                    <ellipse cx="70" cy="205" rx="6" ry="17" />
                </g>
            </svg>
            <figcaption>Delante</figcaption>
        </figure>

        <figure>
            <svg viewBox="0 0 120 240" aria-hidden="true">
                <g class="base">
                    <circle cx="60" cy="20" r="13" />
                    <rect x="54" y="32" width="12" height="9" />
                    <circle cx="22" cy="128" r="5" />
                    <circle cx="98" cy="128" r="5" />
                    <circle cx="50" cy="181" r="5" />
                    <circle cx="70" cy="181" r="5" />
                    <rect x="43" y="225" width="14" height="7" rx="3" />
                    <rect x="63" y="225" width="14" height="7" rx="3" />
                </g>
                <g :class="tono('Hombros')">
                    <ellipse cx="35" cy="50" rx="12" ry="9" />
                    <ellipse cx="85" cy="50" rx="12" ry="9" />
                </g>
                <rect :class="tono('Espalda alta')" x="41" y="42" width="38" height="30" rx="8" />
                <rect :class="tono('Espalda baja')" x="46" y="74" width="28" height="32" rx="6" />
                <g :class="tono('Tríceps')">
                    <ellipse cx="28" cy="76" rx="7" ry="14" />
                    <ellipse cx="92" cy="76" rx="7" ry="14" />
                </g>
                <g :class="tono('Antebrazo')">
                    <ellipse cx="24" cy="108" rx="6" ry="15" />
                    <ellipse cx="96" cy="108" rx="6" ry="15" />
                </g>
                <g :class="tono('Femoral')">
                    <rect x="42" y="131" width="16" height="45" rx="8" />
                    <rect x="62" y="131" width="16" height="45" rx="8" />
                </g>
                <g :class="tono('Glúteo')">
                    <ellipse cx="50" cy="119" rx="9.5" ry="11" />
                    <ellipse cx="70" cy="119" rx="9.5" ry="11" />
                </g>
                <g :class="tono('Gemelos')">
                    <ellipse cx="50" cy="205" rx="7" ry="17" />
                    <ellipse cx="70" cy="205" rx="7" ry="17" />
                </g>
            </svg>
            <figcaption>Detrás</figcaption>
        </figure>
    </div>
</template>

<style scoped>
.siluetas {
    display: flex;
    justify-content: center;
    gap: 28px;
    padding: 10px 0;
    border-radius: 16px;
    background: #141416;
}

figure {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
}

svg {
    width: 92px;
    height: 184px;
}

figcaption {
    font-size: 11px;
    color: #a3a3a8;
}

.base {
    fill: #1f1f23;
}

.musculo {
    fill: #2e2e33;
}

.principal {
    fill: var(--acento);
}

/* El color de acento mezclado con el gris de fondo */
.secundario {
    fill: color-mix(in srgb, var(--acento) 40%, #2e2e33);
}
</style>
