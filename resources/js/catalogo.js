import { reactive } from 'vue';
import { api } from './api';

// Las claves son las mismas que guarda la columna "material" de la tabla ejercicios
export const MATERIALES = {
    sin_maquina: {
        nombre: 'Sin máquina',
        icono: 'M10 5a2 2 0 1 0 4 0a2 2 0 1 0-4 0M12 7v6M7 10h10M12 13l-3 7M12 13l3 7',
    },
    mancuernas: {
        nombre: 'Mancuernas',
        icono: 'M4 9v6M7 7v10M17 7v10M20 9v6M7 12h10',
    },
    barra: {
        nombre: 'Barra',
        icono: 'M2 12h20M5 8v8M8 6v12M16 6v12M19 8v8',
    },
    polea: {
        nombre: 'Poleas',
        icono: 'M9.5 5a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M12 7.5V17M8 17h8M9 17v3M15 17v3',
    },
    guiada: {
        nombre: 'Máquina guiada',
        icono: 'M8 3h8a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM9 8h6M9 11h6M9 14h6',
    },
    discos: {
        nombre: 'Máquina de discos',
        icono: 'M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M7 12a5 5 0 1 0 10 0a5 5 0 1 0-10 0M10.5 12a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0',
    },
};

// Nombre con el que se guarda la copia en el navegador
const CLAVE_CATALOGO = 'pique-catalogo';

// La copia de la última vez. Al abrir la app se manda su versión, y Laravel dice si sigue valiendo
function copiaGuardada() {
    try {
        const { version, grupos, ejercicios } = JSON.parse(localStorage.getItem(CLAVE_CATALOGO));

        return { version, grupos, ejercicios };
    } catch {
        return { version: '', grupos: [], ejercicios: [] };
    }
}

export const catalogo = reactive({ ...copiaGuardada(), cargado: false });

// Están aquí, y no en la pantalla, para que al volver de una ficha sigan igual
export const filtros = reactive({
    zona: 'superior',
    grupoId: null,
    material: null,
    texto: '',
});

// nuevo es null si la copia que ya había sigue valiendo
export function ponerCatalogo(nuevo) {
    if (nuevo) {
        Object.assign(catalogo, nuevo);

        try {
            localStorage.setItem(CLAVE_CATALOGO, JSON.stringify(nuevo));
        } catch {
            // Sin almacenamiento (modo privado, por ejemplo) se descargará otra vez al abrir
        }
    }

    if (!catalogo.cargado) {
        catalogo.cargado = true;
        elegirZona('superior');
    }
}

export async function cargarCatalogo() {
    if (!catalogo.cargado) {
        ponerCatalogo(await api('GET', '/catalogo'));
    }
}

export function elegirZona(zona) {
    filtros.zona = zona;
    filtros.grupoId = catalogo.grupos.find((grupo) => grupo.zona === zona)?.id ?? null;
    filtros.material = null;
}

export function elegirGrupo(id) {
    filtros.grupoId = id;
    filtros.material = null;
}

export function buscarEjercicio(id) {
    return catalogo.ejercicios.find((ejercicio) => ejercicio.id === id);
}

// "pivot" es la fila de ejercicio_grupo que une el ejercicio con ese grupo
export function grupoPrincipal(ejercicio) {
    return ejercicio.grupos.find((grupo) => grupo.pivot.tipo === 'principal');
}

export function gruposSecundarios(ejercicio) {
    return ejercicio.grupos.filter((grupo) => grupo.pivot.tipo === 'secundario');
}
