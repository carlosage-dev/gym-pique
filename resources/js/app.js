import { createApp } from 'vue';
import App from './App.vue';
import { prepararPwa } from './pwa';
import router from './router';

const app = createApp(App).use(router);

router.isReady().then(() => app.mount('#app'));

prepararPwa().catch(() => {
    // Sin service worker la app funciona igual, pero no abre sin conexión
});
