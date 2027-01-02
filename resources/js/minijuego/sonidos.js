/*
 * Los sonidos del minijuego, generados con la Web Audio API: no hay ningún archivo de audio.
 *
 * Cada sonido se fabrica una sola vez y se guarda grabado en memoria. Durante la partida solo se
 * reproduce la grabación: así puede tener eco y muchas capas sin dar tirones.
 */
import { abrirAudio, audioListo, soltarAudio } from '../audio';

// Muestras por segundo: las de un CD
const MUESTRAS = 44100;

// --- Las piezas con las que se monta cada sonido ---

function crearRuido(ctx, segundos) {
    const b = ctx.createBuffer(1, MUESTRAS * segundos, MUESTRAS);
    const d = b.getChannelData(0);

    for (let i = 0; i < d.length; i++) {
        d[i] = Math.random() * 2 - 1;
    }

    return b;
}

// El eco de una sala: ruido que se va apagando. Cuanto más grave, más lejos parece
function crearSala(ctx, segundos, corte) {
    const b = ctx.createBuffer(2, MUESTRAS * segundos, MUESTRAS);

    for (let canal = 0; canal < 2; canal++) {
        const d = b.getChannelData(canal);
        let suave = 0;

        for (let i = 0; i < d.length; i++) {
            suave += (Math.random() * 2 - 1 - suave) * corte;
            d[i] = suave * (1 - i / d.length) ** 3;
        }
    }

    const sala = ctx.createConvolver();
    sala.buffer = b;

    return sala;
}

// Aprieta el sonido, como un altavoz al límite: le da cuerpo a las explosiones
function crearSaturador(ctx, fuerza) {
    const s = ctx.createWaveShaper();

    s.curve = Float32Array.from({ length: 1025 }, (_, i) => Math.tanh((i / 512 - 1) * fuerza));

    return s;
}

/*
 * El taller: lo que necesita cada sonido para fabricarse. "seco" va directo a la salida y "sala" pasa por el eco.
 */
function crearTaller(ctx, { eco, corte, cuantoEco, saturar }) {
    const seco = ctx.createGain();
    const sala = ctx.createGain();
    const mezcla = saturar ? crearSaturador(ctx, saturar) : ctx.createGain();
    const ruido = crearRuido(ctx, 5);

    seco.connect(mezcla).connect(ctx.destination);
    sala.gain.value = cuantoEco;
    seco.connect(sala);
    sala.connect(crearSala(ctx, eco, corte)).connect(ctx.destination);

    function envolver({ t = 0, sube = 0.003, dura, vol }) {
        const g = ctx.createGain();

        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(vol, t + sube);
        g.gain.exponentialRampToValueAtTime(vol * 0.006, t + dura);
        g.gain.linearRampToValueAtTime(0, t + dura + 0.04);
        g.connect(seco);

        return g;
    }

    // Una nota que va de una frecuencia a otra mientras se apaga
    function tono({ onda = 'sine', de, a = de, baja, desafine = 0, ...resto }) {
        const { t = 0, dura } = resto;
        const o = ctx.createOscillator();

        o.type = onda;
        o.detune.value = desafine;
        o.frequency.setValueAtTime(de, t);
        o.frequency.exponentialRampToValueAtTime(a, t + (baja ?? dura));
        o.connect(envolver(resto));
        o.start(t);
        o.stop(t + dura + 0.05);
    }

    // Un golpe de ruido pasado por un filtro que se mueve
    function soplo({ filtro = 'lowpass', de, a = de, q = 0.7, ...resto }) {
        const { t = 0, dura } = resto;
        const s = ctx.createBufferSource();
        const f = ctx.createBiquadFilter();

        s.buffer = ruido;
        f.type = filtro;
        f.Q.value = q;
        f.frequency.setValueAtTime(de, t);
        f.frequency.exponentialRampToValueAtTime(a, t + dura);
        s.connect(f).connect(envolver(resto));
        s.start(t, Math.random());
        s.stop(t + dura + 0.05);
    }

    return { ctx, seco, tono, soplo, envolver };
}

const azar = (desde, hasta) => desde + Math.random() * (hasta - desde);

// --- Las explosiones: todo se frena y cae, con pitidos digitales por encima ---

function caida({ tono, soplo }, { t = 0, grande }) {
    const dura = 0.55 + grande * 1.9;

    // El golpe seco y la caída, con dos ondas casi iguales que se baten entre sí
    soplo({ filtro: 'bandpass', de: 2400, q: 1.2, dura: 0.035, vol: 1, sube: 0.001, t });
    tono({ de: 420 - grande * 120, a: 38 - grande * 8, baja: dura * 0.55, dura, vol: 1, t });
    tono({ onda: 'triangle', de: 426 - grande * 120, a: 40 - grande * 8, baja: dura * 0.6, dura: dura * 0.9, vol: 0.6, t });
    // El aire que se frena: un filtro muy estrecho que baja
    soplo({ filtro: 'bandpass', de: 3800, a: 170, q: 7, dura: dura * 1.05, vol: 2.2, sube: 0.02, t });
    // Metal
    for (const [de, vol] of [[611, 0.12], [977, 0.09], [1583, 0.06]]) {
        tono({ de, a: de * 0.82, dura: dura * 0.9, vol, t });
    }
    // Los pitidos: código que cae, cada vez más grave
    const pitidos = 5 + Math.round(grande * 13);
    for (let i = 0; i < pitidos; i++) {
        const de = 3100 * 0.5 ** ((i / pitidos) * 2) * azar(0.92, 1.08);

        tono({ onda: 'square', de, dura: 0.035, vol: 0.13 * (1 - (i / pitidos) * 0.7), sube: 0.001, t: t + 0.05 + (i / pitidos) * dura * 0.8 });
    }
}

const EXPLOSIONES = {
    bomba: { dura: 1.5, sala: { eco: 1.2, corte: 0.6, cuantoEco: 0.3, saturar: 1.1 }, tocar: (taller) => caida(taller, { grande: 0 }) },
    misil: { dura: 2.6, sala: { eco: 1.8, corte: 0.5, cuantoEco: 0.36, saturar: 1.3 }, tocar: (taller) => caida(taller, { grande: 0.42 }) },
    atomica: {
        dura: 4.4,
        sala: { eco: 3, corte: 0.35, cuantoEco: 0.48, saturar: 1.5 },
        tocar(taller) {
            caida(taller, { grande: 1 });
            // El latido grave que queda debajo
            for (let i = 0; i < 4; i++) {
                taller.tono({ de: 62, a: 31, baja: 0.18, dura: 0.5, vol: 0.9 - i * 0.2, t: 0.5 + i * 0.42 });
            }
        },
    },
};

// --- Los demás ---

const MELODIA = { eco: 0.4, corte: 0.5, cuantoEco: 0 };

// Una trompeta: varias sierras algo desafinadas, con un filtro que se abre al soplar y vibrato al final
function trompeta({ ctx, envolver }, { t, nota, dura, vol = 0.3 }) {
    const g = ctx.createGain();
    const f = ctx.createBiquadFilter();
    const vibrato = ctx.createOscillator();
    const cuanto = ctx.createGain();

    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.035);
    g.gain.linearRampToValueAtTime(vol * 0.75, t + 0.12);
    g.gain.setValueAtTime(vol * 0.75, t + Math.max(0.12, dura - 0.1));
    g.gain.linearRampToValueAtTime(0.0001, t + dura);
    f.type = 'lowpass';
    f.Q.value = 1.4;
    f.frequency.setValueAtTime(nota * 1.5, t);
    f.frequency.exponentialRampToValueAtTime(Math.min(nota * 9, 9000), t + 0.06);
    f.frequency.exponentialRampToValueAtTime(nota * 5, t + dura);
    vibrato.frequency.value = 5.4;
    cuanto.gain.setValueAtTime(0, t);
    cuanto.gain.setValueAtTime(0, t + 0.25);
    cuanto.gain.linearRampToValueAtTime(9, t + 0.6);
    vibrato.connect(cuanto);
    f.connect(g).connect(envolver({ t, sube: 0.001, dura: dura + 4, vol: 1 }));

    for (const desafine of [-7, 0, 6]) {
        const o = ctx.createOscillator();

        o.type = 'sawtooth';
        o.frequency.value = nota;
        // Cada nota entra desde un poco más abajo, como al soplar
        o.detune.setValueAtTime(desafine - 45, t);
        o.detune.linearRampToValueAtTime(desafine, t + 0.05);
        cuanto.connect(o.detune);
        o.connect(f);
        o.start(t);
        o.stop(t + dura + 0.05);
    }
    vibrato.start(t);
    vibrato.stop(t + dura + 0.05);
}

const AVISOS = {
    fallo: {
        dura: 0.4,
        sala: MELODIA,
        tocar({ tono }) {
            tono({ onda: 'triangle', de: 196, a: 185, dura: 0.12, vol: 0.5 });
            tono({ onda: 'triangle', de: 147, a: 139, dura: 0.2, vol: 0.5, t: 0.1 });
        },
    },
    nivel: {
        dura: 0.7,
        sala: MELODIA,
        tocar: ({ tono }) => [523, 659, 784].forEach((de, i) => tono({ onda: 'triangle', de, dura: 0.3, vol: 0.5, t: 0.12 + i * 0.08 })),
    },
    fin: {
        dura: 0.9,
        sala: MELODIA,
        tocar: ({ tono }) => [784, 659, 523].forEach((de, i) => tono({ onda: 'triangle', de, dura: 0.35, vol: 0.5, t: i * 0.16 })),
    },
    // La lata divina: tres notas de trompeta que suben, sol, do y mi, y la última se queda
    divina: {
        dura: 1.8,
        sala: { eco: 1.2, corte: 0.5, cuantoEco: 0.3, saturar: 0.9 },
        tocar(taller) {
            for (const [t, dura, notas] of [[0, 0.15, [196, 392]], [0.16, 0.15, [261.63, 523.25]], [0.32, 0.7, [130.81, 261.63, 392, 523.25, 659.25]]]) {
                // La más aguda es la melodía: las otras la acompañan más flojo
                notas.forEach((nota, i) => trompeta(taller, { t, nota, dura, vol: i === notas.length - 1 ? 0.34 : 0.2 }));
            }
            // Timbal y platillo, solo en la última
            taller.tono({ de: 147, a: 131, baja: 0.08, dura: 0.6, vol: 0.45, t: 0.32 });
            taller.soplo({ filtro: 'highpass', de: 5400, a: 3800, dura: 0.9, vol: 0.28, t: 0.32 });
        },
    },
};

const SONIDOS = { ...EXPLOSIONES, ...AVISOS };

// Lo fuerte que se oye cada uno. Las grabaciones se igualan antes
const VOLUMEN = { bomba: 0.17, misil: 0.23, atomica: 0.3, fallo: 0.07, nivel: 0.13, fin: 0.14, divina: 0.27 };

// --- Grabar ---

/*
 * Lo mide en trozos de 50 milisegundos y ajusta el más fuerte al volumen que toca, sin pasarse de 1.
 * No cuenta los graves, porque el altavoz de un móvil casi no los da: si contaran, allí se oiría flojo.
 */
function igualar(grabacion, volumen) {
    const canales = [grabacion.getChannelData(0), grabacion.getChannelData(1)];
    const trozo = MUESTRAS / 20;
    let pico = 0;
    let fuerte = 0;
    let graves = 0;

    for (let i = 0; i < grabacion.length; i += trozo) {
        let suma = 0;

        for (let j = i; j < Math.min(i + trozo, grabacion.length); j++) {
            pico = Math.max(pico, Math.abs(canales[0][j]), Math.abs(canales[1][j]));
            graves += (canales[0][j] - graves) * 0.036;
            suma += (canales[0][j] - graves) ** 2;
        }
        fuerte = Math.max(fuerte, Math.sqrt(suma / trozo));
    }

    const cuanto = Math.min(volumen / fuerte, 0.95 / pico);

    for (const canal of canales) {
        for (let i = 0; i < canal.length; i++) {
            canal[i] *= cuanto;
        }
        // Que el final no se corte de golpe
        for (let i = 1; i <= 4000; i++) {
            canal[canal.length - i] *= i / 4000;
        }
    }

    return grabacion;
}

async function grabar(nombre) {
    const { dura, sala, tocar } = SONIDOS[nombre];
    const ctx = new OfflineAudioContext(2, Math.ceil(MUESTRAS * dura), MUESTRAS);

    tocar(crearTaller(ctx, sala));

    return igualar(await ctx.startRendering(), VOLUMEN[nombre]);
}

const grabaciones = {};

// Se puede llamar antes de que nadie toque la pantalla: grabar no suena
export async function cargarSonidos() {
    // De uno en uno, para no parar la página
    for (const nombre of Object.keys(SONIDOS)) {
        grabaciones[nombre] ??= await grabar(nombre);
    }
}

// --- Reproducir ---

let salida = null;
let sonando = [];

export function sonar(nombre) {
    const audio = audioListo();
    const grabacion = grabaciones[nombre];

    if (!audio || !grabacion) {
        return;
    }

    // El audio es otro cada vez que se abre, y la salida va con él
    if (salida?.context !== audio) {
        // El compresor evita que varias explosiones juntas saturen
        salida = audio.createDynamicsCompressor();
        salida.threshold.value = -6;
        salida.knee.value = 6;
        salida.ratio.value = 12;
        salida.connect(audio.destination);
    }

    const fuente = audio.createBufferSource();
    const g = audio.createGain();

    fuente.buffer = grabacion;
    fuente.connect(g).connect(salida);

    if (EXPLOSIONES[nombre]) {
        // Varían un poco, para que no suenen siempre calcadas
        fuente.playbackRate.value = azar(0.93, 1.07);

        // Como mucho tres explosiones a la vez: la más vieja se apaga
        sonando.push(g);
        if (sonando.length > 3) {
            sonando.shift().gain.setTargetAtTime(0, audio.currentTime, 0.08);
        }
    }

    // Aunque acabe la partida, la última explosión suena entera
    abrirAudio(fuente);
    fuente.onended = () => {
        sonando = sonando.filter((otra) => otra !== g);
        soltarAudio(fuente);
    };

    fuente.start();
}
