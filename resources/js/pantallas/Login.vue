<script setup>
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { mensajeDe } from '../api';
import Logo from '../componentes/Logo.vue';
import { login } from '../sesion';

const SIN_ENTRAR = 'No se ha podido entrar. Revisa la conexión e inténtalo otra vez.';

const router = useRouter();

const datos = reactive({ email: '', password: '', recordar: true });
const errores = ref({});
const enviando = ref(false);

async function enviar() {
    errores.value = {};
    enviando.value = true;

    try {
        await login(datos);
        // Se espera a que carguen sus datos, para que el botón siga desactivado
        await router.push('/');
    } catch (error) {
        errores.value = error.errores ?? {
            general: [mensajeDe(error, SIN_ENTRAR)],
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
                Email
                <input v-model="datos.email" type="email" autocomplete="email" required>
            </label>
            <p v-if="errores.email" class="error">{{ errores.email[0] }}</p>

            <label>
                Contraseña
                <input v-model="datos.password" type="password" autocomplete="current-password" required>
            </label>
            <p v-if="errores.password" class="error">{{ errores.password[0] }}</p>

            <label class="casilla">
                <input v-model="datos.recordar" type="checkbox">
                Mantener la sesión iniciada
            </label>

            <p v-if="errores.general" class="error">{{ errores.general[0] }}</p>

            <button :disabled="enviando">Entrar</button>
        </form>
        <p class="cambio">
            ¿No tienes cuenta? <RouterLink to="/registro">Regístrate</RouterLink>
        </p>
    </section>
</template>