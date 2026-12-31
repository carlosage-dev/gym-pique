/*
 * El fondo del minijuego: la Vía Láctea y el suelo de recreativa. No hay ninguna imagen: se calcula y se
 * dibuja una sola vez, en su propio <canvas>, detrás del de las latas.
 */
import { ANCHO, crearLienzo } from './dibujos';

// Números al azar, pero siempre los mismos: así el cielo no cambia de una vez a otra
function crearDado(semilla) {
    return () => {
        semilla = (semilla * 16807) % 2147483647;

        return semilla / 2147483647;
    };
}

/*
 * Ruido suave, el de las nubes: valores al azar en una cuadrícula, y entre medias se pasa de uno a otro
 * poco a poco. "nubes" suma varias capas, cada una más fina que la anterior.
 */
function crearNubes(dado) {
    const N = 256;
    const tabla = Float32Array.from({ length: N * N }, dado);
    const suave = (t) => t * t * (3 - 2 * t);
    const punto = (x, y) => tabla[(y & (N - 1)) * N + (x & (N - 1))];

    function capa(x, y) {
        const x0 = Math.floor(x);
        const y0 = Math.floor(y);
        const u = suave(x - x0);
        const v = suave(y - y0);
        const a = punto(x0, y0) * (1 - u) + punto(x0 + 1, y0) * u;
        const b = punto(x0, y0 + 1) * (1 - u) + punto(x0 + 1, y0 + 1) * u;

        return a * (1 - v) + b * v;
    }

    return (x, y, capas) => {
        let total = 0;
        let peso = 0.5;

        for (let i = 0; i < capas; i++) {
            total += capa(x, y) * peso;
            x = x * 2.03 + 17.3;
            y = y * 2.03 + 9.1;
            peso /= 2;
        }

        return total / (1 - peso * 2);
    };
}

const entre01 = (n) => Math.min(1, Math.max(0, n));

// Dónde está la franja: a lo largo (0 en el centro de la galaxia) y a lo ancho, en unidades de 390 por pantalla
function enLaFranja(x, y, alto) {
    const dx = x - ANCHO * 0.56;
    const dy = y - alto * 0.5;
    const giro = -1.02;

    return [dx * Math.cos(giro) + dy * Math.sin(giro), -dx * Math.sin(giro) + dy * Math.cos(giro)];
}

export function pintarCielo(canvas, acento) {
    const { width: w, height: h } = canvas;
    const ctx = canvas.getContext('2d');
    const u = w / ANCHO;
    const alto = h / u;
    const r = crearDado(20261231);
    const entre = (a, b) => a + r() * (b - a);
    const nubes = crearNubes(r);

    // El gas y el polvo se calculan punto a punto en pequeño y luego se amplían: está lejos, así que no se nota
    const gas = crearLienzo(ANCHO / 1.6, alto / 1.6);
    const pequeno = gas.getContext('2d');
    const imagen = pequeno.createImageData(gas.width, gas.height);
    const { data } = imagen;

    for (let py = 0, i = 0; py < gas.height; py++) {
        for (let px = 0; px < gas.width; px++, i += 4) {
            const x = px * 1.6;
            const y = py * 1.6;
            const [largo, recto] = enLaFranja(x, y, alto);
            // La franja no es recta del todo: el ruido la dobla un poco
            const ancho = recto + (nubes(largo / 120, recto / 120 + 40, 3) - 0.5) * 70;
            const centro = Math.exp(-((largo / 150) ** 2));
            const grosor = 50 + 30 * centro;
            const lejos = ancho / grosor;
            const nube = nubes(largo / 62 + 80, recto / 46, 5);
            const franja = Math.exp(-lejos * lejos) * (0.34 + 1.1 * nube ** 1.4) * (0.86 + 0.24 * centro);
            const halo = Math.exp(-((ancho / (grosor * 2.5)) ** 2)) * 0.16;
            const nucleo = Math.exp(-((largo / 82) ** 2) - (ancho / 40) ** 2) * 0.6;

            // Las grietas oscuras de polvo que la parten por la mitad
            const grieta = 1 - Math.abs(nubes(largo / 84 + 7, recto / 34 + 3, 5) - 0.5) * 4.6;
            const polvo = entre01(grieta * 1.25) * Math.exp(-(((ancho + 7) / (grosor * 0.62)) ** 2)) * 0.8;
            const luz = (franja + nucleo) * (1 - polvo) + halo * (1 - polvo * 0.6);

            // Cálida en el centro, azulada en las puntas, y con manchas rosas de gas
            const rosa = entre01((nubes(largo / 40 + 200, recto / 40 + 90, 4) - 0.6) * 5) * franja * 0.75;
            const calor = entre01(centro * 1.1 + nucleo * 0.6);
            const grano = (r() - 0.5) * 5;

            data[i] = 6 + luz * (128 + 112 * calor) + rosa * 120 + polvo * franja * 34 + grano;
            data[i + 1] = 7 + luz * (142 + 42 * calor) + rosa * 26 + polvo * franja * 12 + grano;
            data[i + 2] = 20 + luz * (214 - 62 * calor) + rosa * 88 + grano;
            data[i + 3] = 255;
        }
    }
    pequeno.putImageData(imagen, 0, 0);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(gas, 0, 0, w, h);

    // Las estrellas: la mayoría, muy pequeñas y dentro de la franja
    for (let i = 0; i < 9000; i++) {
        const x = r() * ANCHO;
        const y = r() * alto;
        const [largo, recto] = enLaFranja(x, y, alto);
        const dentro = Math.exp(-((recto / (62 + 34 * Math.exp(-((largo / 150) ** 2)))) ** 2));

        if (r() > 0.09 + dentro * 0.75) {
            continue;
        }

        const color = r();
        ctx.fillStyle = `rgb(${color < 0.2 ? '255 214 176' : color < 0.45 ? '176 200 255' : '255 255 255'} / ${entre(0.15, 0.85) ** 1.3})`;
        const lado = entre(0.45, 1.15) * u;
        ctx.fillRect(x * u, y * u, lado, lado);
    }
    // Y unas pocas más cercanas, con su halo
    for (let i = 0; i < 26; i++) {
        const x = r() * w;
        const y = r() * h * 0.78;
        const radio = entre(2.2, 5) * u;
        const halo = ctx.createRadialGradient(x, y, 0, x, y, radio);

        halo.addColorStop(0, 'rgb(255 255 255 / 95%)');
        halo.addColorStop(0.22, 'rgb(205 220 255 / 50%)');
        halo.addColorStop(1, 'rgb(150 180 255 / 0%)');
        ctx.fillStyle = halo;
        ctx.fillRect(x - radio, y - radio, radio * 2, radio * 2);
    }

    // Un velo oscuro por encima, para que quede al fondo y las latas destaquen
    ctx.fillStyle = 'rgb(4 4 14 / 34%)';
    ctx.fillRect(0, 0, w, h);

    // El suelo de recreativa, en el color de la app
    const horizonte = h * 0.79;
    const suelo = ctx.createLinearGradient(0, horizonte, 0, h);
    suelo.addColorStop(0, 'rgb(5 3 15 / 40%)');
    suelo.addColorStop(1, '#05030f');
    ctx.fillStyle = suelo;
    ctx.fillRect(0, horizonte, w, h - horizonte);
    ctx.strokeStyle = acento;
    for (let i = -14; i <= 14; i++) {
        ctx.globalAlpha = 0.4;
        ctx.lineWidth = 1.1 * u;
        ctx.beginPath();
        ctx.moveTo(w / 2 + i * 20 * u, horizonte);
        ctx.lineTo(w / 2 + i * 92 * u, h);
        ctx.stroke();
    }
    for (let i = 0; i < 9; i++) {
        const y = horizonte + (h - horizonte) * (i / 8) ** 2;

        ctx.globalAlpha = 0.3 + i * 0.05;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
    }
    ctx.globalAlpha = 0.22;
    ctx.lineWidth = 9 * u;
    ctx.beginPath();
    ctx.moveTo(0, horizonte);
    ctx.lineTo(w, horizonte);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.lineWidth = 2 * u;
    ctx.stroke();
}
