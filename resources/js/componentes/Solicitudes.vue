<script setup>
import { ref } from 'vue';
import { aceptarAmistad, amigos, borrarAmistad } from '../amigos';
import { mensajeDe } from '../api';

const emit = defineEmits(['cambio']);

const error = ref('');
const enviando = ref(false);

// accion es aceptarAmistad o borrarAmistad
async function contestar(accion, id) {
    error.value = '';
    enviando.value = true;

    try {
        await accion(id);
        emit('cambio');
    } catch (fallo) {
        error.value = mensajeDe(fallo);
    } finally {
        enviando.value = false;
    }
}
</script>

<template>
    <section v-if="amigos.recibidas.length || amigos.enviadas.length" class="tarjeta">
        <h2 class="rotulo">Solicitudes</h2>

        <ul>
            <li v-for="persona in amigos.recibidas" :key="persona.id">
                <span class="quien">
                    {{ persona.nombre }}
                    <span class="ayuda">{{ persona.email }}</span>
                </span>
                <button type="button" :disabled="enviando" :aria-label="`Rechazar a ${persona.nombre}`" @click="contestar(borrarAmistad, persona.id)">
                    Rechazar
                </button>
                <button type="button" class="aceptar" :disabled="enviando" :aria-label="`Aceptar a ${persona.nombre}`" @click="contestar(aceptarAmistad, persona.id)">
                    Aceptar
                </button>
            </li>

            <li v-for="persona in amigos.enviadas" :key="persona.id">
                <span class="quien">
                    {{ persona.nombre }}
                    <span class="ayuda">Falta que acepte</span>
                </span>
                <button type="button" :disabled="enviando" :aria-label="`Cancelar la solicitud a ${persona.nombre}`" @click="contestar(borrarAmistad, persona.id)">
                    Cancelar
                </button>
            </li>
        </ul>

        <p v-if="error" class="error" role="alert">{{ error }}</p>
    </section>
</template>

<style scoped>
li {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 6px 0;
}

.quien {
    flex: 1;
    min-width: 0;
    font-size: 14px;
    font-weight: 600;
    overflow-wrap: anywhere;
}

.quien .ayuda {
    display: block;
    font-weight: 400;
}

button {
    flex: none;
    height: 44px;
    padding: 0 12px;
    border-radius: 12px;
    background: #26262b;
    font-size: 13px;
    font-weight: 700;
    color: #f5f5f2;
    cursor: pointer;
}

.aceptar {
    background: var(--acento);
    color: #0b0b0c;
}

button:disabled {
    opacity: 0.5;
}
</style>
