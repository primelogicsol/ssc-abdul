import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { HISTORICAL_PERIODS } from './taxonomy-periods.mjs';
import { REGIONS } from './taxonomy-regions.mjs';
import { LINEAGES } from './taxonomy-lineages.mjs';
import { THEMES } from './taxonomy-themes.mjs';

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

async function main() {
  console.log('1. Seeding / updating 8 Historical Periods...');
  for (const p of HISTORICAL_PERIODS) {
    await prisma.historicalPeriod.upsert({
      where: { slug: p.slug },
      update: {
        name: p.name,
        startYear: p.startYear,
        endYear: p.endYear,
        islamicCalendarStart: p.islamicCalendarStart,
        islamicCalendarEnd: p.islamicCalendarEnd,
        displayOrder: p.displayOrder,
        description: p.description,
        significance: p.significance,
        keywords: p.keywords,
        deletedAt: null,
      },
      create: {
        slug: p.slug,
        name: p.name,
        startYear: p.startYear,
        endYear: p.endYear,
        islamicCalendarStart: p.islamicCalendarStart,
        islamicCalendarEnd: p.islamicCalendarEnd,
        displayOrder: p.displayOrder,
        description: p.description,
        significance: p.significance,
        keywords: p.keywords,
      },
    });
  }

  console.log(`2. Seeding / updating ${REGIONS.length} Regions...`);
  const roots = REGIONS.filter((r) => r.level === 0);
  const children = REGIONS.filter((r) => r.level >= 1);
  const regionIdBySlug = new Map();

  for (const r of roots) {
    const saved = await prisma.region.upsert({
      where: { slug: r.slug },
      update: {
        name: r.name,
        level: 0,
        parentRegionId: null,
        displayOrder: r.displayOrder,
        description: r.description,
        significance: r.significance ?? null,
        colorHex: r.colorHex ?? null,
        groupLabel: r.name,
        deletedAt: null,
      },
      create: {
        slug: r.slug,
        name: r.name,
        level: 0,
        parentRegionId: null,
        displayOrder: r.displayOrder,
        description: r.description,
        significance: r.significance ?? null,
        colorHex: r.colorHex ?? null,
        groupLabel: r.name,
      },
    });
    regionIdBySlug.set(r.slug, saved.id);
  }

  for (const c of children) {
    const parentId = regionIdBySlug.get(c.parentSlug);
    if (!parentId) throw new Error(`Missing parent region slug: ${c.parentSlug} for ${c.slug}`);
    const saved = await prisma.region.upsert({
      where: { slug: c.slug },
      update: {
        name: c.name,
        level: c.level,
        parentRegionId: parentId,
        displayOrder: c.displayOrder,
        description: c.description,
        deletedAt: null,
      },
      create: {
        slug: c.slug,
        name: c.name,
        level: c.level,
        parentRegionId: parentId,
        displayOrder: c.displayOrder,
        description: c.description,
      },
    });
    regionIdBySlug.set(c.slug, saved.id);
  }

  console.log(`3. Seeding / updating ${LINEAGES.length} Lineages & Traditions...`);
  const lRoots = LINEAGES.filter((l) => l.level === 0);
  const lChildren = LINEAGES.filter((l) => l.level >= 1);
  const lineageIdBySlug = new Map();

  for (const l of lRoots) {
    const saved = await prisma.lineage.upsert({
      where: { slug: l.slug },
      update: {
        name: l.name,
        level: 0,
        parentLineageId: null,
        lineageType: l.lineageType,
        groupLabel: l.groupLabel,
        founderName: l.founderName,
        foundedPeriod: l.foundedPeriod,
        originRegion: l.originRegion,
        displayOrder: l.displayOrder,
        description: l.description,
        deletedAt: null,
      },
      create: {
        slug: l.slug,
        name: l.name,
        level: 0,
        parentLineageId: null,
        lineageType: l.lineageType,
        groupLabel: l.groupLabel,
        founderName: l.founderName,
        foundedPeriod: l.foundedPeriod,
        originRegion: l.originRegion,
        displayOrder: l.displayOrder,
        description: l.description,
      },
    });
    lineageIdBySlug.set(l.slug, saved.id);
  }

  for (const l of lChildren) {
    const parentId = lineageIdBySlug.get(l.parentSlug);
    if (!parentId) throw new Error(`Missing parent lineage slug: ${l.parentSlug} for ${l.slug}`);
    const saved = await prisma.lineage.upsert({
      where: { slug: l.slug },
      update: {
        name: l.name,
        level: l.level,
        parentLineageId: parentId,
        lineageType: l.lineageType,
        groupLabel: l.groupLabel,
        founderName: l.founderName,
        foundedPeriod: l.foundedPeriod,
        originRegion: l.originRegion,
        displayOrder: l.displayOrder,
        description: l.description,
        deletedAt: null,
      },
      create: {
        slug: l.slug,
        name: l.name,
        level: l.level,
        parentLineageId: parentId,
        lineageType: l.lineageType,
        groupLabel: l.groupLabel,
        founderName: l.founderName,
        foundedPeriod: l.foundedPeriod,
        originRegion: l.originRegion,
        displayOrder: l.displayOrder,
        description: l.description,
      },
    });
    lineageIdBySlug.set(l.slug, saved.id);
  }

  console.log(`4. Seeding / updating ${THEMES.length} Intellectual & Doctrinal Themes...`);
  for (const t of THEMES) {
    await prisma.theme.upsert({
      where: { slug: t.slug },
      update: {
        name: t.name,
        category: t.category,
        displayOrder: t.displayOrder,
        description: t.description,
        deletedAt: null,
      },
      create: {
        slug: t.slug,
        name: t.name,
        category: t.category,
        displayOrder: t.displayOrder,
        description: t.description,
      },
    });
  }

  const [periodCount, regionCount, rootRegionCount, lineageCount, themeCount] = await Promise.all([
    prisma.historicalPeriod.count({ where: { deletedAt: null } }),
    prisma.region.count({ where: { deletedAt: null } }),
    prisma.region.count({ where: { deletedAt: null, level: 0 } }),
    prisma.lineage.count({ where: { deletedAt: null } }),
    prisma.theme.count({ where: { deletedAt: null } }),
  ]);

  console.log('Verified taxonomy counts in sufisciencecenter_mpa500_db:', {
    historicalPeriods: periodCount,
    totalRegions: regionCount,
    rootCivilizationalRegions: rootRegionCount,
    subRegions: regionCount - rootRegionCount,
    lineagesAndTraditions: lineageCount,
    scholarlyThemes: themeCount,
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
