export const HORARIO_RESTAURANTE = {
  zonaHoraria: 'America/Lima',
  diasAbiertos: [1, 2, 3, 4, 5, 6] as readonly number[], // 0 = domingo, 1..6 = lunes..sábado
  horaApertura: 7,
  minutoApertura: 0,
  horaCierre: 16,
  minutoCierre: 0,
  etiquetaDiasCorto: 'Lun a Sáb',
  etiquetaDiasLargo: 'Lunes a Sábado',
  etiquetaHorarioHero: '7:00 AM – 4:00 PM',
  etiquetaHorarioContacto: '07:00 AM – 04:00 PM',
  etiquetaDomingo: 'Cerrado',
  telefonoPlano: '934127923',
  telefonoFormateado: '934 127 923',
  hrefTelefono: 'tel:934127923',
  /** Suposición: prefijo telefónico 51 correspondiente a Perú (confirmar antes de publicar). */
  prefijoPaisWhatsapp: '51',
  hrefWhatsapp: 'https://wa.me/51934127923',
} as const;

export interface EstadoHorarioRestaurante {
  estaAbierto: boolean;
  etiqueta: string;
}

const MAPA_DIA_SEMANA: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

const NOMBRES_DIA_ESPANOL: Record<number, string> = {
  0: 'el domingo',
  1: 'el lunes',
  2: 'el martes',
  3: 'el miércoles',
  4: 'el jueves',
  5: 'el viernes',
  6: 'el sábado',
};

function extraerPartesHoraLima(fecha: Date): { diaSemana: number; hora: number; minuto: number } {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: HORARIO_RESTAURANTE.zonaHoraria,
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });

  const parts = formatter.formatToParts(fecha);
  const weekday = parts.find((p) => p.type === 'weekday')?.value ?? 'Mon';
  const hourStr = parts.find((p) => p.type === 'hour')?.value ?? '0';
  const minuteStr = parts.find((p) => p.type === 'minute')?.value ?? '0';

  return {
    diaSemana: MAPA_DIA_SEMANA[weekday] ?? 1,
    hora: Number.parseInt(hourStr, 10) % 24,
    minuto: Number.parseInt(minuteStr, 10),
  };
}

/**
 * Calcula si el restaurante está abierto según la hora oficial de Lima (UTC-5)
 * y genera el texto descriptivo del estado actual.
 */
export function obtenerEstadoHorarioLima(ahora: Date = new Date()): EstadoHorarioRestaurante {
  const { diaSemana, hora, minuto } = extraerPartesHoraLima(ahora);
  const minutosActuales = hora * 60 + minuto;
  const minutosApertura = HORARIO_RESTAURANTE.horaApertura * 60 + HORARIO_RESTAURANTE.minutoApertura;
  const minutosCierre = HORARIO_RESTAURANTE.horaCierre * 60 + HORARIO_RESTAURANTE.minutoCierre;

  const esDiaAbierto = HORARIO_RESTAURANTE.diasAbiertos.includes(diaSemana);

  if (esDiaAbierto && minutosActuales >= minutosApertura && minutosActuales < minutosCierre) {
    return {
      estaAbierto: true,
      etiqueta: 'Abierto ahora · cierra a las 4:00 p. m.',
    };
  }

  if (esDiaAbierto && minutosActuales < minutosApertura) {
    return {
      estaAbierto: false,
      etiqueta: 'Cerrado · abre hoy a las 7:00 a. m.',
    };
  }

  // Buscar el próximo día abierto (sábado tarde o domingo → lunes)
  for (let offset = 1; offset <= 7; offset += 1) {
    const siguienteDia = (diaSemana + offset) % 7;
    if (HORARIO_RESTAURANTE.diasAbiertos.includes(siguienteDia)) {
      if (offset === 1 && siguienteDia !== 1) {
        return {
          estaAbierto: false,
          etiqueta: 'Cerrado · abre mañana a las 7:00 a. m.',
        };
      }
      return {
        estaAbierto: false,
        etiqueta: `Cerrado · abre ${NOMBRES_DIA_ESPANOL[siguienteDia]} a las 7:00 a. m.`,
      };
    }
  }

  return {
    estaAbierto: false,
    etiqueta: 'Cerrado · abre el lunes a las 7:00 a. m.',
  };
}
