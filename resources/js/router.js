import { createRouter, createWebHistory } from 'vue-router';
import Hoy from './pantallas/Hoy.vue';
import Ejercicios from './pantallas/Ejercicios.vue';
import Ejercicio from './pantallas/Ejercicio.vue';
import Rutina from './pantallas/Rutina.vue';
import Kcal from './pantallas/Kcal.vue';
import Pique from './pantallas/Pique.vue';
import Login from './pantallas/Login.vue';
import Registro from './pantallas/Registro.vue';
import Perfil from './pantallas/Perfil.vue';
import { comprobarSesion, sesion } from './sesion';

const router = createRouter({
    history: createWebHistory(),
    routes: [
        { path: '/login', component: Login, meta: { publica: true } },
        { path: '/registro', component: Registro, meta: { publica: true } },
        { path: '/', component: Hoy },
        { path: '/ejercicios', component: Ejercicios },
        { path: '/ejercicios/:id', component: Ejercicio },
        { path: '/rutina', component: Rutina },
        { path: '/kcal', component: Kcal },
        { path: '/pique', component: Pique },
        { path: '/perfil', component: Perfil },
    ],
    // Al cambiar de pantalla se empieza arriba; con el botón atrás, donde estabas
    scrollBehavior(destino, origen, posicionGuardada) {
        return posicionGuardada ?? { top: 0 };
    },
});

router.beforeEach(async (destino) => {
    await comprobarSesion();

    if (!destino.meta.publica && !sesion.usuario) {
        return '/login';
    }

    if (destino.meta.publica && sesion.usuario) {
        return '/';
    }
});

export default router;
