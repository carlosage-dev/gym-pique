<script setup>
import { ref } from 'vue';

defineProps({
    titulo: { type: String, required: true },
});

const emit = defineEmits(['cerrado']);

// La etiqueta <dialog> del HTML: showModal() la abre encima de todo y close() la cierra
const dialogo = ref(null);

// Lo que puede usar quien ponga un <Aviso ref="aviso">: aviso.value.abrir()
defineExpose({
    abrir: () => dialogo.value.showModal(),
    cerrar: () => dialogo.value.close(),
});
</script>

<template>
    <!-- Al pulsar fuera del cuadro, el clic llega al propio dialog: se cierra sin hacer nada -->
    <dialog ref="dialogo" :aria-label="titulo" @click.self="dialogo.close()" @close="emit('cerrado')">
        <div class="cuadro">
            <h2>{{ titulo }}</h2>
            <slot />
        </div>
    </dialog>
</template>

<style scoped>
dialog {
    width: calc(100% - 32px);
    max-width: 360px;
    margin: auto;
    border: 1px solid #2e2e33;
    border-radius: 18px;
    background: #161618;
    color: #f5f5f2;
}

dialog::backdrop {
    background: rgb(0 0 0 / 70%);
}

.cuadro {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 20px;
}

h2 {
    font-family: var(--fuente-titulos);
    font-size: 24px;
    font-weight: 700;
    line-height: 1.1;
    text-transform: uppercase;
    overflow-wrap: anywhere;
}

/* :slotted da estilo a lo que llega por el <slot />, que es de otro componente */
:slotted(p:not([class])) {
    font-size: 14px;
    line-height: 1.45;
    color: #c9c9ce;
}

:slotted(.boton:first-of-type) {
    margin-top: 6px;
}
</style>
