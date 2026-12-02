import { describe, expect, it } from 'vitest';
import { limpiarUndefined } from './firestore-sanitize';
import { aplicarCachePerfume, combinarPerfumeLocalYRemoto } from './perfumes.service';
import { Perfume } from './perfume.model';

function crearPerfumeBase(overrides: Partial<Perfume> = {}): Perfume {
  return {
    id: 'adidas_champions_league_arena_edition',
    nombre: 'ADIDAS CHAMPIONS LEAGUE ARENA EDITION EDT 100 ML',
    marca: 'Adidas',
    tipo: 'Diseñador',
    genero: 'Hombre',
    descripcion: 'Descripción base.',
    etiquetas: ['Fresco'],
    notas: {
      salida: ['Bergamota'],
      corazon: ['Geranio'],
      fondo: ['Almizcle'],
    },
    acordes: [{ nombre: 'Citrus', porcentaje: 80, color: '#DCA427' }],
    clima: { invierno: 30, primavera: 80, verano: 90, otono: 50, dia: 85, noche: 40 },
    imagenes: ['https://pub-0ebf947f5aae4640acf31cf3822fa62a.r2.dev/perfumes/adidas.webp'],
    volumenes: [{ ml: 10, precioBs: 35 }],
    completo: { ml: 100, precioBs: 220 },
    activo: true,
    nuevo: false,
    destacado: false,
    ...overrides,
  };
}

describe('limpiarUndefined', () => {
  it('elimina propiedades undefined top-level y anidadas manteniendo null, 0 y false', () => {
    const entrada = {
      nombre: 'Test',
      precioBs: 0,
      activo: false,
      stock_inventario: undefined,
      completo: { ml: 100, precioBs: null },
      notas: undefined,
      anidado: { a: 1, b: undefined },
      lista: [1, undefined, { x: 'ok', y: undefined }],
    };

    const limpio = limpiarUndefined(entrada);

    expect('stock_inventario' in limpio).toBe(false);
    expect('notas' in limpio).toBe(false);
    expect('b' in limpio.anidado).toBe(false);
    expect(limpio.precioBs).toBe(0);
    expect(limpio.activo).toBe(false);
    expect(limpio.completo).toEqual({ ml: 100, precioBs: null });
    expect(limpio.lista).toEqual([1, { x: 'ok' }]);
  });

  it('conserva instancias no planas sin alterarlas (Date / FieldValue-like)', () => {
    class SentinelMock {
      constructor(readonly kind: string) {}
    }
    const sentinel = new SentinelMock('deleteField');
    const fecha = new Date('2026-01-01T00:00:00Z');
    const limpio = limpiarUndefined({
      notas: sentinel,
      creado: fecha,
      vacio: undefined,
    });

    expect(limpio.notas).toBe(sentinel);
    expect(limpio.creado).toBe(fecha);
    expect('vacio' in limpio).toBe(false);
  });
});

describe('combinarPerfumeLocalYRemoto', () => {
  it('no inyecta la clave stock_inventario: undefined al hidratar un perfume sin stock_inventario', () => {
    const local = crearPerfumeBase();
    const remote: Partial<Perfume> = {
      completo: { ml: 100, precioBs: 245 },
      volumenes: [{ ml: 10, precioBs: 40 }],
      activo: true,
    };

    const combinado = combinarPerfumeLocalYRemoto(local, remote);

    expect('stock_inventario' in combinado).toBe(false);
    expect(combinado.completo).toEqual({ ml: 100, precioBs: 245 });
    expect(combinado.volumenes).toEqual([{ ml: 10, precioBs: 40 }]);
  });

  it('prioriza ediciones remotas de acordes, notas, clima, marca, género y frasco desactivado (precioBs: null)', () => {
    const local = crearPerfumeBase();
    const nuevosAcordes = [{ nombre: 'Woody', porcentaje: 95, color: '#7E522F' }];
    const nuevasNotas = { salida: ['Limón'], corazon: ['Lavanda'], fondo: ['Cedro'] };
    const nuevoClima = { invierno: 70, primavera: 60, verano: 40, otono: 80, dia: 50, noche: 90 };

    const combinado = combinarPerfumeLocalYRemoto(local, {
      marca: 'Adidas Originals',
      genero: 'Unisex',
      completo: { ml: 100, precioBs: null },
      acordes: nuevosAcordes,
      notas: nuevasNotas,
      clima: nuevoClima,
      activo: false,
    });

    expect(combinado.marca).toBe('Adidas Originals');
    expect(combinado.genero).toBe('Unisex');
    expect(combinado.completo).toEqual({ ml: 100, precioBs: null });
    expect(combinado.acordes).toEqual(nuevosAcordes);
    expect(combinado.notas).toEqual(nuevasNotas);
    expect(combinado.clima).toEqual(nuevoClima);
    expect(combinado.activo).toBe(false);
  });

  it('usa los valores del JSON local cuando Firestore no define esos campos opcionales', () => {
    const local = crearPerfumeBase();
    const combinado = combinarPerfumeLocalYRemoto(local, {
      completo: { ml: 100, precioBs: 260 },
    });

    expect(combinado.acordes).toEqual(local.acordes);
    expect(combinado.notas).toEqual(local.notas);
    expect(combinado.clima).toEqual(local.clima);
    expect(combinado.volumenes).toEqual(local.volumenes);
    expect(combinado.completo).toEqual({ ml: 100, precioBs: 260 });
  });
});

describe('aplicarCachePerfume', () => {
  it('respeta completo.precioBs: null desde cache y nunca deja claves undefined', () => {
    const local = crearPerfumeBase();
    const res = aplicarCachePerfume(local, {
      completo: { ml: 100, precioBs: null },
      volumenes: [{ ml: 6, precioBs: 25 }],
      activo: false,
      stock_inventario: undefined,
    });

    expect('stock_inventario' in res).toBe(false);
    expect(res.completo).toEqual({ ml: 100, precioBs: null });
    expect(res.volumenes).toEqual([{ ml: 6, precioBs: 25 }]);
    expect(res.activo).toBe(false);
  });
});
