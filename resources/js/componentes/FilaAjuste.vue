<script setup>
const props = defineProps({
    etiqueta: { type: String, required: true },
    paso: { type: Number, default: 1 },
    min: { type: Number, required: true },
    max: { type: Number, required: true },
    // Cómo se enseña el valor: (20) => '20 s'
    formato: { type: Function, default: (valor) => valor },
});

const valor = defineModel({ type: Number, required: true });

function cambiar(cantidad) {
    valor.value = Math.min(props.max, Math.max(props.min, valor.value + cantidad));
}
</script>

<template>
    <div class="fila" role="group" :aria-label="etiqueta">
        <span class="nombre" aria-hidden="true">{{ etiqueta }}</span>
        <button type="button" :aria-label="`Menos ${etiqueta}`" @click="cambiar(-paso)">−</button>
        <output :aria-label="etiqueta">{{ formato(valor) }}</output>
        <button type="button" :aria-label="`Más ${etiqueta}`" @click="cambiar(paso)">+</button>
    </div>
</template>

<style scoped>
.fila {
    display: flex;
    align-items: center;
    min-height: 56px;
}

.fila + .fila {
    border-top: 1px solid #222226;
}

.nombre {
    flex: 1;
    font-size: 14px;
    font-weight: 600;
}

button {
    width: 44px;
    height: 44px;
    border-radius: 10px;
    background: #26262b;
    font-size: 18px;
    font-weight: 700;
    cursor: pointer;
}

output {
    min-width: 68px;
    font-family: var(--fuente-titulos);
    font-size: 20px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    text-align: center;
}
</style>
