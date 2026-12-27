/**
 * SSC-MPA-02 & SSC-MPA-500-SGC-01 | Spiritual Genealogy & Historical Identity Architecture
 *
 * Explicit, source-supported classifications and 10-section canonical spiritual
 * genealogy for the Sufi Science Center Masters of the Path Global Scholarly Archive.
 * Name-based and keyword-based spiritual classification inference is strictly prohibited.
 */

export const HISTORICAL_CLASSIFICATIONS = {
  prophetic_foundation: {
    key: 'prophetic_foundation',
    label: 'Prophetic Foundation',
    description: 'The foundational prophetic authority of Islamic spiritual transmission; recipient of Divine Qurʾanic revelation.',
  },
  primary_spiritual_transmitter: {
    key: 'primary_spiritual_transmitter',
    label: 'Primary Spiritual Transmission',
    description: 'Imam ʿAlī ibn Abī Ṭālib (RA) and Abū Bakr al-Ṣiddīq (RA) — co-equal primary fountains of the ʿAlawī and Ṣiddīqī spiritual lineages.',
  },
  early_spiritual_transmitter: {
    key: 'early_spiritual_transmitter',
    label: 'Early Spiritual Transmitter',
    description: 'First-century Companions (Ṣaḥāba) and Successors (Tābiʿūn, including Uways al-Qaranī) anchoring early spiritual transmission.',
  },
  companion_early_transmitter: {
    key: 'companion_early_transmitter',
    label: 'Early Spiritual Transmitter',
    description: 'Companions (Ṣaḥāba) and first-generation transmitters anchoring early spiritual genealogy.',
  },
  early_ascetic: {
    key: 'early_ascetic',
    label: 'Formative Mystic & Ascetic',
    description: 'Pre-ṭarīqa ascetics (zuhhād) and formative masters of ethical-contemplative piety.',
  },
  spiritual_master: {
    key: 'spiritual_master',
    label: 'Spiritual Master',
    description: 'Formally recognized spiritual guides (shuyūkh / murshids) of documented contemplative transmission.',
  },
  order_founder: {
    key: 'order_founder',
    label: 'Founder of Spiritual Order',
    description: 'Eponymous or institutional founders of distinct Sufi orders (ṭuruq) or autonomous regional ways.',
  },
  lineage_custodian: {
    key: 'lineage_custodian',
    label: 'Lineage Master & Custodian',
    description: 'Principal silsila transmitters, sub-branch progenitors, and khānaqāh heads preserving order methodology.',
  },
  mystical_philosopher: {
    key: 'mystical_philosopher',
    label: 'Mystical Philosopher',
    description: 'Systematizers of Sufi metaphysics, ontology, epistemology, and philosophical cosmology.',
  },
  mystical_poet: {
    key: 'mystical_poet',
    label: 'Mystical Poet',
    description: 'Poets and literary masters whose classical or vernacular verse transmitted Sufi teachings across cultures.',
  },
  woman_mystic_teacher: {
    key: 'woman_mystic_teacher',
    label: 'Woman Mystic & Teacher',
    description: 'Female Sufi masters, ascetics, poets, scholars, and initiating teachers documented in historical sources.',
  },
  religious_scholar: {
    key: 'religious_scholar',
    label: 'Religious Scholar',
    description: 'Jurists, theologians, traditionists, and authors of foundational Sufi manuals integrating sharīʿa and ṭarīqa.',
  },
  spiritual_reformer: {
    key: 'spiritual_reformer',
    label: 'Spiritual Reformer & Revivalist',
    description: 'Figures who led documented doctrinal, ethical, educational, or institutional renewal movements.',
  },
  modern_mystical_intellectual: {
    key: 'modern_mystical_intellectual',
    label: 'Modern Mystical Intellectual',
    description: 'Modern and contemporary philosophers, scholars, and authors engaging Sufi metaphysics and tradition.',
  },
} as const;

export type HistoricalClassificationKey = keyof typeof HISTORICAL_CLASSIFICATIONS;

export const VALID_HISTORICAL_CLASSIFICATION_KEYS = Object.keys(
  HISTORICAL_CLASSIFICATIONS
) as HistoricalClassificationKey[];

export function getClassificationLabel(key?: string | null): string {
  if (key && key in HISTORICAL_CLASSIFICATIONS) {
    return HISTORICAL_CLASSIFICATIONS[key as HistoricalClassificationKey].label;
  }
  return HISTORICAL_CLASSIFICATIONS.spiritual_master.label;
}

export const LINEAGE_TYPES = {
  pre_institutional: 'Pre-Institutional Transmission',
  tariqa: 'Classical Sufi Order (Ṭarīqa)',
  sub_order: 'Sub-Order / Regional Branch',
  regional_tradition: 'Regional Spiritual Tradition',
  independent_way: 'Non-Institutional Mystical Way',
  philosophical_school: 'Metaphysical & Intellectual School',
} as const;

export type LineageTypeKey = keyof typeof LINEAGE_TYPES;

export interface GenealogySectionMeta {
  roman: string;
  order: number;
  key: string;
  title: string;
  subtitle: string;
}

export const GENEALOGY_SECTIONS: GenealogySectionMeta[] = [
  {
    roman: 'I',
    order: 1,
    key: 'prophetic_foundation',
    title: 'Prophetic Foundation',
    subtitle: 'The foundational prophetic authority of Islamic spiritual transmission.',
  },
  {
    roman: 'II',
    order: 2,
    key: 'primary_transmission',
    title: 'Primary Spiritual Transmission',
    subtitle: 'Co-equal foundational transmission streams — Alid spiritual transmission and Siddiqi spiritual transmission.',
  },
  {
    roman: 'III',
    order: 3,
    key: 'early_transmitters',
    title: 'Early Spiritual Transmitters',
    subtitle: 'First-century Companions (Ṣaḥāba) and the Tābiʿī archetype of Uwaysī spiritual transmission.',
  },
  {
    roman: 'IV',
    order: 4,
    key: 'formative_mysticism',
    title: 'Formative Mysticism',
    subtitle: 'Eighth- and ninth-century exemplars of ascetic detachment, interior vigilance, and divine love.',
  },
  {
    roman: 'V',
    order: 5,
    key: 'classical_authorities',
    title: 'Classical Sufi Authorities',
    subtitle: 'Ninth- to eleventh-century masters and manualists who codified contemplative psychology, stations, and ethics.',
  },
  {
    roman: 'VI',
    order: 6,
    key: 'order_founders',
    title: 'Founders of Spiritual Orders',
    subtitle: 'Eponymous founders of historically documented Sufi orders (ṭuruq) and regional contemplative traditions.',
  },
  {
    roman: 'VII',
    order: 7,
    key: 'lineage_masters',
    title: 'Lineage Masters and Regional Pioneers',
    subtitle: 'Initiatic guides, lineage custodians, women teachers, and scholar-saints across global civilizational centers.',
  },
  {
    roman: 'VIII',
    order: 8,
    key: 'philosophers_poets',
    title: 'Mystical Philosophers and Poets',
    subtitle: 'Architects of Sufi metaphysics and classical/vernacular poetic traditions from Al-Andalus to Kashmir.',
  },
  {
    roman: 'IX',
    order: 9,
    key: 'spiritual_reformers',
    title: 'Spiritual Reformers and Revivalists',
    subtitle: 'Leaders of documented doctrinal renewal, ethical reform, and trans-regional institutional revival.',
  },
  {
    roman: 'X',
    order: 10,
    key: 'modern_contemporary',
    title: 'Modern and Contemporary Masters',
    subtitle: 'Modern lineage custodians, spiritual teachers, and scholarly interpreters of Sufi civilization.',
  },
];

export const CANONICAL_PRIORITY_BY_SLUG: Record<string, number> = {
  'prophet-muhammad': 1,
  'ali-ibn-abi-talib': 2,
  'abu-bakr-al-siddiq': 3,
  'salman-al-farsi': 4,
  'uways-al-qarani': 5,
  'hudhayfah-ibn-al-yaman': 6,
  'abu-dharr-al-ghifari': 7,
  'umm-al-darda-al-sughra': 8,
  'hasan-al-basri': 10,
  'jafar-al-sadiq': 11,
  'rabia-al-adawiyya': 12,
  'ibrahim-ibn-adham': 13,
  'fudayl-ibn-iyad': 14,
  'maruf-al-karkhi': 15,
  'bishr-al-hafi': 16,
  'harith-al-muhasibi': 17,
  'dhu-al-nun-al-misri': 18,
  'sari-al-saqati': 19,
  'bayazid-bastami': 20,
  'sahl-al-tustari': 21,
  'junayd-al-baghdadi': 22,
};

export interface GenealogicalSortable {
  slug?: string | null;
  name: string;
  historical_classification?: string | null;
  birth_year?: number | null;
  death_year?: number | null;
  era?: string | null;
  is_founder?: boolean | null;
}

export function resolveGenealogySectionOrder(s: GenealogicalSortable): number {
  const slug = s.slug || '';
  const cls = s.historical_classification || '';

  if (slug === 'prophet-muhammad' || cls === 'prophetic_foundation') return 1;
  if (
    slug === 'ali-ibn-abi-talib' ||
    slug === 'abu-bakr-al-siddiq' ||
    cls === 'primary_spiritual_transmitter'
  ) {
    return 2;
  }
  if (
    cls === 'early_spiritual_transmitter' ||
    cls === 'companion_early_transmitter'
  ) {
    return 3;
  }

  const death = s.death_year ?? (s.birth_year ? s.birth_year + 65 : null);
  const birth = s.birth_year ?? (s.death_year ? s.death_year - 65 : null);

  // Section IV: Formative Mysticism (Hasan al-Basri, Ja'far al-Sadiq, Rabi'a, Ibrahim ibn Adham, early_ascetic, or d. <= 865 CE)
  if (
    slug === 'hasan-al-basri' ||
    slug === 'jafar-al-sadiq' ||
    cls === 'early_ascetic' ||
    (death !== null && death <= 865)
  ) {
    return 4;
  }

  // Section X: Modern and Contemporary Masters (modern_mystical_intellectual, Contemporary era, or b. >= 1875 / d. >= 1925)
  if (
    cls === 'modern_mystical_intellectual' ||
    s.era === 'Contemporary' ||
    (birth !== null && birth >= 1875) ||
    (death !== null && death >= 1925)
  ) {
    return 10;
  }

  // Section VI: Founders of Spiritual Orders
  if (cls === 'order_founder') {
    return 6;
  }

  // Section IX: Spiritual Reformers and Revivalists
  if (cls === 'spiritual_reformer') {
    return 9;
  }

  // Section V: Classical Sufi Authorities (866 – 1125 CE foundational theorists & Baghdad/Khurasan masters)
  if (
    death !== null &&
    death >= 866 &&
    death <= 1125 &&
    cls !== 'mystical_poet'
  ) {
    return 5;
  }

  // Section VIII: Mystical Philosophers and Poets
  if (cls === 'mystical_philosopher' || cls === 'mystical_poet') {
    return 8;
  }

  // Section VII: Lineage Masters and Regional Pioneers
  return 7;
}

export function getGenealogySectionMeta(s: GenealogicalSortable): GenealogySectionMeta {
  const order = resolveGenealogySectionOrder(s);
  return GENEALOGY_SECTIONS.find((sec) => sec.order === order) || GENEALOGY_SECTIONS[6];
}

export function compareBySpiritualGenealogy(a: GenealogicalSortable, b: GenealogicalSortable): number {
  const sa = resolveGenealogySectionOrder(a);
  const sb = resolveGenealogySectionOrder(b);
  if (sa !== sb) return sa - sb;

  const pa = a.slug ? (CANONICAL_PRIORITY_BY_SLUG[a.slug] ?? 9999) : 9999;
  const pb = b.slug ? (CANONICAL_PRIORITY_BY_SLUG[b.slug] ?? 9999) : 9999;
  if (pa !== pb) return pa - pb;

  const ya = a.birth_year ?? (a.death_year ? a.death_year - 55 : 9999);
  const yb = b.birth_year ?? (b.death_year ? b.death_year - 55 : 9999);
  if (ya !== yb) return ya - yb;

  return a.name.localeCompare(b.name);
}

/**
 * Resolve clean institutional badge label(s) honoring SSC-MPA-500-SGC-01 safeguards:
 * - Prophet Muhammad ﷺ -> 'Prophetic Foundation' (never Tariqa or ordinary saint)
 * - Imam Ali (RA) -> 'Alid Spiritual Transmission'
 * - Abu Bakr (RA) -> 'Siddiqi Spiritual Transmission'
 * - Uways al-Qarani (RA) -> 'Tabiʿi · Uwaysi Foundation'
 * - Early Sahaba / Transmitters -> 'Early Spiritual Transmitter'
 */
export function resolvePrimaryBadges(saint: {
  slug?: string | null;
  historical_classification?: string | null;
  lineages?: { name: string; slug?: string }[] | null;
}): string[] {
  const slug = saint.slug || '';
  const cls = saint.historical_classification || '';

  if (slug === 'prophet-muhammad' || cls === 'prophetic_foundation') {
    return ['Prophetic Foundation'];
  }
  if (slug === 'ali-ibn-abi-talib') {
    return ['Alid Spiritual Transmission', 'Primary Transmission'];
  }
  if (slug === 'abu-bakr-al-siddiq') {
    return ['Siddiqi Spiritual Transmission', 'Primary Transmission'];
  }
  if (slug === 'uways-al-qarani') {
    return ['Tabiʿi · Uwaysi Foundation'];
  }
  if (
    cls === 'primary_spiritual_transmitter' ||
    cls === 'early_spiritual_transmitter' ||
    cls === 'companion_early_transmitter'
  ) {
    const extra = (saint.lineages || [])
      .filter((l) => l.slug !== 'formative-sufi-era')
      .map((l) => l.name);
    return ['Early Spiritual Transmitter', ...extra];
  }
  return (saint.lineages || []).map((l) => l.name);
}
