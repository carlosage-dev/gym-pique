import { createRouter, createWebHistory } from 'vue-router';
import Hoy from './pantallas/Hoy.vue';
import Ejercicios from './pantallas/Ejercicios.vue';
import Rutina from './pantallas/Rutina.vue';
import Kcal from './pantallas/Kcal.vue';
import Pique from './pantallas/Pique.vue';
import Login from './pantallas/Login.vue';

const router = createRouter({
    history: createWebHistory(),
    routes: [
        { path: '/login', component: Login, meta: { publica: true } },
        { path: '/', component: Hoy },
        { path: '/ejercicios', component: Ejercicios },
        { path: '/rutina', component: Rutina },
        { path: '/kcal', component: Kcal },
        { path: '/pique', component: Pique },
    ],
});

export default router;