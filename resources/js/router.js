import { createRouter, createWebHistory } from 'vue-router';
import Hoy from './pantallas/Hoy.vue';
import Ejercicios from './pantallas/Ejercicios.vue';
import Ejercicio from './pantallas/Ejercicio.vue';
import Rutina from './pantallas/Rutina.vue';
import Entreno from './pantallas/Entreno.vue';
import Ruleta from './pantallas/Ruleta.vue';
import Crono from './pantallas/Crono.vue';
import Kcal from './pantallas/Kcal.vue';
import Comida from './pantallas/Comida.vue';
import Pique from './pantallas/Pique.vue';
import Login from './pantallas/Login.vue';
import Registro from './pantallas/Registro.vue';
import Perfil from './pantallas/Perfil.vue';
import Tarjetas from './pantallas/Tarjetas.vue';
import { enMarcha } from './crono';
import { comprobarSesion } from './inicio';
import { pwa } from './pwa';
import { sesion } from './sesion';

const router = createRouter({
    history: createWebHistory(),
    routes: [
        { path: '/login', component: Login, meta: { publica: true } },
        { path: '/registro', component: Registro, meta: { publica: true } },
        { path: '/', component: Hoy },
        { path: '/ejercicios', component: Ejercicios },
        // meta.pestana: la pestaña que se marca abajo en las pantallas que no tienen la suya.
        // La ficha se abre desde varias: 'anterior' deja marcada la de donde vienes
        { path: '/ejercicios/:id', component: Ejercicio, meta: { pestana: 'anterior' } },
        { path: '/entreno', component: Entreno, meta: { pestana: '/' } },
        { path: '/ruleta', component: Ruleta, meta: { pestana: '/' } },
        { path: '/crono', component: Crono, meta: { pestana: '/' } },
        // Con import() dentro de una función, el juego no se descarga hasta que alguien entra
        { path: '/minijuego', component: () => import('./pantallas/Minijuego.vue'), meta: { pestana: '/', sinPestanas: true } },
        { path: '/rutina', component: Rutina },
        { path: '/kcal', component: Kcal },
        // El ? hace que el id sea opcional: sin él es una comida nueva
        { path: '/kcal/comida/:id?', component: Comida, meta: { pestana: '/kcal' } },
        { path: '/pique', component: Pique },
        { path: '/perfil', component: Perfil },
        { path: '/tarjetas', component: Tarjetas, meta: { pestana: 'anterior' } },
    ],
    // Al cambiar de pantalla se empieza arriba; con el botón atrás, donde estabas
    async scrollBehavior(destino, origen, posicionGuardada) {
        if (posicionGuardada) {
            // Se espera un momento a que la pantalla esté pintada: antes no hay adónde bajar
            await new Promise((seguir) => setTimeout(seguir, 50));
        }

        return posicionGuardada ?? { top: 0 };
    },
});

router.beforeEach(async (destino) => {
    // Hay una versión nueva guardada: al cambiar de pantalla se carga la página entera, y ya sale esa.
    // Con un cronómetro en marcha se deja para después, porque se perdería
    if (pwa.nueva && !enMarcha.value) {
        window.location.assign(destino.fullPath);

        return false;
    }

    await comprobarSesion();

    if (!destino.meta.publica && !sesion.usuario) {
        return '/login';
    }

    if (destino.meta.publica && sesion.usuario) {
        return '/';
    }
});

export default router;
