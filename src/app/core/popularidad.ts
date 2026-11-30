import { Perfume } from './perfume.model';

/**
 * Puntajes explícitos de popularidad global y regional (Elixir Bolivia) por ID exacto.
 * Independiente del precio o de la casa: prioriza íconos virales, bestsellers históricos
 * y fragancias más solicitadas en frasco y decant.
 */
const SCORE_EXACTO: Record<string, number> = {
  // Súper íconos y virales #1 (94 - 100)
  jpg_le_male_elixir: 100,
  lattafa_khamrah: 99,
  armaf_club_de_nuit_intense: 99,
  '9_pm_black': 98,
  emporio_armani_stronger_with_you_intensely: 98,
  carolina_herrera_good_girl: 97,
  rasasi_hawas: 97,
  valentino_born_in_roma_intense: 97,
  lattafa_yara_clasico: 96,
  ariana_grande_cloud: 96,
  jpg_le_beau_le_parfum: 96,
  bharara_king: 96,
  xerjoff_erba_pura: 95,
  azzaro_tmw_edp_intense: 95,
  versace_eros_flame: 95,
  lattafa_asad: 95,
  giorgio_armani_acqua_di_gio: 95,
  paco_rabanne_one_million_elixir: 95,
  french_avenue_liquid_brun: 94,
  lattafa_eclaire: 94,
  hawas_ice: 94,
  carolina_herrera_good_girl_blush: 94,
  game_of_spades_full_house: 94,
  lancome_la_vie_est_belle: 94,

  // Bestsellers de altísima demanda (85 - 93)
  mandarine_sky: 93,
  paco_rabanne_invictus: 93,
  burberry_goddess: 93,
  mancera_red_tobacco: 92,
  versace_dylan_blue: 92,
  billie_eilish_dorado: 92,
  jpg_le_male_le_parfum: 92,
  lattafa_khamrah_qahwa: 92,
  carolina_herrera_212_vip_black: 92,
  burberry_her: 91,
  azzaro_tmw_parfum: 91,
  '9pm_rebel': 91,
  armaf_club_de_nuit_iconic: 91,
  jpg_le_beau_edt: 91,
  dior_fahrenheit: 91,
  hermes_terre_d: 90,
  lattafa_yara_candy: 90,
  lattafa_nebras: 90,
  paco_rabanne_one_million_royal: 90,
  afnan_turathi_blue: 90,
  emporio_armani_stronger_with_you_giorgio_armani: 90,
  sabrina_carpenter_sweet_tooth: 90,
  carolina_herrera_very_good_girl: 89,
  armaf_club_de_nuit_untold: 89,
  paco_rabanne_one_million_parfum: 89,
  xerjoff_torino_21: 89,
  jean_paul_gaultier_scandal_intense: 89,
  lattafa_asad_elixir: 89,
  asad_lattafa: 89, // Asad Bourbon
  hugo_boss_boss_bottled_elixir: 88,
  versace_bright_crystal: 88,
  french_avenue_vulcan_feu: 88,
  hawas_fire: 88,
  game_of_spades_full_house_refresh: 88,
  khadlaj_island: 88,
  paco_rabanne_invictus_victory: 88,
  sabrina_carpenter_cherry_baby_edp: 88,
  carolina_herrera_212: 87,
  jean_paul_gaultier_le_beau_paradise_garden: 87,
  valentino_born_in_roma: 87,
  lattafa_fakhar: 87,
  arabiyat_prestige_marwa: 87,
  armaf_club_de_nuit_precieux: 87,
  montblanc_explorer_extreme_mont_blanc: 87,
  '9_am_dive': 87,
  '9_pm_elixir': 87,
  givenchy_l_interdit_absolu_intense: 86,
  prada_luna_rossa_ocean_le: 86,
  viktor_rolf_flowerbomb_viktor_rolf_perfume: 86,
  bvlgari_man_in_black: 86,
  lattafa_angham: 86,
  lattafa_afeef: 86,
  lattafa_the_kingdom: 86,
  armaf_club_de_nuit_sillage: 86,
  ariana_grande_cloud_pink: 86,
  paco_rabanne_lady_million: 86,
  versace_eros_energy: 86,
  eros_najim: 85,
  jean_paul_gaultier_le_male: 85,
  jpg_le_beau_narcisse: 85,
  jpg_divine_elixir: 85,
  mancera_french_riviera: 85,
  odyssey_mandarin_sky_elixir: 85,
  odyssey_mandarin_sky_vintage: 85,
  game_of_spades_wildcard: 85,
  moschino_toy_2: 85,
  billie_eilish_negro: 85,

  // Muy populares de línea (76 - 84)
  turathi_electric: 84,
  '9_pm_night_out': 84,
  lattafa_yara_elixir: 84,
  lattafa_yara_tous: 84,
  lattafa_yara_moi: 84,
  lattafa_khamrah_dukhan: 84,
  lattafa_musamam_white_intense: 84,
  armaf_club_de_nuit_lionheart: 84,
  armaf_club_de_nuit_lion_heart: 83,
  rayhaan_lion: 83,
  rayhaan_elixir: 83,
  hawas_tropical: 83,
  hawas_malibu: 83,
  bharara_king_gold_edition: 83,
  sabrina_carpenter_caramel_dream: 83,
  ariana_grande_mod_blush: 83,
  ariana_grande_thank_u_next_2_0: 82,
  ariana_grande_god_is_a: 82,
  carolina_herrera_ch_good_girl_jasmine_absolute: 82,
  carolina_herrera_212_vip_rose: 82,
  carolina_herrera_bad_boy_le: 82,
  paco_rabanne_one_million_gold_elixir: 82,
  paco_rabanne_fame: 82,
  jesus_del_pozo_halloween: 82,
  jesus_del_pozo_halloween_man: 82,
  jesus_del_pozo_halloween_man_x: 82,
  khadlaj_island_dreams: 81,
  khadlaj_island_vanilla_dunes: 81,
  lattafa_eclaire_pistache: 81,
  lattafa_nebras_elixir: 81,
  rome_extradose: 81,
  al_haramain_amber_oud_extreme_gold_edition: 81,
  armaf_yum_yum: 81,
  odyssey_bahamas: 80,
  odyssey_go_mango: 80,
  armaf_odyssey_eau_de_montagne: 80,
  french_avenue_azzure_aoud: 80,
  french_avenue_spectre_ghost: 80,
  french_avenue_veneno: 80,
  french_avenue_veneno_scarlet: 80,
  game_of_spades_high_roller: 80,
  game_of_spades_bonus: 80,
  game_of_spades_emerald: 80,
  montblanc_legend: 79,
  calvin_klein_ck_one: 79,
  ralph_lauren_polo_polo_blue: 79,
  polo_blue: 79,
  ralph_lauren_polo_polo_red_ralph_lauren: 78,
  ab_blue: 78,
  ab_golden_secret: 78,
  ab_icon_men_edt: 78,
  ab_icon_men_edp: 78,
  antonio_banderas_icon_splendid_80: 78,
};

const CASAS_RECONOCIDAS: Record<string, number> = {
  Dior: 74,
  'Yves Saint Laurent': 74,
  Chanel: 74,
  TomFord: 73,
  Creed: 73,
  Xerjoff: 73,
  Valentino: 73,
  'Jean Paul Gaultier': 73,
  'Giorgio Armani': 72,
  'Emporio Armani': 72,
  'Carolina Herrera': 72,
  'Paco Rabanne': 72,
  Versace: 72,
  Azzaro: 71,
  Lancome: 71,
  Burberry: 71,
  Prada: 71,
  Givenchy: 71,
  Mancera: 70,
  Mugler: 70,
  Bulgari: 70,
  Bvlgari: 70,
  'Viktor & Rolf': 70,
  Hermes: 70,
  Lattafa: 70,
  Afnan: 70,
  Armaf: 70,
  Rasasi: 70,
  'French Avenue': 70,
  Bharara: 69,
  'Game of Spades': 69,
  'Jo Milano Paris': 69,
  Khadlaj: 68,
  'Ariana Grande': 69,
  'Billie Eilish': 68,
  'Sabrina Carpenter': 68,
  'Hugo Boss': 68,
  Montblanc: 68,
  'Dolce & Gabbana': 68,
  Moschino: 67,
  'Ralph Lauren Polo': 67,
  'Calvin Klein': 67,
  Lacoste: 66,
  'Al Haramain': 67,
  'Maison Alhambra': 66,
  Rayhaan: 66,
  'Antonio Banderas': 66,
  Guess: 65,
  'Jesus del Pozo': 66,
  Adidas: 62,
  Nike: 62,
  'Victoria\'s Secret': 64,
  'Air-Val': 40,
};

const SUBLINEAS_CONOCIDAS = [
  'khamrah',
  'yara',
  'asad',
  'hawas',
  'good girl',
  'one million',
  '1 million',
  'le beau',
  'le male',
  'classique',
  'scandal',
  'invictus',
  'odyssey',
  'club de nuit',
  '9 pm',
  '9pm',
  '9 am',
  'turathi',
  'cloud',
  'mod ',
  'thank u',
  'sweet like candy',
  'born in roma',
  'stronger with you',
  'eros',
  'the most wanted',
  'game of spades',
  'full house',
  'cherry baby',
  'sweet tooth',
  'caramel dream',
  'halloween',
  'goddess',
  'ck one',
  '212',
  'bad boy',
  'eclaire',
  'nebras',
  'fakhar',
  'mayar',
  'island',
  'bharara king',
  'viking',
  'veneno',
  'billie eilish',
];

function hashDeterministico(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 0xffffffff;
}

function extraerFranquicia(p: Perfume): string {
  const n = p.nombre.toLowerCase();
  for (const sub of SUBLINEAS_CONOCIDAS) {
    if (n.includes(sub)) return sub.trim();
  }
  return p.id;
}

/** Calcula un puntaje numérico de popularidad independiente de precio y orden alfabético. */
export function popularidadScore(p: Perfume): number {
  const nombreU = p.nombre.toUpperCase();
  const baseExacto = SCORE_EXACTO[p.id];
  let score = baseExacto ?? (CASAS_RECONOCIDAS[p.marca] ?? 60);

  if (baseExacto === undefined) {
    if (p.destacado) score += 4;
    if (p.nuevo) score += 2;
  }

  // Tener decants disponibles refleja alta rotación real en tienda
  if (p.volumenes && p.volumenes.length > 0) {
    score += 2.5;
  }

  // Penalizaciones para que testers, sets, colonias/mists y presentaciones dobles no tapen el frasco principal
  if (nombreU.includes('TESTER')) score -= 18;
  if (
    nombreU.includes('SET ') ||
    nombreU.includes(' SET') ||
    nombreU.includes('ESTUCHE') ||
    nombreU.includes('MINIATURA') ||
    nombreU.includes('MINI ') ||
    nombreU.includes('PCS') ||
    nombreU.includes('PZS')
  ) {
    score -= 14;
  }
  if (
    nombreU.includes('BODY SPLASH') ||
    nombreU.includes('BODY MIST') ||
    nombreU.includes('BODY SPRAY') ||
    nombreU.includes('BRUMA') ||
    nombreU.includes('COLONIA') ||
    nombreU.includes('ALL OVER SPRAY')
  ) {
    score -= 16;
  }
  if (
    nombreU.includes('(150ML)') ||
    nombreU.includes('(200ML)') ||
    nombreU.includes('1 LITRO') ||
    nombreU.includes('LIMITED EDITION')
  ) {
    score -= 10;
  }
  if (p.marca === 'Air-Val') {
    score -= 22;
  }

  // Desempate estable no-alfabético (0 .. 0.49) para evitar bloques A-Z cuando empatan
  return score + hashDeterministico(p.id) * 0.49;
}

/**
 * Ordena una lista de perfumes o decants poniendo los más populares primero,
 * rompiendo cualquier agrupación alfabética o rachas repetitivas de una misma marca,
 * línea o género consecutivo.
 */
export function ordenarPorPopularidadVariada(lista: Perfume[]): Perfume[] {
  if (lista.length <= 1) return [...lista];

  // Pre-ordenar por popularidad pura descendente
  const pendientes = lista
    .map((p) => ({
      p,
      score: popularidadScore(p),
      franquicia: extraerFranquicia(p),
    }))
    .sort((a, b) => b.score - a.score);

  const resultado: Perfume[] = [];
  const marcasRecientes: string[] = [];
  const franquiciasRecientes: string[] = [];
  const generosRecientes: string[] = [];

  const VENTANA_MARCA = 3;
  const VENTANA_FRANQUICIA = 5;
  const MAX_BRECHA_SCORE = 13;
  const MAX_LOOKAHEAD = 20;

  while (pendientes.length > 0) {
    const topeScore = pendientes[0].score;
    const limite = Math.min(pendientes.length, MAX_LOOKAHEAD);

    let mejorIdx = 0;
    let mejorValor = -Infinity;

    for (let i = 0; i < limite; i++) {
      const cand = pendientes[i];
      if (topeScore - cand.score > MAX_BRECHA_SCORE && i > 0) break;

      let ajuste = 0;
      // Evitar repetir la misma marca dentro de los últimos 3 puestos
      const idxMarca = marcasRecientes.lastIndexOf(cand.p.marca);
      if (idxMarca !== -1) {
        const distancia = marcasRecientes.length - idxMarca;
        ajuste -= (VENTANA_MARCA + 1 - distancia) * 4.5;
      }

      // Evitar repetir dos de la misma línea (ej. dos Khamrah, dos Good Girl, dos Yara) muy cerca
      const idxFranq = franquiciasRecientes.lastIndexOf(cand.franquicia);
      if (idxFranq !== -1) {
        const distanciaF = franquiciasRecientes.length - idxFranq;
        ajuste -= (VENTANA_FRANQUICIA + 1 - distanciaF) * 5;
      }

      // Pequeño incentivo a intercalar géneros (Hombre / Mujer / Unisex)
      const g = cand.p.genero;
      if (
        generosRecientes.length >= 2 &&
        generosRecientes[generosRecientes.length - 1] === g &&
        generosRecientes[generosRecientes.length - 2] === g
      ) {
        ajuste -= 2.5;
      }

      const valorEfectivo = cand.score + ajuste;
      if (valorEfectivo > mejorValor) {
        mejorValor = valorEfectivo;
        mejorIdx = i;
      }
    }

    const elegido = pendientes.splice(mejorIdx, 1)[0];
    resultado.push(elegido.p);

    marcasRecientes.push(elegido.p.marca);
    if (marcasRecientes.length > VENTANA_MARCA) marcasRecientes.shift();

    franquiciasRecientes.push(elegido.franquicia);
    if (franquiciasRecientes.length > VENTANA_FRANQUICIA) franquiciasRecientes.shift();

    generosRecientes.push(elegido.p.genero);
    if (generosRecientes.length > 4) generosRecientes.shift();
  }

  return resultado;
}
