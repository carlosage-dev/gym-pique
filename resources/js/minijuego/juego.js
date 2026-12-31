/*
 * El motor del minijuego: mueve las latas, mira qué se toca y pinta cada fotograma. No sabe nada de Vue ni
 * del servidor: avisa de lo que pasa con dos funciones que le da la pantalla.
 */
import { pintarCielo } from './cielo';
import { ANCHO, COLORES, imagenDivina, imagenHongo, imagenLata, imagenLetras, imagenNube, LATA, ORO } from './dibujos';

export const NIVELES = 6;
const ACIERTOS_POR_NIVEL = 7;

// Lo que recorre una lata en un segundo, según el nivel. La pantalla mide 390 de ancho, sea cual sea el móvil
const VELOCIDADES = [0, 0, 80, 125, 175, 230, 300];

const FILAS = 4;
const COLUMNAS = 3;

const azar = (desde, hasta) => desde + Math.random() * (hasta - desde);
const uno = (lista) => lista[Math.floor(Math.random() * lista.length)];

const LETRAS = { bomba: ['¡BOOM!', 40], misil: ['¡KABOOM!', 48], atomica: ['¡ATÓMICA!', 58], divina: ['¡DIVINA!', 64] };

/*
 * canvas y fondo: las dos capas. acento: el color de la app, para el suelo.
 * avisar(estado): cada vez que cambia algo que se ve en el marcador.
 * suceso(nombre): 'bomba', 'misil', 'atomica', 'fallo', 'nivel', 'divina', 'escapada' o 'fin'
 */
export function crearJuego({ canvas, fondo, acento, avisar, suceso }) {
    const ctx = canvas.getContext('2d');
    const quieto = window.matchMedia('(prefers-reduced-motion: reduce)');

    let escala = 1;
    let alto = 844;
    let imagenes = {};
    let bucle = null;
    let antes = 0;
    let estado = null;
    let latas = [];
    let trozos = [];
    let efectos = [];
    let divina = null;
    // Con cuántos segundos por delante sale la lata divina. null = no sale, o ya ha salido
    let divinaEn = null;
    let temblor = 0;
    let ultimo = 0;
    let reloj = 0;
    let porNacer = [];
    let lentos = [];
    // Puntos de pantalla por cada píxel. Más de 2 casi no se nota en algo que se mueve, y cuesta bastante más
    let densidad = 2;

    // Las latas se mueven por debajo del marcador y por encima de la barra de nivel
    const arriba = () => 168 + LATA.alto / 2;
    const abajo = () => alto - 58 - LATA.alto / 2;

    function medir() {
        const { clientWidth, clientHeight } = canvas;

        alto = (clientHeight / clientWidth) * ANCHO;
        ajustarLienzo();

        fondo.width = canvas.width;
        fondo.height = canvas.height;
        pintarCielo(fondo, acento);

        // Las imágenes guardan a qué escala se dibujaron, porque la del lienzo puede bajar después
        imagenes = { escala, divina: imagenDivina(escala), humo: imagenNube('rgb(70 62 90 / 85%)', 'rgb(40 34 56 / 70%)') };
        for (const hex of [...COLORES.map((color) => color.hex), ORO]) {
            const nube = imagenNube('#fff', hex);

            imagenes[hex] = imagenLata(hex, escala);
            imagenes[`nube${hex}`] = nube;
            imagenes[`hongo${hex}`] = imagenHongo(nube, imagenes.humo);
        }
        for (const [tipo, [texto, cuerpo]] of Object.entries(LETRAS)) {
            imagenes[`letras-${tipo}`] = imagenLetras(texto, cuerpo, '#fff', escala);
        }
        for (let combo = 2; combo <= 9; combo++) {
            imagenes[`combo-${combo}`] = imagenLetras(`x${combo}`, 28, '#ffd84d', escala);
        }

        // Al cambiar de tamaño, el canvas se borra
        if (estado && !bucle) {
            pintar();
        }
    }

    function ajustarLienzo() {
        const real = Math.min(window.devicePixelRatio || 1, densidad);

        escala = (canvas.clientWidth / ANCHO) * real;
        canvas.width = Math.round(canvas.clientWidth * real);
        canvas.height = Math.round(canvas.clientHeight * real);
    }

    /*
     * Si el móvil no llega a unas 50 imágenes por segundo, se pinta con menos puntos: se ve un pelín menos
     * nítido, pero se mueve bien. Se mira cada segundo de juego.
     */
    function vigilar(pasado) {
        lentos.push(pasado);

        if (lentos.length < 50) {
            return;
        }

        const orden = lentos.sort((a, b) => a - b);
        const normal = orden[Math.floor(orden.length * 0.6)];
        lentos = [];

        if (normal > 0.0205 && densidad > 1.2) {
            densidad = Math.max(1.2, Math.min(window.devicePixelRatio || 1, densidad) - 0.35);
            ajustarLienzo();
        }
    }

    function nuevaLata(hueco, color) {
        const x = 65 + (hueco % COLUMNAS) * 130;
        const y = arriba() + Math.floor(hueco / COLUMNAS) * ((abajo() - arriba()) / (FILAS - 1));

        return { hueco, x, y, color, rumbo: azar(0, Math.PI * 2), prisa: azar(0.85, 1.15), vaiven: azar(0, 6), nace: 0 };
    }

    // Coloca las latas en su sitio, todavía quietas, para verlas durante la cuenta atrás
    function preparar(segundos) {
        parar();
        estado = { puntos: 0, combo: 0, mejorCombo: 0, nivel: 1, aciertos: 0, segundos, objetivo: null, mensaje: '' };
        latas = [];
        trozos = [];
        efectos = [];
        divina = null;
        porNacer = [];
        temblor = 0;
        ultimo = 0;
        reloj = 0;

        for (let hueco = 0; hueco < FILAS * COLUMNAS; hueco++) {
            latas.push({ ...nuevaLata(hueco, uno(COLORES)), nace: 1 });
        }

        elegirObjetivo();
        avisar({ ...estado });
        pintar();
    }

    // segundoDivina: cuándo sale la lata divina, o null si en esta partida no sale
    function empezar(segundoDivina) {
        divinaEn = segundoDivina === null ? null : estado.segundos - segundoDivina;
        antes = performance.now();
        bucle = requestAnimationFrame(fotograma);
    }

    // Siempre un color que esté en pantalla, y distinto del anterior
    function elegirObjetivo() {
        const posibles = latas.filter((lata) => lata.color !== estado.objetivo).map((lata) => lata.color);

        estado.objetivo = posibles.length ? uno(posibles) : uno(COLORES);

        if (!latas.some((lata) => lata.color === estado.objetivo) && latas.length) {
            uno(latas).color = estado.objetivo;
        }
    }

    function parar() {
        cancelAnimationFrame(bucle);
        bucle = null;
    }

    function limpiar() {
        parar();
        estado = null;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
    }

    // --- Tocar ---

    function dentro(lata, x, y, margen) {
        return Math.abs(lata.x - x) < LATA.ancho / 2 + margen && Math.abs(lata.y - y) < LATA.alto / 2 + margen;
    }

    // x, y: en píxeles de la pantalla, contando desde la esquina del canvas
    function tocar(px, py) {
        // Todavía no ha empezado, o ya ha terminado
        if (!bucle || estado.segundos <= 0) {
            return;
        }

        const x = (px / canvas.clientWidth) * ANCHO;
        const y = (py / canvas.clientWidth) * ANCHO;

        if (divina && Math.hypot(divina.x - x, divina.y - y) < 80) {
            cazarDivina();

            return;
        }

        // Si hay varias una encima de otra, vale con que una sea la buena
        const tocadas = latas.filter((lata) => dentro(lata, x, y, 8));
        const buena = tocadas.find((lata) => lata.color === estado.objetivo);

        if (buena) {
            acertar(buena);
        } else if (tocadas.length) {
            estado.combo = 0;
            ultimo = 0;
            estado.mensaje = `Esa no es ${estado.objetivo.nombre}`;
            suceso('fallo');
            avisar({ ...estado });
        }
    }

    function acertar(lata) {
        // Rápido es en menos de 0,9 segundos desde la anterior
        estado.combo = ultimo && reloj - ultimo < 0.9 ? Math.min(estado.combo + 1, 9) : 1;
        ultimo = reloj;
        estado.puntos += 10 * estado.combo;
        estado.aciertos++;
        estado.mejorCombo = Math.max(estado.mejorCombo, estado.combo);
        estado.mensaje = '';

        latas = latas.filter((otra) => otra !== lata);
        porNacer.push({ hueco: lata.hueco, cuando: reloj + 0.45 });
        explotar(lata.x, lata.y, lata.color.hex);

        const nivel = Math.min(NIVELES, 1 + Math.floor(estado.aciertos / ACIERTOS_POR_NIVEL));

        if (nivel > estado.nivel) {
            estado.nivel = nivel;
            estado.mensaje = nivel === NIVELES ? '¡Velocidad máxima!' : `¡Nivel ${nivel}!`;
            suceso('nivel');
        }

        elegirObjetivo();
        avisar({ ...estado });
    }

    // --- La lata divina: cruza la pantalla una vez ---

    function sacarDivina() {
        divinaEn = null;
        divina = { t: 0, x: -90, y: 0, lado: uno([1, -1]) };
    }

    function cazarDivina() {
        estado.mensaje = '¡La has cazado!';
        const { x, y } = divina;
        divina = null;
        explotar(x, y, ORO, 'atomica');
        suceso('divina');
        avisar({ ...estado });
    }

    // --- Explosiones ---

    function tipoDeExplosion() {
        if (estado.nivel === 1) {
            return 'bomba';
        }

        return estado.nivel === NIVELES ? 'atomica' : 'misil';
    }

    function explotar(x, y, color, tipo = tipoDeExplosion()) {
        // Entre el nivel 2 y el 5, los misiles van siendo más grandes
        const fuerza = tipo === 'misil' ? 1 + (estado.nivel - 2) * 0.13 : 1;

        efectos.push({ tipo, x, y, color, fuerza, t: 0, dura: { bomba: 0.6, misil: 0.8, atomica: 1.5 }[tipo], combo: estado.combo, giro: azar(-0.2, 0.05) });
        // Con muchos seguidos se quitan los más viejos, para que siga viéndose el juego
        efectos = efectos.slice(-3);

        const cuantos = { bomba: [7, 8, 0], misil: [9, 10, 6], atomica: [10, 12, 0] }[tipo];
        const empuje = { bomba: 210, misil: 330 * fuerza, atomica: 430 }[tipo];

        for (let i = 0; i < cuantos[0]; i++) {
            lanzar('chapa', x, y, i % 3 ? color : '#dfe3e8', empuje, azar(5, 9), 0.9);
        }
        for (let i = 0; i < cuantos[1]; i++) {
            lanzar('chispa', x, y, i % 3 ? color : '#fff', empuje * 1.5, azar(2, 3.4), 0.5);
        }
        for (let i = 0; i < cuantos[2]; i++) {
            lanzar(i % 3 ? 'fuego' : 'humo', x, y, color, empuje * 0.42, azar(20, 34) * fuerza, 0.75);
        }
        trozos = trozos.slice(-90);

        if (!quieto.matches) {
            temblor = Math.max(temblor, { bomba: 0, misil: 4 * fuerza, atomica: 9 }[tipo]);
        }

        if (color !== ORO) {
            suceso(tipo);
        }
    }

    function lanzar(tipo, x, y, color, empuje, tamano, dura) {
        const a = azar(0, Math.PI * 2);
        const v = empuje * azar(0.35, 1);

        trozos.push({ tipo, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, color, tamano, giro: azar(0, 6), vgiro: azar(-12, 12), t: 0, dura: dura * azar(0.7, 1.1) });
    }

    // --- Cada fotograma ---

    function fotograma(ahora) {
        const pasado = Math.max(0, ahora - antes) / 1000;
        antes = ahora;

        // El minuto es de reloj. Las latas, si la página se ha parado un momento, no dan un salto
        vigilar(pasado);
        descontar(pasado);
        mover(Math.min(pasado, 0.1));
        pintar();

        // Al acabar sigue un momento más, hasta que se apaga la última explosión
        bucle = estado.segundos > 0 || trozos.length || efectos.length ? requestAnimationFrame(fotograma) : null;
    }

    function descontar(pasado) {
        if (estado.segundos <= 0) {
            return;
        }

        const quedaban = Math.ceil(estado.segundos);
        estado.segundos = Math.max(0, estado.segundos - pasado);

        if (Math.ceil(estado.segundos) !== quedaban) {
            avisar({ ...estado });
        }

        if (divinaEn !== null && estado.segundos <= divinaEn) {
            sacarDivina();
        }

        if (estado.segundos === 0) {
            divina = null;
            suceso('fin');
        }
    }

    function mover(dt) {
        reloj += dt;

        while (porNacer.length && porNacer[0].cuando <= reloj) {
            latas.push(nuevaLata(porNacer.shift().hueco, uno(COLORES)));
        }

        const velocidad = VELOCIDADES[estado.nivel];

        for (const lata of latas) {
            lata.nace = Math.min(1, lata.nace + dt * 5);
            lata.x += Math.cos(lata.rumbo) * velocidad * lata.prisa * dt;
            lata.y += Math.sin(lata.rumbo) * velocidad * lata.prisa * dt;

            // Rebota en los bordes
            if (lata.x < 32 || lata.x > ANCHO - 32) {
                lata.x = Math.min(ANCHO - 32, Math.max(32, lata.x));
                lata.rumbo = Math.PI - lata.rumbo;
            }
            if (lata.y < arriba() || lata.y > abajo()) {
                lata.y = Math.min(abajo(), Math.max(arriba(), lata.y));
                lata.rumbo = -lata.rumbo;
            }
        }

        if (divina) {
            divina.t += dt / 2.6;
            const avance = -90 + divina.t * (ANCHO + 180);
            divina.x = divina.lado === 1 ? avance : ANCHO - avance;
            divina.y = arriba() + (abajo() - arriba()) * (0.4 + 0.32 * Math.sin(divina.t * 7));

            if (divina.t >= 1) {
                divina = null;
                estado.mensaje = 'Se ha escapado la lata divina';
                suceso('escapada');
                avisar({ ...estado });
            }
        }

        for (const t of trozos) {
            t.t += dt;
            t.x += t.vx * dt;
            t.y += t.vy * dt;
            t.giro += t.vgiro * dt;

            if (t.tipo === 'fuego' || t.tipo === 'humo') {
                t.vx *= 1 - 3 * dt;
                t.vy = t.vy * (1 - 3 * dt) - 60 * dt;
            } else {
                t.vy += 520 * dt;
            }
        }
        trozos = trozos.filter((t) => t.t < t.dura);

        for (const efecto of efectos) {
            efecto.t += dt / efecto.dura;
        }
        efectos = efectos.filter((efecto) => efecto.t < 1);

        temblor = temblor < 0.3 ? 0 : temblor * (1 - 6 * dt);
    }

    function pintar() {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.setTransform(escala, 0, 0, escala, azar(-temblor, temblor) * escala, azar(-temblor, temblor) * escala);

        // El hongo va detrás de las latas, para que no las tape
        efectos.filter((efecto) => efecto.tipo === 'atomica').forEach(pintarHongo);
        ctx.globalAlpha = 1;

        for (const lata of latas) {
            const imagen = imagenes[lata.color.hex];
            const e = lata.nace * (2 - lata.nace);
            const w = (imagen.width / imagenes.escala) * e;
            const h = (imagen.height / imagenes.escala) * e;
            const giro = estado.nivel > 1 ? Math.sin(reloj * 2 + lata.vaiven) * 0.22 : 0;

            ctx.translate(lata.x, lata.y);
            ctx.rotate(giro);
            ctx.drawImage(imagen, -w / 2, -h / 2, w, h);
            ctx.rotate(-giro);
            ctx.translate(-lata.x, -lata.y);
        }

        for (const efecto of efectos) {
            if (efecto.tipo !== 'atomica') {
                pintarEstallido(efecto);
            }
        }

        trozos.forEach(pintarTrozo);
        ctx.globalAlpha = 1;

        if (divina) {
            const lado = imagenes.divina.width / imagenes.escala;
            const bate = 1 + Math.sin(reloj * 14) * 0.05;

            ctx.drawImage(imagenes.divina, divina.x - (lado * bate) / 2, divina.y - lado / 2, lado * bate, lado);
        }

        efectos.forEach(pintarLetras);
        ctx.globalAlpha = 1;
    }

    function pintarTrozo(t) {
        const queda = 1 - t.t / t.dura;

        if (t.tipo === 'fuego' || t.tipo === 'humo') {
            const r = t.tamano * (1.7 - queda);

            ctx.globalAlpha = queda * (t.tipo === 'humo' ? 0.55 : 0.85);
            ctx.drawImage(t.tipo === 'humo' ? imagenes.humo : imagenes[`nube${t.color}`], t.x - r, t.y - r, r * 2, r * 2);

            return;
        }

        ctx.globalAlpha = Math.min(1, queda * 2);

        if (t.tipo === 'chispa') {
            ctx.strokeStyle = t.color;
            ctx.lineWidth = t.tamano;
            ctx.beginPath();
            ctx.moveTo(t.x, t.y);
            ctx.lineTo(t.x - t.vx * 0.045, t.y - t.vy * 0.045);
            ctx.stroke();

            return;
        }

        ctx.translate(t.x, t.y);
        ctx.rotate(t.giro);
        ctx.fillStyle = t.color;
        ctx.fillRect(-t.tamano / 2, -t.tamano / 3, t.tamano, t.tamano * 0.66);
        ctx.rotate(-t.giro);
        ctx.translate(-t.x, -t.y);
    }

    function aro(x, y, radio, grosor, color, alfa, aplastado = 1) {
        ctx.globalAlpha = alfa;
        ctx.strokeStyle = color;
        ctx.lineWidth = grosor;
        ctx.beginPath();
        ctx.ellipse(x, y, radio, radio * aplastado, 0, 0, 7);
        ctx.stroke();
    }

    function estrella(x, y, dentroR, fueraR, puntas, giro, color) {
        ctx.fillStyle = color;
        ctx.beginPath();
        for (let i = 0; i < puntas * 2; i++) {
            const r = i % 2 ? dentroR : fueraR;
            const a = giro + (Math.PI * i) / puntas;

            ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
        }
        ctx.fill();
    }

    // Bomba y misil: un fogonazo con puntas y una onda que se abre
    function pintarEstallido({ tipo, x, y, color, fuerza, t, giro }) {
        const misil = tipo === 'misil';
        const tamano = (misil ? 112 : 78) * fuerza;
        const abre = 1 - (1 - t) ** 3;

        if (t < 0.45) {
            const e = tamano * (0.5 + abre * 0.7);

            ctx.globalAlpha = 1 - t / 0.45;
            estrella(x, y, e * 0.42, e, misil ? 13 : 9, giro, color);
            estrella(x, y, e * 0.3, e * 0.66, misil ? 13 : 9, giro + 0.2, '#fff');
        }

        aro(x, y, tamano * (0.4 + abre), (misil ? 6 : 4) * (1 - t), color, 1 - t);

        if (misil) {
            aro(x, y, tamano * (0.3 + abre * 1.45), 3 * (1 - t), '#fff', (1 - t) * 0.7);
        }
    }

    // La atómica: un hongo que sube, con el tallo, la copa y la onda por el suelo
    function pintarHongo({ x, y, color, t }) {
        const { tallo, copa } = imagenes[`hongo${color}`];
        const sube = 1 - (1 - t) ** 3;
        // Si la lata estaba muy arriba, el hongo nace más abajo para que la copa no quede tapada por el marcador
        const suelo = Math.max(y + 56, 440);
        const alto = 36 + 168 * sube;
        const ancho = 0.3 + 0.7 * sube;
        const alfa = t < 0.6 ? 1 : 1 - (t - 0.6) / 0.4;

        aro(x, suelo, 40 + 230 * sube, 10 * (1 - t), color, (1 - t) * 0.9, 0.24);
        aro(x, suelo, 20 + 165 * sube, 5 * (1 - t), '#fff', (1 - t) * 0.8, 0.24);

        ctx.globalAlpha = alfa;
        ctx.drawImage(tallo, x - 110 * ancho, suelo - alto, 220 * ancho, alto + 40);
        aro(x, suelo - alto + 48 * sube, 95 * ancho, 6 * (1 - t), '#fff', (1 - t) * 0.75, 0.22);
        ctx.globalAlpha = alfa;
        ctx.drawImage(copa, x - 160 * ancho, suelo - alto - 100 * ancho, 320 * ancho, 180 * ancho);
    }

    function pintarLetras({ tipo, x, y, color, t, combo, giro, fuerza }) {
        const { imagen, ancho, alto: altura } = imagenes[`letras-${color === ORO ? 'divina' : tipo}`];
        const e = t < 0.12 ? 0.5 + (t / 0.12) * 0.6 : 1.1 - Math.min(0.1, (t - 0.12) * 0.6);
        const tamano = e * Math.min(fuerza, 1.2);
        // Que no se salga por los lados
        const mitad = (ancho / 2) * tamano;
        const cx = Math.min(ANCHO - mitad, Math.max(mitad, x));

        ctx.globalAlpha = t < 0.6 ? 1 : 1 - (t - 0.6) / 0.4;
        ctx.setTransform(escala, 0, 0, escala, cx * escala, (y - 26 * t) * escala);
        ctx.rotate(giro);
        ctx.scale(tamano, tamano);
        ctx.drawImage(imagen, -ancho / 2, -altura * 0.55, ancho, altura);

        if (combo > 1 && color !== ORO) {
            const x9 = imagenes[`combo-${combo}`];

            ctx.drawImage(x9.imagen, -x9.ancho / 2, altura * 0.28, x9.ancho, x9.alto);
        }

        ctx.setTransform(escala, 0, 0, escala, 0, 0);
    }

    return { medir, preparar, empezar, limpiar, tocar };
}
