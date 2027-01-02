<script setup>
import { computed, ref } from 'vue';
import { activarNotificaciones, permiso } from '../avisos';
import { esApple, instalar, puedeAvisar, pwa } from '../pwa';

const problema = ref('');

const estadoAvisos = computed(() => {
    if (esApple && !puedeAvisar) {
        return 'En iPhone, instala la app y actívalos desde ella. Hace falta iOS 16.4 o más nuevo.';
    }

    return {
        granted: 'Activados, no hace falta pulsar «Guardar cambios». La campana de Entreno los quita y los pone.',
        denied: 'Bloqueados. Se cambia en los ajustes de la página, en el navegador.',
        default: 'Una notificación cuando acaba el descanso y estás en otra app.',
    }[permiso.value];
});

async function activar() {
    problema.value = await activarNotificaciones();
}
</script>

<template>
    <section class="tarjeta">
        <h2 class="rotulo">En tu móvil</h2>

        <div v-if="pwa.instalada">
            <p class="titulo">App instalada</p>
            <p class="ayuda">Se abre sin conexión y se actualiza sola.</p>
        </div>

        <div v-else-if="pwa.invitacion" class="fila">
            <div>
                <p class="titulo">Instalar la app</p>
                <p class="ayuda">Con su icono, a pantalla completa y sin pasar por la tienda.</p>
            </div>
            <button type="button" @click="instalar">Instalar</button>
        </div>

        <div v-else-if="esApple">
            <p class="titulo">Instalar la app</p>
            <ol class="ayuda">
                <li>Abre esta página en Safari.</li>
                <li>Pulsa Compartir, el cuadrado con la flecha hacia arriba.</li>
                <li>Elige «Añadir a pantalla de inicio» y pulsa Añadir.</li>
            </ol>
            <p class="ayuda">La primera vez que la abras tendrás que entrar con tu cuenta otra vez.</p>
        </div>

        <div v-else>
            <p class="titulo">Instalar la app</p>
            <p class="ayuda">
                En el menú del navegador, elige «Instalar aplicación» o «Añadir a pantalla de inicio». Si ya la tienes, ábrela desde su icono.
            </p>
        </div>

        <div class="fila avisos">
            <div>
                <p class="titulo">Avisos del descanso</p>
                <p class="ayuda">{{ estadoAvisos }}</p>
            </div>
            <button v-if="puedeAvisar && permiso === 'default'" type="button" @click="activar">Activar</button>
        </div>
        <p v-if="problema" class="ayuda" role="status">{{ problema }}</p>
    </section>
</template>

<style scoped>
.titulo {
    font-size: 14px;
    font-weight: 700;
}

.ayuda {
    line-height: 1.45;
}

.fila {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
}

.avisos {
    padding-top: 10px;
    border-top: 1px solid #222226;
}

ol {
    padding: 4px 0;
    list-style: decimal inside;
}

button {
    flex: none;
    min-height: 44px;
    padding: 0 16px;
    border-radius: 10px;
    background: var(--acento);
    font-size: 14px;
    font-weight: 700;
    color: #0b0b0c;
    cursor: pointer;
}
</style>
