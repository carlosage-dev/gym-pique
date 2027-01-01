/*
 * Los dibujos del minijuego. Cada uno se hace una vez y se guarda como una imagen en su propio <canvas>.
 * Durante la partida solo se colocan en otro sitio: por eso las latas pueden brillar sin ir lentas.
 */

// La pantalla del juego mide siempre 390 de ancho por dentro, sea cual sea el móvil
export const ANCHO = 390;

export const LATA = { ancho: 48, alto: 120 };

export const COLORES = [
    { nombre: 'amarilla', hex: '#FFE600' },
    { nombre: 'azul', hex: '#3D8BFF' },
    { nombre: 'rosa', hex: '#FF3EA5' },
    { nombre: 'verde', hex: '#3DDC4C' },
    { nombre: 'naranja', hex: '#FF7A1A' },
    { nombre: 'morada', hex: '#A66BFF' },
    { nombre: 'blanca', hex: '#F2F2F2' },
    { nombre: 'roja', hex: '#FF2F3A' },
];

// El de la lata divina
export const ORO = '#FFC93C';

// La lata mide 100 × 250 en su propio dibujo
const CUERPO = 'M22 10H78Q80 10 81 13C84 25 96 29 96 44V222Q96 232 88 238L84 243Q82 246 79 246H21Q18 246 16 243L12 238Q4 232 4 222V44C4 29 16 25 19 13Q20 10 22 10Z';
const RAYO = 'M66 58L24 136H47L34 204L80 112H56L76 58Z';
const LIQUIDO = 'M4 118C20 104 34 130 50 118S80 104 96 118V222Q96 232 88 238L84 243Q82 246 79 246H21Q18 246 16 243L12 238Q4 232 4 222Z';
const ALA = 'M44 -46C70 -92 122 -98 150 -84C138 -76 134 -70 134 -64C142 -64 146 -62 150 -58C138 -46 126 -44 120 -42C126 -40 130 -38 132 -34C112 -18 74 -10 44 -8Z';

export function crearLienzo(ancho, alto) {
    const c = document.createElement('canvas');

    c.width = Math.ceil(ancho);
    c.height = Math.ceil(alto);

    return c;
}

// --- La lata ---

// Hueco alrededor de la lata para que quepa el brillo
const MARGEN = 34;

function dibujarLata(ctx, color) {
    const cuerpo = new Path2D(CUERPO);

    // El brillo, con la sombra del canvas. Es lo que cuesta, y solo se hace aquí
    ctx.save();
    ctx.shadowColor = color;
    ctx.shadowBlur = 26 * ctx.getTransform().a;
    ctx.strokeStyle = color;
    ctx.lineWidth = 7;
    ctx.stroke(cuerpo);
    ctx.stroke(cuerpo);
    ctx.restore();

    ctx.fillStyle = '#0b0b0c';
    ctx.fill(cuerpo);

    ctx.fillStyle = color;
    ctx.globalAlpha = 0.45;
    ctx.fill(new Path2D(LIQUIDO));
    ctx.globalAlpha = 1;

    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.stroke(new Path2D('M4 118C20 104 34 130 50 118S80 104 96 118'));
    ctx.fill(new Path2D(RAYO));

    ctx.fillStyle = 'rgb(255 255 255 / 60%)';
    ctx.fill(new Path2D('M66 58L24 136H33L74 58Z'));

    ctx.lineWidth = 2;
    for (const [x, y, r] of [[20, 150, 4], [82, 140, 3], [76, 182, 5], [22, 196, 3]]) {
        ctx.beginPath();
        ctx.arc(x, y, r, 0, 7);
        ctx.stroke();
    }

    ctx.fillStyle = '#fff';
    ctx.font = "italic 800 31px 'Barlow Condensed', sans-serif";
    ctx.textAlign = 'center';
    ctx.fillText('TPFIT', 50, 230);

    ctx.lineWidth = 4.5;
    ctx.stroke(cuerpo);
    ctx.lineWidth = 2.5;
    ctx.stroke(new Path2D('M7 32Q50 41 93 32'));

    ctx.beginPath();
    ctx.ellipse(50, 10, 29, 6, 0, 0, 7);
    ctx.fillStyle = '#0b0b0c';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(50, 10, 9, 2.4, 0, 0, 7);
    ctx.fillStyle = '#fff';
    ctx.fill();

    ctx.strokeStyle = 'rgb(255 255 255 / 70%)';
    ctx.lineCap = 'round';
    ctx.stroke(new Path2D('M13 56V214'));
}

export function imagenLata(color, escala) {
    const e = (LATA.ancho / 100) * escala;
    const c = crearLienzo((100 + MARGEN * 2) * e, (250 + MARGEN * 2) * e);
    const ctx = c.getContext('2d');

    ctx.scale(e, e);
    ctx.translate(MARGEN, MARGEN);
    dibujarLata(ctx, color);

    return c;
}

export function imagenDivina(escala) {
    const e = (LATA.ancho / 100) * escala;
    const c = crearLienzo(420 * e, 420 * e);
    const ctx = c.getContext('2d');

    ctx.scale(e, e);
    ctx.translate(210, 210);

    const luz = ctx.createRadialGradient(0, 0, 20, 0, 0, 205);
    luz.addColorStop(0, 'rgb(255 214 110 / 65%)');
    luz.addColorStop(1, 'rgb(255 214 110 / 0%)');
    ctx.fillStyle = luz;
    ctx.fillRect(-210, -210, 420, 420);

    ctx.fillStyle = '#fff6d8';
    ctx.strokeStyle = '#d99a1c';
    ctx.lineWidth = 2.5;
    for (const lado of [1, -1]) {
        ctx.save();
        ctx.scale(lado, 1);
        ctx.fill(new Path2D(ALA));
        ctx.stroke(new Path2D(ALA));
        ctx.restore();
    }

    ctx.save();
    ctx.translate(-50, -125);
    dibujarLata(ctx, ORO);
    ctx.restore();

    for (const [grosor, color] of [[8, '#fff1b8'], [3.5, ORO]]) {
        ctx.beginPath();
        ctx.ellipse(0, -142, 34, 9, 0, 0, 7);
        ctx.strokeStyle = color;
        ctx.lineWidth = grosor;
        ctx.stroke();
    }

    return c;
}

// Una nube de humo o de fuego: un círculo que se difumina hacia fuera
export function imagenNube(interior, exterior) {
    const c = crearLienzo(64, 64);
    const ctx = c.getContext('2d');
    const d = ctx.createRadialGradient(32, 32, 2, 32, 32, 32);

    d.addColorStop(0, interior);
    d.addColorStop(0.55, exterior);
    d.addColorStop(1, 'rgb(0 0 0 / 0%)');
    ctx.fillStyle = d;
    ctx.fillRect(0, 0, 64, 64);

    return c;
}

// Las letras de las explosiones, con su borde. El borde cuesta mucho de dibujar, así que también se guardan
export function imagenLetras(texto, cuerpo, color, escala) {
    const fuente = `italic 800 ${cuerpo}px 'Barlow Condensed', sans-serif`;
    let ctx = crearLienzo(1, 1).getContext('2d');
    ctx.font = fuente;
    const ancho = ctx.measureText(texto).width + 26;
    const c = crearLienzo(ancho * escala, cuerpo * 1.3 * escala);

    ctx = c.getContext('2d');
    ctx.scale(escala, escala);
    ctx.font = fuente;
    ctx.textAlign = 'center';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#0b0b0c';
    ctx.strokeText(texto, ancho / 2, cuerpo);
    ctx.fillStyle = color;
    ctx.fillText(texto, ancho / 2, cuerpo);

    return { imagen: c, ancho, alto: cuerpo * 1.3 };
}

// El hongo son muchas nubes juntas: se dibuja una vez, en dos partes, y luego solo se estira
export function imagenHongo(nube, humo) {
    const tallo = crearLienzo(220, 244);
    const copa = crearLienzo(320, 180);
    let ctx = tallo.getContext('2d');
    const bola = (x, y, r, imagen, alfa) => {
        ctx.globalAlpha = alfa;
        ctx.drawImage(imagen, x - r, y - r, r * 2, r * 2);
    };

    // La polvareda del suelo y el tallo, más ancho abajo y arriba que en medio
    for (let i = -3; i <= 3; i++) {
        bola(110 + i * 24, 200 + Math.abs(i) * 2, 30 - Math.abs(i) * 4, i % 2 ? nube : humo, 0.75);
    }
    for (let i = 0; i <= 11; i++) {
        bola(110 + Math.sin(i * 2.4) * 4, 204 - 17 * i, 24 + 68 * (i / 11 - 0.45) ** 2, i % 3 === 2 ? humo : nube, 0.8);
    }

    // La copa: humo por fuera, fuego por dentro y lo más claro en el centro
    ctx = copa.getContext('2d');
    for (let i = 0; i <= 10; i++) {
        const a = Math.PI + (Math.PI * i) / 10;

        bola(160 + Math.cos(a) * 100, 112 + Math.sin(a) * 52, 44, humo, 0.9);
    }
    for (let i = 0; i <= 8; i++) {
        const a = Math.PI + (Math.PI * i) / 8;

        bola(160 + Math.cos(a) * 80, 112 + Math.sin(a) * 38, 42, nube, 0.85);
    }
    bola(160, 94, 62, nube, 1);

    return { tallo, copa };
}
