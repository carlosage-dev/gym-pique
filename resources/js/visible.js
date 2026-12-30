import { onMounted, onUnmounted, ref } from 'vue';

/*
 * Dice si un elemento se está viendo en la pantalla.
 *
 *   const visible = usarVisible(elemento);   // elemento es un ref del template
 *
 * IntersectionObserver es del navegador: avisa cuando algo entra o sale de la vista,
 * sin tener que estar mirando el scroll todo el rato.
 */
export function usarVisible(elemento) {
    const visible = ref(false);

    // rootMargin: se adelanta 200 píxeles, para que al llegar ya esté dibujado
    const observador = new IntersectionObserver(
        ([entrada]) => {
            visible.value = entrada.isIntersecting;
        },
        { rootMargin: '200px 0px' },
    );

    onMounted(() => observador.observe(elemento.value));
    onUnmounted(() => observador.disconnect());

    return visible;
}
