import { describe, expect, it } from 'vitest';
import {
  Perfume,
  tienePromo,
  porcentajeDescuento,
  volumenMinPrecio,
  perfumeTienePromo,
  maxDescuentoPerfume,
  tieneCompletoActivo,
  tieneDecantsActivos,
  volumenesActivos,
  precioMin,
  precioMax,
  promoPrincipal,
} from './perfume.model';
import { idsDeBanner, bannerEsColeccion } from './novedad.model';

function perfumeBase(overrides: Partial<Perfume> = {}): Perfume {
  return {
    id: 'test_perfume',
    nombre: 'Test Perfume EDP',
    marca: 'Test Brand',
    tipo: 'Diseñador',
    genero: 'Unisex',
    descripcion: '',
    etiquetas: [],
    notas: { salida: [], corazon: [], fondo: [] },
    imagenes: [],
    volumenes: [],
    completo: { ml: 100, precioBs: 800, precioAnteriorBs: 1000 },
    activo: true,
    nuevo: false,
    destacado: false,
    ...overrides,
  };
}

describe('Promociones y precios tachados', () => {
  it('detecta tienePromo solo cuando precioAnteriorBs supera al precio actual', () => {
    expect(tienePromo(800, 1000)).toBe(true);
    expect(tienePromo(1000, 1000)).toBe(false);
    expect(tienePromo(1200, 1000)).toBe(false);
    expect(tienePromo(800, null)).toBe(false);
    expect(tienePromo(null, 1000)).toBe(false);
    expect(tienePromo(0, 1000)).toBe(false);
  });

  it('calcula el porcentaje de descuento redondeado correctamente', () => {
    expect(porcentajeDescuento(800, 1000)).toBe(20);
    expect(porcentajeDescuento(500, 1000)).toBe(50);
    expect(porcentajeDescuento(1000, 1000)).toBe(0);
    expect(porcentajeDescuento(800, null)).toBe(0);
  });

  it('encuentra el decant mas economico con volumenMinPrecio', () => {
    const p = perfumeBase({
      volumenes: [
        { ml: 20, precioBs: 160, precioAnteriorBs: 200 },
        { ml: 6, precioBs: 65 },
        { ml: 10, precioBs: 95, precioAnteriorBs: 120 },
      ],
    });
    expect(volumenMinPrecio(p)?.ml).toBe(6);
    expect(volumenMinPrecio(perfumeBase({ volumenes: [] }))).toBeNull();
  });

  it('detecta perfumeTienePromo tanto en frasco completo como en decants', () => {
    const soloBotella = perfumeBase({ volumenes: [{ ml: 10, precioBs: 90 }] });
    expect(perfumeTienePromo(soloBotella)).toBe(true);
    expect(maxDescuentoPerfume(soloBotella)).toBe(20);

    const soloDecant = perfumeBase({
      completo: { ml: 100, precioBs: 1000, precioAnteriorBs: null },
      volumenes: [{ ml: 10, precioBs: 70, precioAnteriorBs: 100 }],
    });
    expect(perfumeTienePromo(soloDecant)).toBe(true);
    expect(maxDescuentoPerfume(soloDecant)).toBe(30);

    const sinPromo = perfumeBase({
      completo: { ml: 100, precioBs: 1000 },
      volumenes: [{ ml: 10, precioBs: 100 }],
    });
    expect(perfumeTienePromo(sinPromo)).toBe(false);
    expect(maxDescuentoPerfume(sinPromo)).toBe(0);
  });
});

describe('NovedadBanner seleccion multiple', () => {
  it('soporta banners individuales legacy con perfumeId sin perfumeIds', () => {
    const b = { perfumeId: 'dior_sauvage_edp' };
    expect(idsDeBanner(b)).toEqual(['dior_sauvage_edp']);
    expect(bannerEsColeccion(b)).toBe(false);
  });

  it('normaliza y deduplica perfumeIds cuando hay multiples perfumes', () => {
    const b = {
      perfumeId: 'perfume_a',
      perfumeIds: ['perfume_a', 'perfume_b', 'perfume_a', 'perfume_c', ''],
    };
    expect(idsDeBanner(b)).toEqual(['perfume_a', 'perfume_b', 'perfume_c']);
    expect(bannerEsColeccion(b)).toBe(true);
  });

  it('reconoce coleccion de 1 solo elemento dentro de perfumeIds como ficha directa', () => {
    const b = { perfumeId: '', perfumeIds: ['perfume_unico'] };
    expect(idsDeBanner(b)).toEqual(['perfume_unico']);
    expect(bannerEsColeccion(b)).toBe(false);
  });
});

describe('Pausar botella completa o decants sin perder precios', () => {
  it('pausa solo decants conservando los volumenes guardados para admin', () => {
    const p = perfumeBase({
      completoActivo: true,
      decantsActivos: false,
      completo: { ml: 100, precioBs: 420, precioAnteriorBs: 500 },
      volumenes: [{ ml: 10, precioBs: 75, precioAnteriorBs: 100 }],
    });

    expect(tieneCompletoActivo(p)).toBe(true);
    expect(tieneDecantsActivos(p)).toBe(false);
    expect(volumenesActivos(p)).toEqual([]);
    expect(volumenMinPrecio(p)).toBeNull();
    expect(precioMin(p)).toBe(420);
    expect(precioMax(p)).toBe(420);
    expect(maxDescuentoPerfume(p)).toBe(16);
    expect(p.volumenes.length).toBe(1);
  });

  it('pausa solo botella completa dejando decants activos disponibles', () => {
    const p = perfumeBase({
      completoActivo: false,
      decantsActivos: true,
      completo: { ml: 100, precioBs: 420, precioAnteriorBs: 500 },
      volumenes: [
        { ml: 6, precioBs: 55 },
        { ml: 20, precioBs: 115, precioAnteriorBs: 150 },
      ],
    });

    expect(tieneCompletoActivo(p)).toBe(false);
    expect(tieneDecantsActivos(p)).toBe(true);
    expect(volumenesActivos(p)).toHaveLength(2);
    expect(precioMin(p)).toBe(55);
    expect(precioMax(p)).toBe(115);
    expect(maxDescuentoPerfume(p)).toBe(23);
    expect(p.completo.precioBs).toBe(420);
  });

  it('elige la promocion destacada segun preferencia de botella o decant con promoPrincipal', () => {
    const ambos = perfumeBase({
      completo: { ml: 100, precioBs: 420, precioAnteriorBs: 500 },
      volumenes: [
        { ml: 6, precioBs: 55 },
        { ml: 20, precioBs: 115, precioAnteriorBs: 150 },
      ],
    });
    expect(promoPrincipal(ambos, false)).toEqual({
      etiqueta: 'Oferta',
      anterior: 500,
      actual: 420,
      porcentaje: 16,
    });
    expect(promoPrincipal(ambos, true)).toEqual({
      etiqueta: 'Oferta 20ml',
      anterior: 150,
      actual: 115,
      porcentaje: 23,
    });
  });
});
