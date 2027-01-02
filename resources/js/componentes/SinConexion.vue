<script setup>
import { computed, ref, watch } from 'vue';
import { cola, pendientes } from '../cola';
import { conexion } from '../conexion';

// Con buena conexión, un cambio se envía en menos de un segundo: solo se dice si tarda
const tardando = ref(false);

watch(
    () => pendientes.value.length > 0,
    (hay, antes, alCambiar) => {
        tardando.value = false;

        if (hay) {
            const espera = setTimeout(() => (tardando.value = true), 4000);

            alCambiar(() => clearTimeout(espera));
        }
    },
    { immediate: true },
);

const MOTIVOS = {
    red: 'Sin conexión',
    dormido: 'El servidor se está despertando, tarda un minuto',
    caido: 'El servidor no contesta',
};

const texto = computed(() => {
    const cuantos = pendientes.value.length;
    const cambios = cuantos === 1 ? '1 cambio' : `${cuantos} cambios`;

    if (cola.rechazado) {
        return 'Un cambio no se ha podido guardar. Revisa lo último que has tocado.';
    }

    if (!conexion.hay || conexion.tarda) {
        const motivo = MOTIVOS[conexion.hay ? 'dormido' : conexion.motivo];

        return cuantos ? `${motivo} · ${cambios} por enviar` : motivo;
    }

    return tardando.value ? `Enviando ${cambios}…` : '';
});
</script>

<template>
    <div v-if="texto" class="aviso" role="status">
        {{ texto }}
        <button v-if="cola.rechazado" type="button" @click="cola.rechazado = false">Entendido</button>
    </div>
</template>

<style scoped>
.aviso {
    position: sticky;
    top: 0;
    z-index: 5;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    min-height: 34px;
    padding: 6px 16px;
    background: #26262b;
    font-size: 13px;
    font-weight: 600;
    text-align: center;
    color: #f5f5f2;
}

button {
    flex: none;
    min-height: 32px;
    font-weight: 700;
    color: var(--acento);
    cursor: pointer;
}
</style>
