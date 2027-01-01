import { reactive } from 'vue';

// Si se puede hablar con el servidor. Lo pone al día api.js con cada petición, porque navigator.onLine
// solo dice si hay red: con una WiFi que no llega a internet también da true
export const conexion = reactive({ hay: navigator.onLine });

window.addEventListener('offline', () => {
    conexion.hay = false;
});
