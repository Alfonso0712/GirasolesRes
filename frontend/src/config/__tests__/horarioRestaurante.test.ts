import { describe, it, expect } from 'vitest';
import { obtenerEstadoHorarioLima } from '../horarioRestaurante';

describe('obtenerEstadoHorarioLima (D11)', () => {
  it('indica Abierto ahora en horario hábil de lunes a sábado (hora de Lima UTC-5)', () => {
    // Lunes 2026-11-30 07:00 Lima = 12:00 UTC
    const apertura = new Date('2026-11-30T12:00:00Z');
    expect(obtenerEstadoHorarioLima(apertura)).toEqual({
      estaAbierto: true,
      etiqueta: 'Abierto ahora · cierra a las 4:00 p. m.',
    });

    // Sábado 2026-12-05 15:59 Lima = 20:59 UTC
    const antesCierre = new Date('2026-12-05T20:59:00Z');
    expect(obtenerEstadoHorarioLima(antesCierre)).toEqual({
      estaAbierto: true,
      etiqueta: 'Abierto ahora · cierra a las 4:00 p. m.',
    });
  });

  it('indica Cerrado antes de las 7:00 a. m. en día hábil', () => {
    // Martes 2026-12-01 06:59 Lima = 11:59 UTC
    const madrugada = new Date('2026-12-01T11:59:00Z');
    expect(obtenerEstadoHorarioLima(madrugada)).toEqual({
      estaAbierto: false,
      etiqueta: 'Cerrado · abre hoy a las 7:00 a. m.',
    });
  });

  it('indica Cerrado después de las 4:00 p. m. de lunes a viernes', () => {
    // Lunes 2026-11-30 16:00 Lima = 21:00 UTC
    const cierreLunes = new Date('2026-11-30T21:00:00Z');
    expect(obtenerEstadoHorarioLima(cierreLunes)).toEqual({
      estaAbierto: false,
      etiqueta: 'Cerrado · abre mañana a las 7:00 a. m.',
    });
  });

  it('indica Cerrado · abre el lunes a las 7:00 a. m. el sábado desde las 16:00 y todo el domingo', () => {
    // Sábado 2026-12-05 16:00 Lima = 21:00 UTC
    const cierreSabado = new Date('2026-12-05T21:00:00Z');
    expect(obtenerEstadoHorarioLima(cierreSabado)).toEqual({
      estaAbierto: false,
      etiqueta: 'Cerrado · abre el lunes a las 7:00 a. m.',
    });

    // Domingo 2026-12-06 10:00 Lima = 15:00 UTC
    const domingo = new Date('2026-12-06T15:00:00Z');
    expect(obtenerEstadoHorarioLima(domingo)).toEqual({
      estaAbierto: false,
      etiqueta: 'Cerrado · abre el lunes a las 7:00 a. m.',
    });
  });
});
