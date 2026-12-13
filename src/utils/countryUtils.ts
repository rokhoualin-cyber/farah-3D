export interface CountryMeta {
  id: string;
  labelFr: string;
  labelAr: string;
  labelEn: string;
  code: string;
  gradient: string;
  accent: string;
}

export const COUNTRY_CATALOG: CountryMeta[] = [
  {
    id: 'algerie',
    labelFr: 'Algérie',
    labelAr: 'الجزائر',
    labelEn: 'Algeria',
    code: 'DZ',
    gradient: 'from-emerald-950 via-emerald-800/80 to-slate-950',
    accent: '#10b981',
  },
  {
    id: 'france',
    labelFr: 'France',
    labelAr: 'فرنسا',
    labelEn: 'France',
    code: 'FR',
    gradient: 'from-indigo-950 via-blue-900/70 to-slate-950',
    accent: '#60a5fa',
  },
  {
    id: 'maroc',
    labelFr: 'Maroc',
    labelAr: 'المغرب',
    labelEn: 'Morocco',
    code: 'MA',
    gradient: 'from-rose-950 via-red-900/70 to-slate-950',
    accent: '#fb7185',
  },
  {
    id: 'tunisie',
    labelFr: 'Tunisie',
    labelAr: 'تونس',
    labelEn: 'Tunisia',
    code: 'TN',
    gradient: 'from-red-950 via-rose-800/70 to-slate-950',
    accent: '#f43f5e',
  },
  {
    id: 'arab',
    labelFr: 'Monde Arabe',
    labelAr: 'العالم العربي',
    labelEn: 'Arab World',
    code: 'AR',
    gradient: 'from-amber-950 via-yellow-900/60 to-slate-950',
    accent: '#f5c451',
  },
  {
    id: 'espagne',
    labelFr: 'Espagne',
    labelAr: 'إسبانيا',
    labelEn: 'Spain',
    code: 'ES',
    gradient: 'from-amber-950 via-orange-900/60 to-slate-950',
    accent: '#fbbf24',
  },
  {
    id: 'uk',
    labelFr: 'Royaume-Uni',
    labelAr: 'المملكة المتحدة',
    labelEn: 'United Kingdom',
    code: 'UK',
    gradient: 'from-violet-950 via-indigo-900/70 to-slate-950',
    accent: '#a78bfa',
  },
  {
    id: 'usa',
    labelFr: 'États-Unis',
    labelAr: 'الولايات المتحدة',
    labelEn: 'United States',
    code: 'US',
    gradient: 'from-slate-900 via-sky-950/80 to-slate-950',
    accent: '#38bdf8',
  },
  {
    id: 'international',
    labelFr: 'International',
    labelAr: 'دولي',
    labelEn: 'International',
    code: 'INT',
    gradient: 'from-violet-950 via-purple-900/70 to-emerald-950/60',
    accent: '#a78bfa',
  },
];

export function detectCountryFromText(group: string, name: string): string {
  const txt = `${group} ${name}`.toLowerCase();
  if (/(^|\b)(dz|alger|algérie|algeria|entv|echorouk|ennahar|samira|dzair)(\b|$)/i.test(txt)) return 'algerie';
  if (/(^|\b)(fr|france|french|tf1|canal\+|m6|arte|bfm|france\s*2)(\b|$)/i.test(txt)) return 'france';
  if (/(^|\b)(ma|maroc|morocco|2m|al aoula|arriadia)(\b|$)/i.test(txt)) return 'maroc';
  if (/(^|\b)(tn|tunisie|tunisia|watania|nessma|el hiwar)(\b|$)/i.test(txt)) return 'tunisie';
  if (/(^|\b)(ar|arab|mbc|aljazeera|al jazeera|bein|rotana|osn|dubai|abu dhabi)(\b|$)/i.test(txt)) return 'arab';
  if (/(^|\b)(es|spain|espagne|laliga|movistar|antena)(\b|$)/i.test(txt)) return 'espagne';
  if (/(^|\b)(uk|gb|bbc|sky sports|itv|premier league)(\b|$)/i.test(txt)) return 'uk';
  if (/(^|\b)(us|usa|espn|hbo|cnn|fox|nbc|cbs)(\b|$)/i.test(txt)) return 'usa';
  return 'international';
}

export function getCountryMeta(countryId: string): CountryMeta {
  return (
    COUNTRY_CATALOG.find((c) => c.id === countryId) ||
    COUNTRY_CATALOG[COUNTRY_CATALOG.length - 1]
  );
}

export function isAdultText(group: string, name: string): boolean {
  const txt = `${group} ${name}`.toLowerCase();
  return /(\+18|18\+|xxx|adult|adults only|erotic|porn|x-rated|for adults)/i.test(txt);
}

export function isKidsText(group: string, name: string): boolean {
  const txt = `${group} ${name}`.toLowerCase();
  return /(kids|enfant|enfants|cartoon|dessin|disney|nickelodeon|gulli|tiji|spacetoon|cn|boing|jeunesse|animation)/i.test(txt);
}

export function isSportText(group: string, name: string): boolean {
  const txt = `${group} ${name}`.toLowerCase();
  return /(sport|sports|bein|rmc|foot|football|espn|dazn|eurosport|canal\+ sport|arriadia|f1|ufc|nba|tennis)/i.test(txt);
}
