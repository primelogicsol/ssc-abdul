/**
 * SSC-MPA-02 | Historical Identity Architecture & Taxonomy
 *
 * Explicit, source-supported classifications for historical figures in the
 * Sufi Science Center Masters of the Path Global Scholarly Archive.
 * Name-based and keyword-based spiritual classification inference is strictly prohibited.
 */

export const HISTORICAL_CLASSIFICATIONS = {
  prophetic_foundation: {
    key: 'prophetic_foundation',
    label: 'Prophetic Foundation',
    description: 'The Prophetic origin of Islamic revelation and inward spiritual discipline.',
  },
  companion_early_transmitter: {
    key: 'companion_early_transmitter',
    label: 'Companion & Early Transmitter',
    description: 'Companions (Ṣaḥāba) and first-generation transmitters anchoring early spiritual genealogy.',
  },
  early_ascetic: {
    key: 'early_ascetic',
    label: 'Early Ascetic',
    description: 'Pre-ṭarīqa ascetics (zuhhād) and formative masters of ethical-contemplative piety.',
  },
  spiritual_master: {
    key: 'spiritual_master',
    label: 'Spiritual Master',
    description: 'Formally recognized spiritual guides (shuyūkh / murshids) of documented contemplative transmission.',
  },
  order_founder: {
    key: 'order_founder',
    label: 'Founder of Order',
    description: 'Eponymous or institutional founders of distinct Sufi orders (ṭuruq) or autonomous regional ways.',
  },
  lineage_custodian: {
    key: 'lineage_custodian',
    label: 'Lineage Custodian',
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
    label: 'Spiritual Reformer',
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
