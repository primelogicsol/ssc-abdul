import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const wtRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const envPath = path.join(wtRoot, '.env');
if (!process.env.DATABASE_URL && fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf8');
  for (const line of envContent.split(/\r?\n/)) {
    const m = line.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
    if (m) process.env[m[1]] = m[2].trim().replace(/^["']|["']$/g, '');
  }
}

const require = createRequire(import.meta.url);
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const VALID_CLASSIFICATIONS = new Set([
  'prophetic_foundation',
  'primary_spiritual_transmitter',
  'early_spiritual_transmitter',
  'companion_early_transmitter',
  'early_ascetic',
  'spiritual_master',
  'order_founder',
  'lineage_custodian',
  'mystical_philosopher',
  'mystical_poet',
  'woman_mystic_teacher',
  'religious_scholar',
  'spiritual_reformer',
  'modern_mystical_intellectual',
]);

const VALID_MODULE_HREFS = new Set([
  '/foundations/lineages',
  '/foundations/periods',
  '/foundations/regions',
  '/foundations/themes',
  '/foundations/intellectual-heritage',
  '/foundations/spiritual-heritage',
  '/foundations/stations-of-the-path',
  '/knowledge-systems/architecture',
  '/knowledge-systems/stations',
  '/knowledge-systems/psychology',
  '/knowledge-systems/practices',
  '/knowledge-systems/bits',
  '/knowledge-systems/epistemology',
  '/knowledge-systems/science-sufism',
  '/dialogues',
  '/interfaith-coherence',
  '/media/sacred-kalam',
  '/inner-development',
]);

function normKey(s) {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '');
}

async function main() {
  const batchesDir = path.join(wtRoot, 'prisma', 'mpa500', 'batches');
  if (!fs.existsSync(batchesDir)) {
    console.log('No batches directory yet.');
    return;
  }

  const batchFiles = fs
    .readdirSync(batchesDir)
    .filter((f) => f.endsWith('.json'))
    .sort();

  const [regions, lineages, themes, periods] = await Promise.all([
    prisma.region.findMany({ where: { deletedAt: null } }),
    prisma.lineage.findMany({ where: { deletedAt: null } }),
    prisma.theme.findMany({ where: { deletedAt: null } }),
    prisma.historicalPeriod.findMany({ where: { deletedAt: null } }),
  ]);

  const regionBySlug = new Map(regions.map((r) => [r.slug, r]));
  const regionById = new Map(regions.map((r) => [r.id, r]));
  const lineageBySlug = new Map(lineages.map((l) => [l.slug, l]));
  const themeBySlug = new Map(themes.map((t) => [t.slug, t]));
  const periodBySlug = new Map(periods.map((p) => [p.slug, p]));

  const allRecords = [];
  for (const file of batchFiles) {
    const raw = fs.readFileSync(path.join(batchesDir, file), 'utf8');
    const parsed = JSON.parse(raw);
    const items = Array.isArray(parsed) ? parsed : parsed.records || [];
    for (const rec of items) {
      allRecords.push({ ...rec, __file: file });
    }
  }

  console.log(`Loaded ${allRecords.length} records across ${batchFiles.length} batch file(s). Validating...`);

  const errors = [];
  const seenArchiveIds = new Set();
  const seenSlugs = new Set();
  const seenNormNames = new Map();

  for (const r of allRecords) {
    const ctx = `[${r.__file} -> ${r.slug || r.name}]`;

    if (!r.archiveId || !/^SSC-MPA-\d{4}$/.test(r.archiveId)) {
      errors.push(`${ctx} Invalid archiveId: ${r.archiveId}`);
    } else if (seenArchiveIds.has(r.archiveId)) {
      errors.push(`${ctx} Duplicate archiveId: ${r.archiveId}`);
    }
    seenArchiveIds.add(r.archiveId);

    if (!r.slug || !/^[a-z0-9-]+$/.test(r.slug)) {
      errors.push(`${ctx} Invalid slug: ${r.slug}`);
    } else if (seenSlugs.has(r.slug)) {
      errors.push(`${ctx} Duplicate slug: ${r.slug}`);
    }
    seenSlugs.add(r.slug);

    const nk = normKey(r.name || '');
    if (!nk) {
      errors.push(`${ctx} Missing name`);
    } else if (seenNormNames.has(nk)) {
      errors.push(`${ctx} Potential duplicate name with ${seenNormNames.get(nk)}`);
    }
    seenNormNames.set(nk, r.slug);

    if (!VALID_CLASSIFICATIONS.has(r.historicalClassification)) {
      errors.push(`${ctx} Invalid historicalClassification: ${r.historicalClassification}`);
    }
    if (r.historicalClassification === 'prophetic_foundation' && r.slug !== 'prophet-muhammad') {
      errors.push(`${ctx} Only prophet-muhammad may have prophetic_foundation`);
    }
    if (r.historicalClassification === 'modern_mystical_intellectual' && r.isFounder) {
      errors.push(`${ctx} modern_mystical_intellectual must not be marked isFounder=true`);
    }

    if (!regionBySlug.has(r.regionSlug)) {
      errors.push(`${ctx} Unknown regionSlug: ${r.regionSlug}`);
    }
    if (!periodBySlug.has(r.periodSlug)) {
      errors.push(`${ctx} Unknown periodSlug: ${r.periodSlug}`);
    }

    if (r.birthYear != null && r.deathYear != null) {
      if (r.deathYear <= r.birthYear || r.deathYear - r.birthYear > 125) {
        errors.push(`${ctx} Implausible lifespan: ${r.birthYear}–${r.deathYear}`);
      }
    }
    if (r.birthYear == null && r.deathYear == null && !r.chronologyNote) {
      errors.push(`${ctx} Missing both birthYear and deathYear without chronologyNote`);
    }

    // Content-length governance checks
    const ssLen = (r.shortSummary || '').length;
    if (ssLen < 35 || ssLen > 175) {
      errors.push(`${ctx} shortSummary length (${ssLen}) outside governed range 35..175`);
    }
    const bioLen = (r.biography || '').length;
    if (bioLen < 60 || bioLen > 270) {
      errors.push(`${ctx} biography length (${bioLen}) outside governed range 60..270`);
    }

    if (!Array.isArray(r.doctrinalConcepts) || r.doctrinalConcepts.length < 2 || r.doctrinalConcepts.length > 6) {
      errors.push(`${ctx} doctrinalConcepts must have 2..6 items`);
    }
    if (!Array.isArray(r.transmissionNotes) || r.transmissionNotes.length < 1 || r.transmissionNotes.length > 4) {
      errors.push(`${ctx} transmissionNotes must have 1..4 items`);
    }
    if (!Array.isArray(r.civilizationalImpacts) || r.civilizationalImpacts.length < 2 || r.civilizationalImpacts.length > 4) {
      errors.push(`${ctx} civilizationalImpacts must have 2..4 items`);
    }
    if (!Array.isArray(r.primarySourcesBrief) || r.primarySourcesBrief.length < 2 || r.primarySourcesBrief.length > 5) {
      errors.push(`${ctx} primarySourcesBrief must have 2..5 items`);
    }

    if (!Array.isArray(r.connectedModules) || r.connectedModules.length < 2) {
      errors.push(`${ctx} connectedModules must have >= 2 items`);
    } else {
      for (const cm of r.connectedModules) {
        const baseHref = (cm.href || '').split('?')[0];
        if (!VALID_MODULE_HREFS.has(baseHref) && !baseHref.startsWith('/foundations/masters-of-the-path')) {
          errors.push(`${ctx} Invalid connectedModule href: ${cm.href}`);
        }
      }
    }

    if (!Array.isArray(r.lineages)) {
      errors.push(`${ctx} lineages must be an array`);
    } else {
      for (const l of r.lineages) {
        const lSlug = typeof l === 'string' ? l : l.slug;
        if (!lineageBySlug.has(lSlug)) {
          errors.push(`${ctx} Unknown lineage slug: ${lSlug}`);
        }
      }
    }

    if (!Array.isArray(r.themes) || r.themes.length < 2) {
      errors.push(`${ctx} themes must have >= 2 valid theme slugs`);
    } else {
      for (const tSlug of r.themes) {
        if (!themeBySlug.has(tSlug)) {
          errors.push(`${ctx} Unknown theme slug: ${tSlug}`);
        }
        if (tSlug === 'prophecy-revelation' && r.historicalClassification !== 'prophetic_foundation') {
          errors.push(`${ctx} Theme 'prophecy-revelation' is reserved exclusively for prophetic_foundation`);
        }
      }
    }

    // Dossier validation
    const d = r.dossier;
    if (!d) {
      errors.push(`${ctx} Missing 24-field dossier object`);
    } else {
      if (!d.extendedBiography || d.extendedBiography.length < 260) {
        errors.push(`${ctx} dossier.extendedBiography too short (< 260 chars)`);
      }
      if (!Array.isArray(d.majorTeachings) || d.majorTeachings.length < 2) {
        errors.push(`${ctx} dossier.majorTeachings must have >= 2 items`);
      }
      if (!Array.isArray(d.primarySources) || d.primarySources.length < 2) {
        errors.push(`${ctx} dossier.primarySources must have >= 2 items`);
      }
      if (!Array.isArray(d.secondarySources) || d.secondarySources.length < 2) {
        errors.push(`${ctx} dossier.secondarySources must have >= 2 items`);
      }
      if (!d.evidenceBreakdown || !d.evidenceBreakdown.historicalEvidence || !d.evidenceBreakdown.traditionalNarrative) {
        errors.push(`${ctx} dossier.evidenceBreakdown must distinguish historicalEvidence and traditionalNarrative`);
      }
    }
  }

  if (errors.length > 0) {
    console.error(`VALIDATION FAILED with ${errors.length} error(s):`);
    for (const err of errors.slice(0, 60)) console.error(' -', err);
    process.exit(1);
  }

  console.log(`All ${allRecords.length} records passed strict validation! Upserting into sufisciencecenter_mpa500_db...`);

  for (const r of allRecords) {
    const regionObj = regionBySlug.get(r.regionSlug);
    const parentRegion = regionObj.parentRegionId ? regionById.get(regionObj.parentRegionId) : null;
    const regionDisplay = r.regionDisplay || (parentRegion ? `${regionObj.name}, ${parentRegion.name}` : regionObj.name);
    const periodObj = periodBySlug.get(r.periodSlug);

    const saintData = {
      archiveId: r.archiveId,
      name: r.name,
      originalScriptName: r.originalScriptName || null,
      alternateNames: r.alternateNames || [],
      honorificTitle: r.honorificTitle || null,
      historicalClassification: r.historicalClassification,
      transmissionRoleLabel: r.transmissionRoleLabel || null,
      birthYear: r.birthYear ?? null,
      deathYear: r.deathYear ?? null,
      birthYearApprox: Boolean(r.birthYearApprox),
      deathYearApprox: Boolean(r.deathYearApprox),
      chronologyNote: r.chronologyNote || null,
      shortSummary: r.shortSummary,
      biography: r.biography,
      region: regionDisplay,
      regionId: regionObj.id,
      historicalPeriodId: periodObj.id,
      birthPlace: r.birthPlace || null,
      residenceCenters: r.residenceCenters || [],
      teachingCenters: r.teachingCenters || [],
      burialLocation: r.burialLocation || null,
      isFounder: Boolean(r.isFounder),
      doctrinalConcepts: r.doctrinalConcepts,
      transmissionNotes: r.transmissionNotes,
      civilizationalImpacts: r.civilizationalImpacts,
      primarySourcesBrief: r.primarySourcesBrief,
      connectedModules: r.connectedModules,
      verificationStatus: r.verificationStatus || 'verified',
      deletedAt: null,
    };

    const savedSaint = await prisma.saint.upsert({
      where: { slug: r.slug },
      update: saintData,
      create: {
        slug: r.slug,
        ...saintData,
      },
    });

    // Sync lineages
    const desiredLineages = r.lineages.map((l) =>
      typeof l === 'string'
        ? { slug: l, role: null, affiliationNote: null, isDisputed: false }
        : {
            slug: l.slug,
            role: l.role || null,
            affiliationNote: l.affiliationNote || null,
            isDisputed: Boolean(l.isDisputed),
          }
    );
    await prisma.saintLineage.deleteMany({ where: { saintId: savedSaint.id } });
    if (desiredLineages.length > 0) {
      await prisma.saintLineage.createMany({
        data: desiredLineages.map((dl) => ({
          saintId: savedSaint.id,
          lineageId: lineageBySlug.get(dl.slug).id,
          role: dl.role,
          affiliationNote: dl.affiliationNote,
          isDisputed: dl.isDisputed,
        })),
        skipDuplicates: true,
      });
    }

    // Sync themes
    const uniqueThemeSlugs = Array.from(new Set(r.themes));
    await prisma.saintTheme.deleteMany({ where: { saintId: savedSaint.id } });
    await prisma.saintTheme.createMany({
      data: uniqueThemeSlugs.map((ts) => ({
        saintId: savedSaint.id,
        themeId: themeBySlug.get(ts).id,
      })),
      skipDuplicates: true,
    });

    // Upsert 24-field dossier
    const d = r.dossier;
    const dossierData = {
      extendedBiography: d.extendedBiography,
      spiritualTeachers: d.spiritualTeachers || [],
      documentedDisciples: d.documentedDisciples || [],
      transmissionChains: d.transmissionChains || [],
      majorTeachings: d.majorTeachings || [],
      philosophicalContributions: d.philosophicalContributions || [],
      spiritualPractices: d.spiritualPractices || [],
      authoredWorks: d.authoredWorks || [],
      manuscriptsTextualHeritage: d.manuscriptsTextualHeritage || null,
      civilizationalInfluence: d.civilizationalInfluence || null,
      historicalControversies: d.historicalControversies || null,
      contemporaryRelevance: d.contemporaryRelevance || null,
      primarySources: d.primarySources || [],
      secondarySources: d.secondarySources || [],
      evidenceBreakdown: d.evidenceBreakdown || {},
      verificationNotes: d.verificationNotes || null,
    };

    await prisma.saintDossier.upsert({
      where: { saintId: savedSaint.id },
      update: dossierData,
      create: {
        saintId: savedSaint.id,
        ...dossierData,
      },
    });
  }

  const [totalSaints, nullRegionSaints, totalDossiers, saintLineageLinks, saintThemeLinks] = await Promise.all([
    prisma.saint.count({ where: { deletedAt: null } }),
    prisma.saint.count({ where: { deletedAt: null, regionId: null } }),
    prisma.saintDossier.count(),
    prisma.saintLineage.count(),
    prisma.saintTheme.count(),
  ]);

  console.log('Ingestion complete! Verified DB state:', {
    totalSaints,
    nullRegionSaints,
    totalDossiers,
    saintLineageLinks,
    saintThemeLinks,
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
