/**
 * Bandera estacional para activar detalles navideños hasta el Día de Reyes
 * (6 de enero de 2027 inclusive, hora de Bolivia UTC-4).
 * A partir del 7 de enero se desactiva automáticamente sin necesidad de cambios urgentes,
 * y también puede apagarse manualmente poniendo `FORZAR_DESACTIVAR_NAVIDAD = true`.
 */
export const FORZAR_DESACTIVAR_NAVIDAD = false;

/** Fin del 6 de enero de 2027 en Bolivia (23:59:59 BOT = 2027-01-07T03:59:59Z) */
export const FIN_NAVIDAD_MS = new Date('2027-01-07T03:59:59Z').getTime();

export function esTemporadaNavidad(ahoraMs: number = Date.now()): boolean {
  if (FORZAR_DESACTIVAR_NAVIDAD) return false;
  return ahoraMs <= FIN_NAVIDAD_MS;
}
