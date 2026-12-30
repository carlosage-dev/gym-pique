<script setup>
import { computed, nextTick, ref, watch } from 'vue';
import { nombreCorto } from '../nombres';
import { sesion } from '../sesion';
import { cargarConstancia, constancia, LOGROS, TARJETAS } from '../tarjetas';
import Aviso from './Aviso.vue';
import TarjetaUsuario from './TarjetaUsuario.vue';

const aviso = ref(null);

// Si cumple varios a la vez, se celebra el mayor
const logro = computed(() => constancia.nuevos.at(-1));
const ganadas = computed(() => Object.keys(constancia.requisitos).filter((clave) => constancia.nuevos.includes(constancia.requisitos[clave])));

watch(logro, async (nuevo) => {
    if (!nuevo) {
        return;
    }

    try {
        await cargarConstancia();
    } catch {
        // Sin conexión no se puede enseñar: ya lo verá en la pantalla de tarjetas
        return;
    }

    await nextTick();
    aviso.value?.abrir();
});
</script>

<template>
    <Aviso ref="aviso" :titulo="`¡${LOGROS[logro]} sin fallar!`" @cerrado="constancia.nuevos = []">
        <template v-if="ganadas.length">
            <TarjetaUsuario
                :tarjeta="ganadas.at(-1)"
                :color="sesion.usuario?.color_acento"
                :puesto="1"
                :nombre="nombreCorto(sesion.usuario?.name ?? '')"
                valor="100"
                unidad="kg"
                entera
            />
            <p v-if="ganadas.length === 1">Has ganado la tarjeta {{ TARJETAS[ganadas[0]].nombre }}. Es tuya para siempre.</p>
            <p v-else>Has ganado {{ ganadas.length }} tarjetas: {{ ganadas.map((clave) => TARJETAS[clave].nombre).join(', ') }}. Son tuyas para siempre.</p>
        </template>

        <RouterLink to="/tarjetas" class="boton" @click="aviso.cerrar()">Ver mis tarjetas</RouterLink>
        <button type="button" class="boton secundario" @click="aviso.cerrar()">Ahora no</button>
    </Aviso>
</template>
