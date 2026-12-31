<script setup>
import { computed } from 'vue';
import { nombreCorto } from '../nombres';
import { sesion } from '../sesion';
import TarjetaUsuario from './TarjetaUsuario.vue';

/*
 * Un ranking dibujado: cada uno con su tarjeta, y el primero, con el marco eléctrico.
 * Lo usan el de cada ejercicio y el del minijuego.
 */
const props = defineProps({
    // De mayor a menor: [{ id, nombre, tarjeta, color, valor }, ...]
    lista: { type: Array, required: true },
    // Lo que va detrás del número. Recibe el puesto: (uno) => 'kg'
    unidad: { type: Function, required: true },
});

const puestos = computed(() =>
    props.lista.map((uno) => ({
        ...uno,
        // Con el mismo valor se comparte el puesto
        puesto: props.lista.filter((otro) => otro.valor > uno.valor).length + 1,
        yo: uno.id === sesion.usuario?.id,
    })),
);

// En la tarjeta cabe el nombre de pila; el completo, solo si hay dos que se llaman igual
function nombreDe({ id, nombre, yo }) {
    if (yo) {
        return 'Tú';
    }

    const tocayo = puestos.value.some((otro) => otro.id !== id && nombreCorto(otro.nombre) === nombreCorto(nombre));

    return tocayo ? nombre : nombreCorto(nombre);
}
</script>

<template>
    <ol>
        <li v-for="uno in puestos" :key="uno.id">
            <TarjetaUsuario
                :tarjeta="uno.tarjeta"
                :color="uno.color"
                :puesto="uno.puesto"
                :nombre="nombreDe(uno)"
                :valor="uno.valor.toLocaleString('es-ES', { useGrouping: 'always' })"
                :unidad="unidad(uno)"
                :rayo="uno.puesto === 1"
            />
        </li>
    </ol>
</template>

<style scoped>
ol {
    display: flex;
    flex-direction: column;
    gap: 14px;
    /* Hueco para las chispas y el aura, que se salen de la tarjeta */
    padding: 12px 0;
}
</style>
