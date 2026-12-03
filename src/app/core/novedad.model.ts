export interface NovedadBanner {
  id: string;
  titulo: string;
  subtitulo?: string;
  imagen: string;
  /** Destino principal (compatibilidad con campañas de 1 solo perfume) */
  perfumeId: string;
  /** Lista de perfumes vinculados a esta novedad/promoción (1 o varios) */
  perfumeIds?: string[];
  /** Si es true, muestra el badge de % de descuento (ej. -20%) de forma opcional */
  mostrarDescuento?: boolean;
  badge?: string;
  orden: number;
  activo: boolean;
}

/** Devuelve los IDs únicos de perfumes vinculados a una novedad (prioriza `perfumeIds`, cae a `perfumeId`). */
export function idsDeBanner(b: Pick<NovedadBanner, 'perfumeId' | 'perfumeIds'>): string[] {
  const fuente = b.perfumeIds?.length ? b.perfumeIds : b.perfumeId ? [b.perfumeId] : [];
  return [...new Set(fuente.filter((id) => typeof id === 'string' && id.trim().length > 0))];
}

/** True cuando la novedad agrupa varios perfumes (ej. campaña Black Friday / Navidad). */
export function bannerEsColeccion(b: Pick<NovedadBanner, 'perfumeId' | 'perfumeIds'>): boolean {
  return idsDeBanner(b).length > 1;
}
