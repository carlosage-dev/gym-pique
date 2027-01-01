<script setup>
import { ref } from 'vue';
import { pedirAmistad } from '../amigos';
import { mensajeDe } from '../api';
import Aviso from './Aviso.vue';

const emit = defineEmits(['cambio']);

const aviso = ref(null);
const email = ref('');
const error = ref('');
const enviando = ref(false);

function abrir() {
    email.value = '';
    error.value = '';
    aviso.value.abrir();
}

async function enviar() {
    error.value = '';
    enviando.value = true;

    try {
        await pedirAmistad(email.value);
        aviso.value.cerrar();
        emit('cambio');
    } catch (fallo) {
        error.value = mensajeDe(fallo);
    } finally {
        enviando.value = false;
    }
}
</script>

<template>
    <button type="button" class="nuevo" aria-label="Añadir amigo" @click="abrir">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" aria-hidden="true">
            <path d="M12 5v14M5 12h14" />
        </svg>
        Amigo
    </button>

    <Aviso ref="aviso" titulo="Añadir amigo">
        <p>Escribe el email con el que se registró en TuPiqueFit. Cuando acepte, veréis la racha y la fuerza del otro.</p>

        <form @submit.prevent="enviar">
            <label>
                Email
                <input v-model="email" type="email" autocomplete="off" required>
            </label>
            <p v-if="error" class="error" role="alert">{{ error }}</p>
            <button class="boton" :disabled="enviando">Enviar solicitud</button>
            <button type="button" class="boton secundario" @click="aviso.cerrar()">Cancelar</button>
        </form>
    </Aviso>
</template>

<style scoped>
.nuevo {
    display: flex;
    flex: none;
    align-items: center;
    gap: 6px;
    height: 44px;
    padding: 0 14px;
    border-radius: 12px;
    background: var(--acento);
    font-size: 13px;
    font-weight: 700;
    color: #0b0b0c;
    cursor: pointer;
}

form {
    display: flex;
    flex-direction: column;
    gap: 10px;
}

label {
    display: flex;
    flex-direction: column;
    gap: 6px;
    font-size: 13px;
    font-weight: 600;
    color: #a3a3a8;
}

input {
    height: 46px;
    padding: 0 12px;
    border: 1px solid #2e2e33;
    border-radius: 10px;
    background: #0b0b0c;
    font-size: 16px;
    color: #f5f5f2;
}
</style>
