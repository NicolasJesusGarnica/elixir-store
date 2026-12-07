import { describe, expect, it } from 'vitest';
import {
  normalizarOrdenes,
  resolverBannersDeCache,
  combinarBannersFirestore,
} from './novedades.service';
import { NovedadBanner } from './novedad.model';

function bannerBase(id: string, orden: number): NovedadBanner {
  return {
    id,
    titulo: `Banner ${id}`,
    imagen: 'https://example.com/a.webp',
    perfumeId: 'test_perfume',
    orden,
    activo: true,
  };
}

describe('NovedadesService cache y eliminacion', () => {
  it('respeta una cache vacia [] sin resucitar BANNERS_INICIALES', () => {
    const res = resolverBannersDeCache('[]');
    expect(res).toEqual([]);
  });

  it('usa BANNERS_INICIALES solo cuando nunca hubo cache (null) o JSON invalido', () => {
    const sinCache = resolverBannersDeCache(null);
    expect(sinCache.length).toBe(3);

    const corrupto = resolverBannersDeCache('{invalido');
    expect(corrupto.length).toBe(3);
  });

  it('combinarBannersFirestore devuelve [] cuando Firestore esta vacio', () => {
    expect(combinarBannersFirestore([])).toEqual([]);
  });

  it('normalizarOrdenes reordena sin huecos despues de eliminar el primero', () => {
    const restantes = [bannerBase('b', 2), bannerBase('c', 3)];
    const { normalizados, huboCambios } = normalizarOrdenes(restantes);
    expect(huboCambios).toBe(true);
    expect(normalizados.map((b) => ({ id: b.id, orden: b.orden }))).toEqual([
      { id: 'b', orden: 1 },
      { id: 'c', orden: 2 },
    ]);
  });
});
