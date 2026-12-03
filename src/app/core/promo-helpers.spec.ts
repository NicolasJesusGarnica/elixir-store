import { describe, expect, it } from 'vitest';
import {
  Perfume,
  tienePromo,
  porcentajeDescuento,
  volumenMinPrecio,
  perfumeTienePromo,
  maxDescuentoPerfume,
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
