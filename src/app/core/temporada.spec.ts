import { describe, expect, it } from 'vitest';
import { FIN_NAVIDAD_MS, esTemporadaNavidad } from './temporada';

describe('esTemporadaNavidad', () => {
  it('está activa durante diciembre 2026', () => {
    const dic = new Date('2026-12-07T18:00:00Z').getTime();
    expect(esTemporadaNavidad(dic)).toBe(true);
  });

  it('sigue activa el Día de Reyes (6 de enero de 2027 en Bolivia)', () => {
    const reyesNocheBot = new Date('2027-01-07T03:00:00Z').getTime(); // 23:00 BOT del 6 de enero
    expect(esTemporadaNavidad(reyesNocheBot)).toBe(true);
    expect(esTemporadaNavidad(FIN_NAVIDAD_MS)).toBe(true);
  });

  it('se desactiva automáticamente después de Reyes (7 de enero de 2027)', () => {
    const sieteEneroMananaBot = new Date('2027-01-07T12:00:00Z').getTime(); // 08:00 BOT del 7 de enero
    expect(esTemporadaNavidad(sieteEneroMananaBot)).toBe(false);
    expect(esTemporadaNavidad(FIN_NAVIDAD_MS + 1)).toBe(false);
  });
});
