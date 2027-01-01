<script setup>
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { mensajeDe } from '../api';
import Logo from '../componentes/Logo.vue';
import { registro } from '../sesion';

const SIN_CREAR = 'No se ha podido crear la cuenta. Revisa la conexión e inténtalo otra vez.';

const router = useRouter();

const datos = reactive({ name: '', email: '', password: '', password_confirmation: '' });
const errores = ref({});
const enviando = ref(false);

async function enviar() {
    errores.value = {};
    enviando.value = true;

    try {
        await registro(datos);
        await router.push('/');
    } catch (error) {
        errores.value = error.errores ?? {
            general: [mensajeDe(error, SIN_CREAR)],
        };
    } finally {
        enviando.value = false;
    }
}
</script>

<template>
    <section class="acceso">
        <Logo />

        <form @submit.prevent="enviar">
            <label>
                Nombre
                <input v-model="datos.name" type="text" autocomplete="name" required>
            </label>
            <p v-if="errores.name" class="error">{{ errores.name[0] }}</p>

            <label>
                Email
                <input v-model="datos.email" type="email" autocomplete="email" required>
            </label>
            <p v-if="errores.email" class="error">{{ errores.email[0] }}</p>

            <label>
                Contraseña
                <input v-model="datos.password" type="password" autocomplete="new-password" required>
            </label>
            <p v-if="errores.password" class="error">{{ errores.password[0] }}</p>

            <label>
                Repite la contraseña
                <input v-model="datos.password_confirmation" type="password" autocomplete="new-password" required>
            </label>

            <p v-if="errores.general" class="error">{{ errores.general[0] }}</p>

            <button :disabled="enviando">Crear cuenta</button>
        </form>

        <p class="cambio">
            ¿Ya tienes cuenta? <RouterLink to="/login">Entra</RouterLink>
        </p>
    </section>
</template>