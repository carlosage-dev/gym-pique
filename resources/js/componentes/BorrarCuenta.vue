<script setup>
import { ref } from 'vue';
import { mensajeDe } from '../api';
import { olvidarPendientes } from '../cola';
import { borrarCuenta, sesion } from '../sesion';
import Aviso from './Aviso.vue';

const aviso = ref(null);
const password = ref('');
const error = ref('');
const enviando = ref(false);

function abrir() {
    password.value = '';
    error.value = '';
    aviso.value.abrir();
}

async function borrar() {
    error.value = '';
    enviando.value = true;

    try {
        // Si va bien, App.vue ve que ya no hay usuario y lleva al login
        await borrarCuenta(password.value, olvidarPendientes);
    } catch (fallo) {
        error.value = mensajeDe(fallo, 'No se ha podido borrar. Revisa la conexión e inténtalo otra vez.');
    } finally {
        enviando.value = false;
    }
}
</script>

<template>
    <button type="button" class="abrir" @click="abrir">Borrar mi cuenta</button>

    <Aviso ref="aviso" titulo="¿Borrar tu cuenta?">
        <p>
            Se borran tu perfil, tu rutina, tus entrenos, tus comidas, tus tarjetas y tus amistades.
            También desapareces de los rankings de tus amigos. No se puede deshacer.
        </p>

        <form @submit.prevent="borrar">
            <!-- No se ve: le dice al gestor de contraseñas de qué cuenta es -->
            <input type="email" :value="sesion.usuario?.email" autocomplete="username" hidden>
            <label>
                Escribe tu contraseña para confirmarlo
                <input v-model="password" type="password" autocomplete="current-password" required>
            </label>
            <p v-if="error" class="error" role="alert">{{ error }}</p>
            <button class="boton peligro" :disabled="enviando">{{ enviando ? 'Borrando…' : 'Borrar para siempre' }}</button>
            <button type="button" class="boton secundario" :disabled="enviando" @click="aviso.cerrar()">Cancelar</button>
        </form>
    </Aviso>
</template>

<style scoped>
.abrir {
    height: 44px;
    font-size: 13px;
    font-weight: 600;
    color: #a3a3a8;
    text-decoration: underline;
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

label input {
    height: 46px;
    padding: 0 12px;
    border: 1px solid #2e2e33;
    border-radius: 10px;
    background: #0b0b0c;
    font-size: 16px;
    color: #f5f5f2;
}

.peligro {
    background: #ff3b3b;
}
</style>
