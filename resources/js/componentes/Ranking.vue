<script setup>
import { computed } from 'vue';
import { usarDatos } from '../datos';
import { nombreCorto } from '../nombres';
import { sesion } from '../sesion';
import TarjetaUsuario from './TarjetaUsuario.vue';

const props = defineProps({
    ejercicioId: { type: Number, required: true },
});

const { datos, cargando, fallo } = usarDatos(() => `/ejercicios/${props.ejercicioId}/ranking`);

const puestos = computed(() =>
    (datos.value?.puestos ?? []).map((uno) => ({
        ...uno,
        // Con el mismo valor se comparte el puesto
        puesto: datos.value.puestos.filter((otro) => otro.valor > uno.valor).length + 1,
        yo: uno.id === sesion.usuario?.id,
    })),
);

// En dominadas y fondos se compara lo que levanta cada uno respecto a lo que pesa
const faltaMiPeso = computed(() => datos.value?.unidad === 'veces' && !sesion.usuario?.peso);

const explicacion = computed(() => {
    const medida = {
        kg: 'El mejor RM estimado de cada uno',
        veces: 'El mejor RM estimado de cada uno, dividido entre lo que pesa',
        repes: 'La serie con más repeticiones de cada uno',
    }[datos.value.unidad];

    return `${medida}, en los últimos 3 meses.`;
});

// En la tarjeta cabe el nombre de pila; el completo, solo si hay dos que se llaman igual
function nombreDe({ id, nombre, yo }) {
    if (yo) {
        return 'Tú';
    }

    const tocayo = puestos.value.some((otro) => otro.id !== id && nombreCorto(otro.nombre) === nombreCorto(nombre));

    return tocayo ? nombre : nombreCorto(nombre);
}

// Lo que va detrás del número en la tarjeta
function unidad({ valor, yo }) {
    switch (datos.value.unidad) {
        case 'kg':
            return 'kg';
        case 'veces':
            return `× ${yo ? 'tu' : 'su'} peso`;
        default:
            return valor === 1 ? 'repe' : 'repes';
    }
}
</script>

<template>
    <div class="ranking" :class="{ cargando }">
        <h3>Ranking con tus amigos</h3>

        <p v-if="fallo" class="error" role="alert">No se ha podido cargar el ranking. Revisa la conexión.</p>

        <template v-else-if="datos">
            <ol v-if="puestos.length">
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

            <p v-if="faltaMiPeso" class="ayuda">
                Para salir tú en este ranking, <RouterLink to="/perfil">pon tu peso en el perfil</RouterLink>.
            </p>
            <p v-else-if="!puestos.length" class="ayuda">Nadie tiene marcas en los últimos 3 meses.</p>
            <p v-else-if="puestos.length === 1 && puestos[0].yo" class="ayuda">De momento solo lo has hecho tú. A ver quién se atreve.</p>
            <p v-else class="ayuda">{{ explicacion }}</p>
            <RouterLink to="/tarjetas" class="cambiar">Cambiar mi tarjeta</RouterLink>
        </template>
    </div>
</template>

<style scoped>
.ranking {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding-top: 12px;
    border-top: 1px solid #26262b;
}

.cargando {
    opacity: 0.5;
}

h3 {
    font-family: var(--fuente-titulos);
    font-size: 18px;
    font-weight: 700;
    text-transform: uppercase;
}

ol {
    display: flex;
    flex-direction: column;
    gap: 14px;
    /* Hueco para las chispas y el aura, que se salen de la tarjeta */
    padding: 12px 0;
}

a {
    font-weight: 600;
    color: var(--acento);
}

.cambiar {
    align-self: flex-start;
    padding: 12px 0;
    font-size: 13px;
}
</style>
