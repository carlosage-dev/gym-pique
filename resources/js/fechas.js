// 1 = lunes ... 7 = domingo, igual que la columna dia_semana
export const DIAS = [
    { numero: 1, letra: 'L', nombre: 'Lunes' },
    { numero: 2, letra: 'M', nombre: 'Martes' },
    { numero: 3, letra: 'X', nombre: 'Miércoles' },
    { numero: 4, letra: 'J', nombre: 'Jueves' },
    { numero: 5, letra: 'V', nombre: 'Viernes' },
    { numero: 6, letra: 'S', nombre: 'Sábado' },
    { numero: 7, letra: 'D', nombre: 'Domingo' },
];

// La fecha de hoy en este dispositivo: "2026-12-30"
export function fechaDeHoy() {
    const hoy = new Date();
    const mes = String(hoy.getMonth() + 1).padStart(2, '0');
    const dia = String(hoy.getDate()).padStart(2, '0');

    return `${hoy.getFullYear()}-${mes}-${dia}`;
}

// Con la hora, JavaScript la lee como hora local; sin ella, como UTC
function aDate(fecha) {
    return new Date(`${fecha}T00:00:00`);
}

export function diaDeLaSemana(fecha) {
    // getDay() empieza en domingo = 0
    return aDate(fecha).getDay() || 7;
}

// Del "2026-12-30" al "2026-12-31" va 1. Se redondea porque el día del cambio de hora no dura 24 horas
export function diasEntre(desde, hasta) {
    return Math.round((aDate(hasta) - aDate(desde)) / 86400000);
}

// 90 -> "1:30"
export function duracion(segundos) {
    return `${Math.floor(segundos / 60)}:${String(segundos % 60).padStart(2, '0')}`;
}

// "2026-12-14" -> "lun, 14 dic"
export function fechaCorta(fecha) {
    return aDate(fecha).toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' });
}
