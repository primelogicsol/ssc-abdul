import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { ObservatoryHero } from '@/components/observatory-hero';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { getClassificationLabel } from '@/lib/mpa-taxonomy';
import {
  ChevronRight,
  ArrowLeft,
  Calendar,
  MapPin,
  GitBranch,
  BookOpen,
  ScrollText,
  Network,
  ShieldCheck,
  Users,
  Sparkles,
  Globe,
  Scale,
} from 'lucide-react';

export const dynamic = 'force-dynamic';

interface PersonLinkEntry {
  name: string;
  slug?: string;
  relationship?: string;
  evidenceType?: string;
}

interface TransmissionChainEntry {
  lineage: string;
  chainSummary: string;
  evidenceStatus?: string;
}

interface AuthoredWorkEntry {
  title: string;
  originalTitle?: string;
  genre?: string;
  attributionStatus?: string;
  note?: string;
}

interface PrimarySourceEntry {
  citation: string;
  sourceType?: string;
  note?: string;
}

interface SecondarySourceEntry {
  author: string;
  title: string;
  publication?: string;
  year?: number | string;
}

interface EvidenceBreakdown {
  historicalEvidence?: string;
  traditionalNarrative?: string;
  disputedInterpretations?: string;
  philosophicalCommentary?: string;
}

interface ConnectedModuleRef {
  label: string;
  href: string;
}

async function getMasterEntry(slugOrId: string) {
  return prisma.saint.findFirst({
    where: {
      deletedAt: null,
      OR: [{ slug: slugOrId }, { archiveId: slugOrId.toUpperCase() }],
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
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const saint = await getMasterEntry(slug);
  if (!saint) {
    return {
      title: 'Archive Entry Not Found | Sufi Science Center USA',
    };
  }

  const lifespan =
    saint.birthYear && saint.deathYear
      ? `(${saint.birthYearApprox ? 'c. ' : ''}${saint.birthYear}–${saint.deathYearApprox ? 'c. ' : ''}${saint.deathYear} CE)`
      : saint.deathYear
      ? `(d. ${saint.deathYearApprox ? 'c. ' : ''}${saint.deathYear} CE)`
      : '';

  const title = `${saint.name} ${lifespan} — Scholarly Dossier ${saint.archiveId ? `[${saint.archiveId}]` : ''} | Sufi Science Center`;
  const description =
    saint.shortSummary ||
    saint.biography ||
    `Verified scholarly archive dossier for ${saint.name} in the Sufi Science Center Masters of the Path civilizational archive.`;

  return {
    title,
    description,
    alternates: {
      canonical: `https://sufisciencecenter.info/foundations/masters-of-the-path/${saint.slug}`,
    },
    openGraph: {
      title,
      description,
      type: 'profile',
      url: `https://sufisciencecenter.info/foundations/masters-of-the-path/${saint.slug}`,
    },
  };
}

export default async function MasterCompleteArchiveEntryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const saint = await getMasterEntry(slug);

  if (!saint) {
    notFound();
  }

  const classificationLabel =
    saint.transmissionRoleLabel || getClassificationLabel(saint.historicalClassification);

  const bPrefix = saint.birthYearApprox ? 'c. ' : '';
  const dPrefix = saint.deathYearApprox ? 'c. ' : '';
  const lifespan =
    saint.birthYear && saint.deathYear
      ? `${bPrefix}${saint.birthYear}–${dPrefix}${saint.deathYear} CE`
      : saint.birthYear
      ? `Born ${bPrefix}${saint.birthYear} CE`
      : saint.deathYear
      ? `Died ${dPrefix}${saint.deathYear} CE`
      : 'Chronology unrecorded';

  const dossier = saint.dossier;
  const teachers = (Array.isArray(dossier?.spiritualTeachers) ? dossier.spiritualTeachers : []) as unknown as PersonLinkEntry[];
  const disciples = (Array.isArray(dossier?.documentedDisciples) ? dossier.documentedDisciples : []) as unknown as PersonLinkEntry[];
  const chains = (Array.isArray(dossier?.transmissionChains) ? dossier.transmissionChains : []) as unknown as TransmissionChainEntry[];
  const works = (Array.isArray(dossier?.authoredWorks) ? dossier.authoredWorks : []) as unknown as AuthoredWorkEntry[];
  const primarySources = (Array.isArray(dossier?.primarySources) ? dossier.primarySources : []) as unknown as PrimarySourceEntry[];
  const secondarySources = (Array.isArray(dossier?.secondarySources) ? dossier.secondarySources : []) as unknown as SecondarySourceEntry[];
  const evidence = ((dossier?.evidenceBreakdown && typeof dossier.evidenceBreakdown === 'object')
    ? dossier.evidenceBreakdown
    : {}) as EvidenceBreakdown;
  const connectedModules = (Array.isArray(saint.connectedModules) ? saint.connectedModules : []) as unknown as ConnectedModuleRef[];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': `https://sufisciencecenter.info/foundations/masters-of-the-path/${saint.slug}#person`,
    identifier: saint.archiveId || saint.slug,
    name: saint.name,
    alternateName: [
      ...(saint.originalScriptName ? [saint.originalScriptName] : []),
      ...(saint.alternateNames || []),
    ],
    honorificSuffix: saint.honorificTitle || undefined,
    birthDate: saint.birthYear ? String(saint.birthYear) : undefined,
    deathDate: saint.deathYear ? String(saint.deathYear) : undefined,
    birthPlace: saint.birthPlace || undefined,
    description: saint.shortSummary || saint.biography || undefined,
    url: `https://sufisciencecenter.info/foundations/masters-of-the-path/${saint.slug}`,
  };

  return (
    <div className="min-h-screen bg-[#0B0F2A]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <ObservatoryHero
        subtitle={`Scholarly Archive Dossier${saint.archiveId ? ` · ${saint.archiveId}` : ''}`}
        title={saint.name}
        subDescription={
          [saint.originalScriptName, saint.honorificTitle, lifespan]
            .filter(Boolean)
            .join(' · ')
        }
        description={saint.biography || saint.shortSummary || ''}
        backgroundImage="/images/hero/ssc-masters-of-the-path-hero.jpg"
        overlayOpacity={0.76}
      />

      <section className="py-12 px-4 sm:px-6 lg:px-8 observatory-gradient">
        <div className="max-w-5xl mx-auto space-y-8">
          {/* Breadcrumb & Back Navigation */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs text-[#AAB0D6]/50">
              <Link href="/foundations" className="hover:text-[#AAB0D6] transition-colors">
                Foundational Studies
              </Link>
              <ChevronRight className="h-3 w-3" />
              <Link href="/foundations/masters-of-the-path" className="hover:text-[#AAB0D6] transition-colors">
                Masters of the Path
              </Link>
              <ChevronRight className="h-3 w-3" />
              <span className="text-[#AAB0D6]/80">{saint.name}</span>
            </div>

            <Link
              href="/foundations/masters-of-the-path"
              className="inline-flex items-center gap-1.5 text-xs text-[#C8A75E] hover:text-[#F5F3EE] border border-[#C8A75E]/30 rounded-lg px-3 py-1.5 transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Return to Masters Archive
            </Link>
          </div>

          {/* 1. Identity & Classification Matrix */}
          <Card className="p-6 glass-panel border-[rgba(255,255,255,0.08)]">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-white/8">
              <div className="flex flex-wrap items-center gap-2">
                {saint.archiveId && (
                  <Badge className="bg-[#C8A75E]/15 text-[#C8A75E] border border-[#C8A75E]/35 text-xs">
                    {saint.archiveId}
                  </Badge>
                )}
                <Badge className="bg-[#0F1430] text-[#F5F3EE] border border-white/15 text-xs">
                  {classificationLabel}
                </Badge>
                <Badge className="bg-emerald-950/60 text-emerald-300 border border-emerald-500/30 text-xs">
                  <ShieldCheck className="h-3 w-3 mr-1" />
                  {saint.verificationStatus === 'verified_with_disputed_elements'
                    ? 'Verified (Disputed Elements Noted)'
                    : 'Source-Verified Record'}
                </Badge>
              </div>

              {saint.historicalClassification === 'prophetic_foundation' ? (
                <div className="flex flex-wrap gap-1.5">
                  <Badge className="bg-[#C8A75E]/15 text-[#C8A75E] border border-[#C8A75E]/30 text-xs">
                    Prophetic Foundation
                  </Badge>
                </div>
              ) : saint.historicalClassification === 'companion_early_transmitter' ? (
                <div className="flex flex-wrap gap-1.5">
                  <Badge className="bg-[#C8A75E]/15 text-[#C8A75E] border border-[#C8A75E]/30 text-xs">
                    Companion &amp; Early Transmitter
                  </Badge>
                  {saint.saintLineages
                    .filter((sl) => sl.lineage.slug !== 'formative-sufi-era')
                    .map((sl) => (
                      <Link
                        key={sl.id}
                        href={`/foundations/masters-of-the-path?lineage=${sl.lineage.slug}`}
                      >
                        <Badge className="bg-[#C8A75E]/15 text-[#C8A75E] border border-[#C8A75E]/30 hover:bg-[#C8A75E]/25 text-xs transition-colors">
                          {sl.lineage.name}
                          {sl.isDisputed ? ' (Trad./Disputed)' : ''}
                        </Badge>
                      </Link>
                    ))}
                </div>
              ) : (
                saint.saintLineages.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {saint.saintLineages.map((sl) => (
                      <Link
                        key={sl.id}
                        href={`/foundations/masters-of-the-path?lineage=${sl.lineage.slug}`}
                      >
                        <Badge className="bg-[#C8A75E]/15 text-[#C8A75E] border border-[#C8A75E]/30 hover:bg-[#C8A75E]/25 text-xs transition-colors">
                          {sl.lineage.name}
                          {sl.isDisputed ? ' (Trad./Disputed)' : ''}
                        </Badge>
                      </Link>
                    ))}
                  </div>
                )
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
              {saint.originalScriptName && (
                <div className="bg-[#0F1430]/70 border border-white/6 rounded-lg p-3.5">
                  <p className="text-[10px] font-semibold text-[#C8A75E] uppercase tracking-widest mb-1">
                    Original-Script Name
                  </p>
                  <p className="text-sm text-[#F5F3EE] font-serif" dir="auto">
                    {saint.originalScriptName}
                  </p>
                </div>
              )}

              {saint.alternateNames && saint.alternateNames.length > 0 && (
                <div className="bg-[#0F1430]/70 border border-white/6 rounded-lg p-3.5">
                  <p className="text-[10px] font-semibold text-[#C8A75E] uppercase tracking-widest mb-1">
                    Alternative Names &amp; Epithets
                  </p>
                  <p className="text-[#D8D4CC] leading-relaxed">
                    {saint.alternateNames.join(' · ')}
                  </p>
                </div>
              )}

              <div className="bg-[#0F1430]/70 border border-white/6 rounded-lg p-3.5">
                <p className="text-[10px] font-semibold text-[#C8A75E] uppercase tracking-widest mb-1">
                  Chronology &amp; Period
                </p>
                <p className="text-[#F5F3EE] flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-[#C8A75E]" />
                  {lifespan}
                </p>
                {saint.historicalPeriod && (
                  <Link
                    href={`/foundations/masters-of-the-path?era=${saint.historicalPeriod.slug}`}
                    className="text-[#AAB0D6] hover:text-[#C8A75E] mt-1 inline-block transition-colors"
                  >
                    {saint.historicalPeriod.name}
                  </Link>
                )}
                {saint.chronologyNote && (
                  <p className="text-[11px] text-[#AAB0D6]/75 mt-1">{saint.chronologyNote}</p>
                )}
              </div>

              <div className="bg-[#0F1430]/70 border border-white/6 rounded-lg p-3.5">
                <p className="text-[10px] font-semibold text-[#C8A75E] uppercase tracking-widest mb-1">
                  Civilizational Geography
                </p>
                <p className="text-[#F5F3EE] flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[#C8A75E]" />
                  {saint.region || saint.regionRef?.name || 'Recorded in dossier'}
                </p>
                {saint.regionRef && (
                  <Link
                    href={`/foundations/masters-of-the-path?region=${saint.regionRef.slug}`}
                    className="text-[#AAB0D6] hover:text-[#C8A75E] mt-1 inline-block transition-colors"
                  >
                    Filter archive by {saint.regionRef.name}
                  </Link>
                )}
              </div>

              {(saint.birthPlace || saint.burialLocation) && (
                <div className="bg-[#0F1430]/70 border border-white/6 rounded-lg p-3.5">
                  <p className="text-[10px] font-semibold text-[#C8A75E] uppercase tracking-widest mb-1">
                    Birthplace &amp; Resting Site
                  </p>
                  {saint.birthPlace && (
                    <p className="text-[#D8D4CC]">
                      <span className="text-[#AAB0D6]/70">Born:</span> {saint.birthPlace}
                    </p>
                  )}
                  {saint.burialLocation && (
                    <p className="text-[#D8D4CC] mt-0.5">
                      <span className="text-[#AAB0D6]/70">Burial / Shrine:</span> {saint.burialLocation}
                    </p>
                  )}
                </div>
              )}

              {((saint.teachingCenters && saint.teachingCenters.length > 0) ||
                (saint.residenceCenters && saint.residenceCenters.length > 0)) && (
                <div className="bg-[#0F1430]/70 border border-white/6 rounded-lg p-3.5">
                  <p className="text-[10px] font-semibold text-[#C8A75E] uppercase tracking-widest mb-1">
                    Residence &amp; Teaching Centers
                  </p>
                  <p className="text-[#D8D4CC] leading-relaxed">
                    {Array.from(
                      new Set([...(saint.teachingCenters || []), ...(saint.residenceCenters || [])])
                    ).join(' · ')}
                  </p>
                </div>
              )}
            </div>
          </Card>

          {/* 2. Extended Intellectual & Spiritual Biography */}
          <Card className="p-6 glass-panel border-[rgba(255,255,255,0.08)]">
            <div className="flex items-center gap-2 mb-4">
              <BookOpen className="h-4 w-4 text-[#C8A75E]" />
              <h2 className="text-xs font-bold text-[#C8A75E] uppercase tracking-widest">
                Intellectual &amp; Historical Biography
              </h2>
            </div>
            <div className="space-y-4 text-sm text-[#D8D4CC] leading-relaxed">
              {(dossier?.extendedBiography || saint.biography || saint.shortSummary || '')
                .split(/\n\n+/)
                .filter(Boolean)
                .map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
            </div>
          </Card>

          {/* 3. Interactive Silsila Tree, Teachers, Disciples & Transmission */}
          {(teachers.length > 0 || disciples.length > 0 || chains.length > 0 || saint.historicalClassification === 'prophetic_foundation') && (
            <Card className="p-6 glass-panel border-[rgba(255,255,255,0.08)] space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <GitBranch className="h-4 w-4 text-[#C8A75E]" />
                  <h2 className="text-xs font-bold text-[#C8A75E] uppercase tracking-widest">
                    Interactive Silsila Tree &amp; Transmission Architecture
                  </h2>
                </div>
                <span className="text-[11px] text-[#AAB0D6]/70">
                  Select any linked node to traverse the spiritual genealogy
                </span>
              </div>

              {/* Interactive Multi-Tier Silsila Graph */}
              <div className="bg-[#0B0F2A]/80 border border-[rgba(200,167,94,0.18)] rounded-xl p-4 sm:p-5 space-y-3">
                {/* Tier 1: Prophetic Foundation Anchor */}
                {saint.slug !== 'prophet-muhammad' && (
                  <>
                    <div className="flex justify-center">
                      <Link
                        href="/foundations/masters-of-the-path/prophet-muhammad"
                        className="inline-flex flex-col items-center px-4 py-2 rounded-lg border border-[#C8A75E]/45 bg-[#C8A75E]/10 hover:bg-[#C8A75E]/20 transition-colors text-center"
                      >
                        <span className="text-[10px] uppercase tracking-widest text-[#C8A75E] font-semibold">
                          Prophetic Foundation
                        </span>
                        <span className="text-xs sm:text-sm font-serif font-semibold text-[#F5F3EE]">
                          Prophet Muhammad ﷺ
                        </span>
                      </Link>
                    </div>
                    <div className="flex justify-center" aria-hidden="true">
                      <div className="w-px h-4 bg-[#C8A75E]/40" />
                    </div>
                  </>
                )}

                {/* Tier 2: Primary Spiritual Transmission (when downstream of Ali / Abu Bakr) */}
                {saint.slug !== 'prophet-muhammad' &&
                  saint.slug !== 'ali-ibn-abi-talib' &&
                  saint.slug !== 'abu-bakr-al-siddiq' && (
                    <>
                      <div className="flex flex-wrap justify-center gap-3">
                        {saint.saintLineages.some((sl) =>
                          ['naqshbandiyya', 'khwajagan', 'mujaddidiyya', 'khalidiyya', 'naqshbandiyya-ishaniyya', 'naqshbandi-menhuan-china'].includes(
                            sl.lineage.slug
                          )
                        ) ? (
                          <Link
                            href="/foundations/masters-of-the-path/abu-bakr-al-siddiq"
                            className="inline-flex flex-col items-center px-3.5 py-1.5 rounded-lg border border-[#C8A75E]/30 bg-[#0F1430] hover:border-[#C8A75E] transition-colors text-center"
                          >
                            <span className="text-[9px] uppercase tracking-wider text-[#C8A75E]/85">
                              Siddiqi Transmission
                            </span>
                            <span className="text-xs font-medium text-[#F5F3EE]">
                              Abu Bakr al-Siddiq (RA)
                            </span>
                          </Link>
                        ) : null}
                        <Link
                          href="/foundations/masters-of-the-path/ali-ibn-abi-talib"
                          className="inline-flex flex-col items-center px-3.5 py-1.5 rounded-lg border border-[#C8A75E]/30 bg-[#0F1430] hover:border-[#C8A75E] transition-colors text-center"
                        >
                          <span className="text-[9px] uppercase tracking-wider text-[#C8A75E]/85">
                            Alid Transmission
                          </span>
                          <span className="text-xs font-medium text-[#F5F3EE]">
                            Imam Ali ibn Abi Talib (RA)
                          </span>
                        </Link>
                      </div>
                      <div className="flex justify-center" aria-hidden="true">
                        <div className="w-px h-4 bg-[#C8A75E]/30" />
                      </div>
                    </>
                  )}

                {/* Tier 3: Documented Spiritual Teachers */}
                {teachers.length > 0 && (
                  <>
                    <div className="space-y-1.5">
                      <p className="text-[10px] text-center uppercase tracking-widest text-[#AAB0D6]/70">
                        Direct Spiritual Teachers &amp; Initiatic Predecessors
                      </p>
                      <div className="flex flex-wrap justify-center gap-2">
                        {teachers.map((t, idx) => (
                          <Link
                            key={idx}
                            href={
                              t.slug
                                ? `/foundations/masters-of-the-path/${t.slug}`
                                : `/foundations/masters-of-the-path?q=${encodeURIComponent(t.name)}`
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/12 bg-[#0F1430]/90 hover:border-[#C8A75E]/60 text-xs text-[#F5F3EE] hover:text-[#C8A75E] transition-colors"
                          >
                            <span>{t.name}</span>
                          </Link>
                        ))}
                      </div>
                    </div>
                    <div className="flex justify-center" aria-hidden="true">
                      <div className="w-px h-4 bg-[#C8A75E]/45" />
                    </div>
                  </>
                )}

                {/* Tier 4: Focal Figure Node */}
                <div className="flex justify-center">
                  <div className="inline-flex flex-col items-center px-5 py-2.5 rounded-lg border-2 border-[#C8A75E] bg-[#C8A75E]/15 text-center shadow-sm">
                    <span className="text-[10px] uppercase tracking-widest text-[#C8A75E] font-semibold">
                      {saint.transmissionRoleLabel || classificationLabel}
                    </span>
                    <span className="text-sm sm:text-base font-serif font-bold text-[#F5F3EE]">
                      {saint.name}
                    </span>
                  </div>
                </div>

                {/* Tier 5: Documented Disciples */}
                {disciples.length > 0 && (
                  <>
                    <div className="flex justify-center" aria-hidden="true">
                      <div className="w-px h-4 bg-[#C8A75E]/45" />
                    </div>
                    <div className="space-y-1.5">
                      <p className="text-[10px] text-center uppercase tracking-widest text-[#AAB0D6]/70">
                        Documented Disciples &amp; Downstream Transmitters
                      </p>
                      <div className="flex flex-wrap justify-center gap-2">
                        {disciples.map((d, idx) => (
                          <Link
                            key={idx}
                            href={
                              d.slug
                                ? `/foundations/masters-of-the-path/${d.slug}`
                                : `/foundations/masters-of-the-path?q=${encodeURIComponent(d.name)}`
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/12 bg-[#0F1430]/90 hover:border-[#C8A75E]/60 text-xs text-[#F5F3EE] hover:text-[#C8A75E] transition-colors"
                          >
                            <span>{d.name}</span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {teachers.length > 0 && (
                  <div>
                    <h3 className="text-xs font-semibold text-[#F5F3EE] mb-3 flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5 text-[#C8A75E]" />
                      Spiritual Teachers &amp; Formative Authorities
                    </h3>
                    <ul className="space-y-2.5">
                      {teachers.map((t, idx) => (
                        <li key={idx} className="bg-[#0F1430]/60 border border-white/6 rounded-lg p-3 text-xs">
                          <div className="flex items-center justify-between gap-2">
                            {t.slug ? (
                              <Link
                                href={`/foundations/masters-of-the-path/${t.slug}`}
                                className="font-semibold text-[#C8A75E] hover:underline"
                              >
                                {t.name}
                              </Link>
                            ) : (
                              <span className="font-semibold text-[#F5F3EE]">{t.name}</span>
                            )}
                            {t.evidenceType && (
                              <span className="text-[10px] text-[#AAB0D6]/70 border border-white/10 rounded-[2px] px-1.5 py-0.5">
                                {t.evidenceType}
                              </span>
                            )}
                          </div>
                          {t.relationship && (
                            <p className="text-[#AAB0D6] mt-1 leading-relaxed">{t.relationship}</p>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {disciples.length > 0 && (
                  <div>
                    <h3 className="text-xs font-semibold text-[#F5F3EE] mb-3 flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5 text-[#C8A75E]" />
                      Documented Disciples &amp; Successors
                    </h3>
                    <ul className="space-y-2.5">
                      {disciples.map((d, idx) => (
                        <li key={idx} className="bg-[#0F1430]/60 border border-white/6 rounded-lg p-3 text-xs">
                          <div className="flex items-center justify-between gap-2">
                            {d.slug ? (
                              <Link
                                href={`/foundations/masters-of-the-path/${d.slug}`}
                                className="font-semibold text-[#C8A75E] hover:underline"
                              >
                                {d.name}
                              </Link>
                            ) : (
                              <span className="font-semibold text-[#F5F3EE]">{d.name}</span>
                            )}
                            {d.evidenceType && (
                              <span className="text-[10px] text-[#AAB0D6]/70 border border-white/10 rounded-[2px] px-1.5 py-0.5">
                                {d.evidenceType}
                              </span>
                            )}
                          </div>
                          {d.relationship && (
                            <p className="text-[#AAB0D6] mt-1 leading-relaxed">{d.relationship}</p>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {chains.length > 0 && (
                <div className="pt-2 border-t border-white/6">
                  <h3 className="text-xs font-semibold text-[#F5F3EE] mb-3">
                    Documented Transmission Chains (Silsila)
                  </h3>
                  <div className="space-y-2.5">
                    {chains.map((c, idx) => (
                      <div key={idx} className="bg-[#0F1430]/60 border border-white/6 rounded-lg p-3.5 text-xs">
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                          <span className="font-semibold text-[#C8A75E]">{c.lineage}</span>
                          {c.evidenceStatus && (
                            <span className="text-[10px] text-[#AAB0D6]/75 border border-white/10 rounded-[2px] px-2 py-0.5">
                              {c.evidenceStatus}
                            </span>
                          )}
                        </div>
                        <p className="text-[#D8D4CC] leading-relaxed">{c.chainSummary}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </Card>
          )}

          {/* 4. Doctrinal, Philosophical & Contemplative Contributions */}
          {((dossier?.majorTeachings && dossier.majorTeachings.length > 0) ||
            (dossier?.philosophicalContributions && dossier.philosophicalContributions.length > 0) ||
            (dossier?.spiritualPractices && dossier.spiritualPractices.length > 0) ||
            saint.doctrinalConcepts.length > 0) && (
            <Card className="p-6 glass-panel border-[rgba(255,255,255,0.08)] space-y-6">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#C8A75E]" />
                <h2 className="text-xs font-bold text-[#C8A75E] uppercase tracking-widest">
                  Doctrinal, Philosophical &amp; Contemplative Architecture
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div>
                  <h3 className="text-xs font-semibold text-[#F5F3EE] mb-2.5">Major Teachings</h3>
                  <ul className="space-y-2 text-xs text-[#D8D4CC]">
                    {(dossier?.majorTeachings?.length ? dossier.majorTeachings : saint.doctrinalConcepts).map(
                      (item, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-[#C8A75E] mt-1 text-[8px]">&#9632;</span>
                          <span className="leading-relaxed">{item}</span>
                        </li>
                      )
                    )}
                  </ul>
                </div>

                {dossier?.philosophicalContributions && dossier.philosophicalContributions.length > 0 && (
                  <div>
                    <h3 className="text-xs font-semibold text-[#F5F3EE] mb-2.5">
                      Metaphysical &amp; Psychological Thought
                    </h3>
                    <ul className="space-y-2 text-xs text-[#D8D4CC]">
                      {dossier.philosophicalContributions.map((item, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-[#C8A75E] mt-1 text-[8px]">&#9632;</span>
                          <span className="leading-relaxed">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {dossier?.spiritualPractices && dossier.spiritualPractices.length > 0 && (
                  <div>
                    <h3 className="text-xs font-semibold text-[#F5F3EE] mb-2.5">
                      Contemplative Methodologies
                    </h3>
                    <ul className="space-y-2 text-xs text-[#D8D4CC]">
                      {dossier.spiritualPractices.map((item, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-[#C8A75E] mt-1 text-[8px]">&#9632;</span>
                          <span className="leading-relaxed">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {saint.saintThemes.length > 0 && (
                <div className="pt-4 border-t border-white/6">
                  <p className="text-[10px] font-semibold text-[#C8A75E] uppercase tracking-widest mb-2.5">
                    Indexed Intellectual &amp; Doctrinal Themes
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {saint.saintThemes.map((st) => (
                      <Link
                        key={st.id}
                        href={`/foundations/masters-of-the-path?theme=${st.theme.slug}`}
                        className="px-2.5 py-1 rounded-[2px] border border-white/10 bg-white/[0.03] text-xs text-[#AAB0D6] hover:text-[#C8A75E] hover:border-[#C8A75E]/35 transition-colors"
                      >
                        {st.theme.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </Card>
          )}

          {/* 5. Authored Works & Textual Heritage */}
          {(works.length > 0 || dossier?.manuscriptsTextualHeritage) && (
            <Card className="p-6 glass-panel border-[rgba(255,255,255,0.08)] space-y-4">
              <div className="flex items-center gap-2">
                <ScrollText className="h-4 w-4 text-[#C8A75E]" />
                <h2 className="text-xs font-bold text-[#C8A75E] uppercase tracking-widest">
                  Authored Works, Manuscripts &amp; Textual Heritage
                </h2>
              </div>

              {works.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {works.map((w, idx) => (
                    <div key={idx} className="bg-[#0F1430]/60 border border-white/6 rounded-lg p-3.5 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                        <span className="font-semibold text-[#F5F3EE] italic">{w.title}</span>
                        {w.attributionStatus && (
                          <span className="text-[10px] text-[#C8A75E] border border-[#C8A75E]/30 rounded-[2px] px-1.5 py-0.5">
                            {w.attributionStatus}
                          </span>
                        )}
                      </div>
                      {w.originalTitle && (
                        <p className="text-[#AAB0D6]/80 font-serif mb-1" dir="auto">
                          {w.originalTitle}
                        </p>
                      )}
                      {w.genre && (
                        <p className="text-[11px] text-[#AAB0D6]/70 mb-1">Genre: {w.genre}</p>
                      )}
                      {w.note && <p className="text-[#D8D4CC] leading-relaxed">{w.note}</p>}
                    </div>
                  ))}
                </div>
              )}

              {dossier?.manuscriptsTextualHeritage && (
                <p className="text-xs text-[#AAB0D6] leading-relaxed pt-2 border-t border-white/6">
                  {dossier.manuscriptsTextualHeritage}
                </p>
              )}
            </Card>
          )}

          {/* 6. Civilizational Influence, Controversies & Contemporary Relevance */}
          {(dossier?.civilizationalInfluence ||
            dossier?.historicalControversies ||
            dossier?.contemporaryRelevance) && (
            <Card className="p-6 glass-panel border-[rgba(255,255,255,0.08)] space-y-5">
              <div className="flex items-center gap-2">
                <Globe className="h-4 w-4 text-[#C8A75E]" />
                <h2 className="text-xs font-bold text-[#C8A75E] uppercase tracking-widest">
                  Civilizational Impact, Historiographical Debates &amp; Research Relevance
                </h2>
              </div>

              {dossier?.civilizationalInfluence && (
                <div>
                  <h3 className="text-xs font-semibold text-[#F5F3EE] mb-1.5">Civilizational Influence</h3>
                  <p className="text-sm text-[#D8D4CC] leading-relaxed">{dossier.civilizationalInfluence}</p>
                </div>
              )}

              {dossier?.historicalControversies && (
                <div className="pt-3 border-t border-white/6">
                  <h3 className="text-xs font-semibold text-[#F5F3EE] mb-1.5">
                    Historiographical Questions &amp; Competing Interpretations
                  </h3>
                  <p className="text-sm text-[#D8D4CC] leading-relaxed">{dossier.historicalControversies}</p>
                </div>
              )}

              {dossier?.contemporaryRelevance && (
                <div className="pt-3 border-t border-white/6">
                  <h3 className="text-xs font-semibold text-[#F5F3EE] mb-1.5">
                    Contemporary Consciousness &amp; Civilizational Research Relevance
                  </h3>
                  <p className="text-sm text-[#D8D4CC] leading-relaxed">{dossier.contemporaryRelevance}</p>
                </div>
              )}
            </Card>
          )}

          {/* 7. Epistemic & Source Verification Register (SSC-MPA-05) */}
          <Card className="p-6 glass-panel border-[rgba(255,255,255,0.08)] space-y-6">
            <div className="flex items-center gap-2">
              <Scale className="h-4 w-4 text-[#C8A75E]" />
              <h2 className="text-xs font-bold text-[#C8A75E] uppercase tracking-widest">
                Epistemic Classification &amp; Scholarly Bibliography
              </h2>
            </div>

            {(evidence.historicalEvidence ||
              evidence.traditionalNarrative ||
              evidence.disputedInterpretations ||
              evidence.philosophicalCommentary) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {evidence.historicalEvidence && (
                  <div className="bg-[#0F1430]/70 border border-emerald-500/20 rounded-lg p-3.5">
                    <p className="text-[10px] font-bold text-emerald-300 uppercase tracking-widest mb-1">
                      Documented Historical Evidence
                    </p>
                    <p className="text-[#D8D4CC] leading-relaxed">{evidence.historicalEvidence}</p>
                  </div>
                )}
                {evidence.traditionalNarrative && (
                  <div className="bg-[#0F1430]/70 border border-[#C8A75E]/25 rounded-lg p-3.5">
                    <p className="text-[10px] font-bold text-[#C8A75E] uppercase tracking-widest mb-1">
                      Traditional Spiritual Narrative
                    </p>
                    <p className="text-[#D8D4CC] leading-relaxed">{evidence.traditionalNarrative}</p>
                  </div>
                )}
                {evidence.disputedInterpretations && (
                  <div className="bg-[#0F1430]/70 border border-amber-500/20 rounded-lg p-3.5">
                    <p className="text-[10px] font-bold text-amber-300 uppercase tracking-widest mb-1">
                      Disputed Historical Interpretations
                    </p>
                    <p className="text-[#D8D4CC] leading-relaxed">{evidence.disputedInterpretations}</p>
                  </div>
                )}
                {evidence.philosophicalCommentary && (
                  <div className="bg-[#0F1430]/70 border border-sky-400/20 rounded-lg p-3.5">
                    <p className="text-[10px] font-bold text-sky-300 uppercase tracking-widest mb-1">
                      Institutional &amp; Philosophical Commentary
                    </p>
                    <p className="text-[#D8D4CC] leading-relaxed">{evidence.philosophicalCommentary}</p>
                  </div>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              <div>
                <h3 className="text-xs font-semibold text-[#F5F3EE] mb-2.5">
                  Primary Historical &amp; Classical Sources
                </h3>
                <ul className="space-y-2 text-xs text-[#D8D4CC]">
                  {primarySources.length > 0
                    ? primarySources.map((ps, i) => (
                        <li key={i} className="leading-relaxed">
                          <span className="text-[#C8A75E] mr-1.5">&#9632;</span>
                          <span className="font-medium text-[#F5F3EE]">{ps.citation}</span>
                          {ps.sourceType ? ` (${ps.sourceType})` : ''}
                          {ps.note ? ` — ${ps.note}` : ''}
                        </li>
                      ))
                    : saint.primarySourcesBrief.map((src, i) => (
                        <li key={i} className="leading-relaxed">
                          <span className="text-[#C8A75E] mr-1.5">&#9632;</span>
                          {src}
                        </li>
                      ))}
                </ul>
              </div>

              {secondarySources.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold text-[#F5F3EE] mb-2.5">
                    Secondary Peer-Reviewed &amp; Reference Scholarship
                  </h3>
                  <ul className="space-y-2 text-xs text-[#D8D4CC]">
                    {secondarySources.map((ss, i) => (
                      <li key={i} className="leading-relaxed">
                        <span className="text-[#C8A75E] mr-1.5">&#9632;</span>
                        <span className="font-medium text-[#F5F3EE]">{ss.author}</span>,{' '}
                        <span className="italic">{ss.title}</span>
                        {ss.publication ? ` (${ss.publication}${ss.year ? `, ${ss.year}` : ''})` : ss.year ? ` (${ss.year})` : ''}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </Card>

          {/* 8. Cross-Module SSC Knowledge Connectivity (SSC-MPA-10) */}
          {connectedModules.length > 0 && (
            <Card className="p-6 glass-panel border-[rgba(255,255,255,0.08)]">
              <div className="flex items-center gap-2 mb-4">
                <Network className="h-4 w-4 text-[#C8A75E]" />
                <h2 className="text-xs font-bold text-[#C8A75E] uppercase tracking-widest">
                  Connected Sufi Science Center Modules
                </h2>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {connectedModules.map((mod) => (
                  <Link
                    key={mod.href}
                    href={mod.href}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[2px] border border-[#C8A75E]/25 bg-[#C8A75E]/08 text-[#C8A75E] text-xs font-medium hover:bg-[#C8A75E]/15 hover:border-[#C8A75E]/50 transition-colors"
                  >
                    <Network className="h-3 w-3" />
                    {mod.label}
                  </Link>
                ))}
              </div>
            </Card>
          )}
        </div>
      </section>
    </div>
  );
}
