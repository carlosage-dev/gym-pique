<script setup>
import { MACROS, OTROS, numero, sumar } from '../kcal';

const props = defineProps({
    // Alimentos con sus gramos: los de una comida o los de todo el día
    alimentos: { type: Array, required: true },
});

// null = no se sabe. Entonces el total es "como mínimo"
function faltaEnAlguno(clave) {
    return props.alimentos.some((alimento) => alimento[clave] === null);
}
</script>

<template>
    <dl class="macros">
        <div v-for="macro in MACROS" :key="macro.clave">
            <dt>{{ macro.nombre }}</dt>
            <dd>{{ numero(sumar(alimentos, macro.clave)) }} g</dd>
        </div>
    </dl>

    <!-- <details> es del HTML: se abre y se cierra solo, sin JavaScript -->
    <details>
        <summary>Vitaminas, minerales y más</summary>
        <dl class="otros">
            <div v-for="otro in OTROS" :key="otro.clave">
                <dt>{{ otro.nombre }}</dt>
                <dd>
                    {{ numero(sumar(alimentos, otro.clave), otro.decimales) }} {{ otro.unidad }}
                    {{ faltaEnAlguno(otro.clave) ? '*' : '' }}
                </dd>
            </div>
        </dl>
        <p v-if="OTROS.some((otro) => faltaEnAlguno(otro.clave))" class="ayuda">
            * Como mínimo: hay algún alimento del que no se tiene ese dato.
        </p>
    </details>
</template>

<style scoped>
.macros {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 8px;
}

.macros div {
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 8px 10px;
    border-radius: 10px;
    background: #202024;
}

dt {
    font-size: 12px;
    color: #a3a3a8;
}

dd {
    font-weight: 700;
    font-variant-numeric: tabular-nums;
}

.macros dd {
    font-family: var(--fuente-titulos);
    font-size: 20px;
}

summary {
    padding: 6px 0;
    font-size: 13px;
    font-weight: 600;
    color: #c9c9ce;
    cursor: pointer;
}

.otros {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
    gap: 0 16px;
}

.otros div {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 8px;
    padding: 6px 0;
    border-bottom: 1px solid #222226;
}

.otros dd {
    font-size: 13px;
    white-space: nowrap;
}

.ayuda {
    margin-top: 8px;
}
</style>
