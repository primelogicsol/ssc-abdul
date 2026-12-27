import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { compareBySpiritualGenealogy } from '@/lib/mpa-taxonomy';

export async function GET() {
  try {
    const [saints, periods] = await Promise.all([
      prisma.saint.findMany({
        where: { deletedAt: null },
        orderBy: { name: 'asc' },
        select: {
          id: true,
          archiveId: true,
          name: true,
          slug: true,
          originalScriptName: true,
          alternateNames: true,
          honorificTitle: true,
          historicalClassification: true,
          transmissionRoleLabel: true,
          birthYear: true,
          deathYear: true,
          birthYearApprox: true,
          deathYearApprox: true,
          chronologyNote: true,
          biography: true,
          shortSummary: true,
          region: true,
          regionId: true,
          historicalPeriodId: true,
          isFounder: true,
          doctrinalConcepts: true,
          transmissionNotes: true,
          civilizationalImpacts: true,
          primarySourcesBrief: true,
          connectedModules: true,
          verificationStatus: true,
          dossier: {
            select: { id: true },
          },
          saintLineages: {
            select: {
              role: true,
              affiliationNote: true,
              isDisputed: true,
              lineage: {
                select: {
                  id: true,
                  name: true,
                  slug: true,
                },
              },
            },
          },
          saintThemes: {
            select: {
              theme: {
                select: {
                  id: true,
                  name: true,
                  slug: true,
                },
              },
            },
          },
        },
      }),
      prisma.historicalPeriod.findMany({
        where: { deletedAt: null },
        orderBy: { displayOrder: 'asc' },
        select: { id: true, name: true, startYear: true, endYear: true },
      }),
    ]);

    const periodById = new Map(periods.map((p) => [p.id, p]));

    const resolvePeriodName = (
      historicalPeriodId: string | null,
      birthYear: number | null,
      deathYear: number | null
    ): string | null => {
      if (historicalPeriodId && periodById.has(historicalPeriodId)) {
        return periodById.get(historicalPeriodId)!.name;
      }
      const refYear = birthYear ?? (deathYear ? deathYear - 45 : null);
      if (refYear == null) return null;
      const matched = periods.find(
        (p) => refYear >= p.startYear && (p.endYear == null || refYear <= p.endYear)
      );
      return matched?.name ?? null;
    };

    const mappedSaints = saints.map((s) => ({
      id: s.id,
      archive_id: s.archiveId,
      name: s.name,
      slug: s.slug,
      original_script_name: s.originalScriptName,
      alternate_names: s.alternateNames,
      honorific_title: s.honorificTitle,
      historical_classification: s.historicalClassification,
      transmission_role_label: s.transmissionRoleLabel,
      birth_year: s.birthYear,
      death_year: s.deathYear,
      birth_year_approx: s.birthYearApprox,
      death_year_approx: s.deathYearApprox,
      chronology_note: s.chronologyNote,
      biography: s.biography,
      short_summary: s.shortSummary,
      region: s.region,
      region_id: s.regionId,
      historical_period_id: s.historicalPeriodId,
      era: resolvePeriodName(s.historicalPeriodId, s.birthYear, s.deathYear),
      is_founder: s.isFounder,
      doctrinal_concepts: s.doctrinalConcepts,
      transmission_notes: s.transmissionNotes,
      civilizational_impacts: s.civilizationalImpacts,
      primary_sources_brief: s.primarySourcesBrief,
      connected_modules: Array.isArray(s.connectedModules) ? s.connectedModules : [],
      verification_status: s.verificationStatus,
      has_dossier: Boolean(s.dossier?.id),
      lineages: s.saintLineages.map((sl) => ({
        id: sl.lineage.id,
        name: sl.lineage.name,
        slug: sl.lineage.slug,
        role: sl.role,
        affiliation_note: sl.affiliationNote,
        is_disputed: sl.isDisputed,
      })),
      themes: s.saintThemes.map((st) => ({
        id: st.theme.id,
        name: st.theme.name,
        slug: st.theme.slug,
      })),
    }));

    mappedSaints.sort((a, b) => compareBySpiritualGenealogy(a, b));

    return NextResponse.json(
      { saints: mappedSaints },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=120',
        },
      }
    );
  } catch (error) {
    console.error('Error fetching saints:', error);
    return NextResponse.json({ error: 'Failed to fetch saints' }, { status: 500 });
  }
}
