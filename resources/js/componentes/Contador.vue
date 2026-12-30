<script setup>
import { duracion } from '../fechas';

const props = defineProps({
    etiqueta: { type: String, required: true },
    paso: { type: Number, default: 1 },
    min: { type: Number, default: 0 },
    max: { type: Number, default: 999 },
    // El valor son segundos: se enseña como 1:30
    tiempo: { type: Boolean, default: false },
    // Sin escribir, solo con − y +
    soloBotones: { type: Boolean, default: false },
});

// El valor que se comparte con quien usa el componente mediante v-model
const valor = defineModel({ type: [Number, String] });

function cambiar(cantidad) {
    const nuevo = Number(valor.value) + cantidad;

    // Math.round evita decimales raros como 0.30000000000000004
    valor.value = Math.min(props.max, Math.max(props.min, Math.round(nuevo * 100) / 100));
}
</script>

<template>
    <div class="contador" role="group" :aria-label="etiqueta">
        <span class="etiqueta" aria-hidden="true">{{ etiqueta }}</span>
        <div>
            <button type="button" :aria-label="`Menos ${etiqueta}`" @click="cambiar(-paso)">−</button>
            <output v-if="tiempo || soloBotones" :aria-label="etiqueta">{{ tiempo ? duracion(valor) : valor }}</output>
            <input
                v-else
                v-model.number="valor"
                type="number"
                step="any"
                inputmode="decimal"
                placeholder="–"
                :min="min"
                :max="max"
                :aria-label="etiqueta"
                @focus="$event.target.select()"
            >
            <button type="button" :aria-label="`Más ${etiqueta}`" @click="cambiar(paso)">+</button>
        </div>
    </div>
</template>

<style scoped>
.contador {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
}

.etiqueta {
    font-size: 11px;
    font-weight: 600;
    color: #a3a3a8;
}

.contador div {
    display: flex;
    border-radius: 10px;
    background: #0b0b0c;
}

button {
    flex: none;
    width: 44px;
    height: 44px;
    border-radius: 10px;
    background: #26262b;
    font-size: 18px;
    font-weight: 700;
    cursor: pointer;
}

input,
output {
    flex: 1;
    width: 0;
    min-width: 0;
    font-family: var(--fuente-titulos);
    font-size: 20px;
    font-weight: 700;
    line-height: 44px;
    text-align: center;
    appearance: textfield;
}

/* Quita las flechas que pone el navegador */
input::-webkit-inner-spin-button {
    appearance: none;
}
</style>
