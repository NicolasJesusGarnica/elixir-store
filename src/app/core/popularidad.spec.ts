import { describe, expect, it } from 'vitest';
import CATALOGO from '../../assets/perfumes.json';
import { Perfume } from './perfume.model';
import { ordenarPorPopularidadVariada, popularidadScore } from './popularidad';

const catalogo = CATALOGO as Perfume[];
const soloDecants = catalogo.filter((p) => p.volumenes && p.volumenes.length > 0);

describe('ordenarPorPopularidadVariada', () => {
  it('conserva todos los elementos sin duplicar ni perder ninguno', () => {
    const ordenado = ordenarPorPopularidadVariada(catalogo);
    expect(ordenado.length).toBe(catalogo.length);
    const idsOriginal = new Set(catalogo.map((p) => p.id));
    const idsOrdenado = new Set(ordenado.map((p) => p.id));
    expect(idsOrdenado.size).toBe(idsOriginal.size);
  });

  it('posiciona fragancias virales e íconos en la primera página de perfumes sin depender del precio ni orden alfabético', () => {
    const top18 = ordenarPorPopularidadVariada(catalogo).slice(0, 18);
    const ids = new Set(top18.map((p) => p.id));

    expect(ids.has('jpg_le_male_elixir')).toBe(true);
    expect(ids.has('lattafa_khamrah')).toBe(true);
    expect(ids.has('armaf_club_de_nuit_intense')).toBe(true);
    expect(ids.has('carolina_herrera_good_girl')).toBe(true);
    expect(ids.has('rasasi_hawas')).toBe(true);

    // No deben empezar con marcas alfabéticas como Adidas o Air-Val
    expect(top18.some((p) => p.marca === 'Adidas' || p.marca === 'Air-Val')).toBe(false);

    // Verifica alta variedad de casas y mezcla de géneros en la primera página
    const marcasUnicas = new Set(top18.map((p) => p.marca));
    const generosUnicos = new Set(top18.map((p) => p.genero));
    expect(marcasUnicas.size).toBeGreaterThanOrEqual(12);
    expect(generosUnicos.size).toBe(3);

    // Ninguna marca aparece dos veces seguidas en la primera página
    for (let i = 1; i < top18.length; i++) {
      expect(top18[i].marca).not.toBe(top18[i - 1].marca);
    }
  });

  it('ordena decants con los más populares primero y variedad de casas y géneros', () => {
    const top18Decants = ordenarPorPopularidadVariada(soloDecants).slice(0, 18);
    expect(top18Decants.length).toBe(18);

    const marcasUnicas = new Set(top18Decants.map((p) => p.marca));
    const generosUnicos = new Set(top18Decants.map((p) => p.genero));
    expect(marcasUnicas.size).toBeGreaterThanOrEqual(12);
    expect(generosUnicos.size).toBe(3);

    for (let i = 1; i < top18Decants.length; i++) {
      expect(top18Decants[i].marca).not.toBe(top18Decants[i - 1].marca);
    }
  });

  it('mantiene testers, sets y splashes por debajo de los frascos regulares', () => {
    const nubeRegular = catalogo.find((p) => p.id === 'ariana_grande_cloud')!;
    const nubeTester = catalogo.find((p) => p.id === 'ariana_grande_cloud_100')!;
    const nubeSplash = catalogo.find((p) => p.id === 'ariana_grande_cloud_body_splash')!;

    expect(popularidadScore(nubeRegular)).toBeGreaterThan(popularidadScore(nubeTester));
    expect(popularidadScore(nubeRegular)).toBeGreaterThan(popularidadScore(nubeSplash));
  });
});
