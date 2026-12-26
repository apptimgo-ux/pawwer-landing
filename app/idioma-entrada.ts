import type { Locale } from './site-content';

// ISO 3166-1 alfa-2. Descartar códigos sin país (p. ej. XX, ZZ, T1).
const paises = new Set((
  'AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ ' +
  'CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR ' +
  'GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP ' +
  'KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ ' +
  'NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW ' +
  'SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ ' +
  'UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW'
).split(' '));

function idiomaNavegador(header: string | null): Locale {
  let elegido: Locale | undefined;
  let mejor = 0;
  let otroIdioma = false;
  for (const item of (header || '').split(',')) {
    const match = /^([a-z]{2,8})(?:-[a-z0-9]{1,8})*(?:\s*;\s*q=(0(?:\.\d{0,3})?|1(?:\.0{0,3})?))?$/i.exec(item.trim());
    if (!match) continue;
    const idioma = match[1].toLowerCase();
    const peso = Number(match[2] ?? 1);
    if (!peso) continue;
    if (idioma !== 'es' && idioma !== 'en') { otroIdioma = true; continue; }
    if (peso > mejor) { elegido = idioma; mejor = peso; }
  }
  return elegido ?? (otroIdioma ? 'en' : 'es');
}

type Entrada = {
  explicito: string | null;
  interno: boolean;
  preferencia?: string;
  pais: string | null;
  idiomas: string | null;
};

export function idiomaEntrada({ explicito, interno, preferencia, pais, idiomas }: Entrada): Locale {
  if (explicito === 'es' || explicito === 'en') return explicito;
  if (interno) return 'es';
  // Las cookies antiguas "es" y "en" se escribían automáticamente por ruta.
  if (preferencia === 'manual-es') return 'es';
  if (preferencia === 'manual-en') return 'en';
  const codigo = pais?.trim().toUpperCase();
  if (codigo && paises.has(codigo)) return codigo === 'MX' ? 'es' : 'en';
  return idiomaNavegador(idiomas);
}
