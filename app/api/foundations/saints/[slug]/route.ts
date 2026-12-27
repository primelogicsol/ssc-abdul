import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;

    const saint = await prisma.saint.findFirst({
      where: {
        deletedAt: null,
        OR: [{ slug }, { archiveId: slug.toUpperCase() }],
      },
      include: {
        regionRef: {
          include: {
            parentRegion: true,
          },
        },
        historicalPeriod: true,
        saintLineages: {
          include: {
            lineage: true,
          },
        },
        saintThemes: {
          include: {
            theme: true,
          },
        },
        dossier: true,
      },
    });

    if (!saint) {
      return NextResponse.json({ error: 'Master archive entry not found' }, { status: 404 });
    }

    return NextResponse.json({
      saint: {
        id: saint.id,
        archive_id: saint.archiveId,
        slug: saint.slug,
        name: saint.name,
        original_script_name: saint.originalScriptName,
        alternate_names: saint.alternateNames,
        honorific_title: saint.honorificTitle,
        historical_classification: saint.historicalClassification,
        transmission_role_label: saint.transmissionRoleLabel,
        birth_year: saint.birthYear,
        death_year: saint.deathYear,
        birth_year_approx: saint.birthYearApprox,
        death_year_approx: saint.deathYearApprox,
        chronology_note: saint.chronologyNote,
        short_summary: saint.shortSummary,
        biography: saint.biography,
        region: saint.region,
        region_id: saint.regionId,
        region_detail: saint.regionRef
          ? {
              id: saint.regionRef.id,
              name: saint.regionRef.name,
              slug: saint.regionRef.slug,
              parent_name: saint.regionRef.parentRegion?.name ?? null,
              parent_slug: saint.regionRef.parentRegion?.slug ?? null,
            }
          : null,
        historical_period: saint.historicalPeriod
          ? {
              id: saint.historicalPeriod.id,
              name: saint.historicalPeriod.name,
              slug: saint.historicalPeriod.slug,
              start_year: saint.historicalPeriod.startYear,
              end_year: saint.historicalPeriod.endYear,
            }
          : null,
        birth_place: saint.birthPlace,
        residence_centers: saint.residenceCenters,
        teaching_centers: saint.teachingCenters,
        burial_location: saint.burialLocation,
        is_founder: saint.isFounder,
        doctrinal_concepts: saint.doctrinalConcepts,
        transmission_notes: saint.transmissionNotes,
        civilizational_impacts: saint.civilizationalImpacts,
        primary_sources_brief: saint.primarySourcesBrief,
        connected_modules: saint.connectedModules,
        verification_status: saint.verificationStatus,
        lineages: saint.saintLineages.map((sl) => ({
          id: sl.lineage.id,
          name: sl.lineage.name,
          slug: sl.lineage.slug,
          lineage_type: sl.lineage.lineageType,
          role: sl.role,
          affiliation_note: sl.affiliationNote,
          is_disputed: sl.isDisputed,
        })),
        themes: saint.saintThemes.map((st) => ({
          id: st.theme.id,
          name: st.theme.name,
          slug: st.theme.slug,
          category: st.theme.category,
        })),
        dossier: saint.dossier
          ? {
              extended_biography: saint.dossier.extendedBiography,
              spiritual_teachers: saint.dossier.spiritualTeachers,
              documented_disciples: saint.dossier.documentedDisciples,
              transmission_chains: saint.dossier.transmissionChains,
              major_teachings: saint.dossier.majorTeachings,
              philosophical_contributions: saint.dossier.philosophicalContributions,
              spiritual_practices: saint.dossier.spiritualPractices,
              authored_works: saint.dossier.authoredWorks,
              manuscripts_textual_heritage: saint.dossier.manuscriptsTextualHeritage,
              civilizational_influence: saint.dossier.civilizationalInfluence,
              historical_controversies: saint.dossier.historicalControversies,
              contemporary_relevance: saint.dossier.contemporaryRelevance,
              primary_sources: saint.dossier.primarySources,
              secondary_sources: saint.dossier.secondarySources,
              evidence_breakdown: saint.dossier.evidenceBreakdown,
              verification_notes: saint.dossier.verificationNotes,
            }
          : null,
      },
    });
  } catch (error) {
    console.error('Error fetching saint dossier:', error);
    return NextResponse.json({ error: 'Failed to fetch saint dossier' }, { status: 500 });
  }
}
