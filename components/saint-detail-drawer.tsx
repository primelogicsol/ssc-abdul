'use client';

import Link from 'next/link';
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { SaintWithRelations } from '@/lib/database.types';
import { getClassificationLabel, resolvePrimaryBadges } from '@/lib/mpa-taxonomy';
import { Calendar, Globe, BookOpen, Network, ArrowRight, ScrollText } from 'lucide-react';

interface SaintDetailDrawerProps {
  saint: SaintWithRelations | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function formatLifespan(saint: SaintWithRelations): string | null {
  const bPrefix = saint.birth_year_approx ? 'c. ' : '';
  const dPrefix = saint.death_year_approx ? 'c. ' : '';
  if (saint.birth_year && saint.death_year) {
    return `${bPrefix}${saint.birth_year}–${dPrefix}${saint.death_year} CE`;
  }
  if (saint.birth_year) {
    return `Born ${bPrefix}${saint.birth_year} CE`;
  }
  if (saint.death_year) {
    return `Died ${dPrefix}${saint.death_year} CE`;
  }
  return null;
}

export function SaintDetailDrawer({ saint, open, onOpenChange }: SaintDetailDrawerProps) {
  if (!saint) return null;

  const lifespan = formatLifespan(saint);
  const honorific = saint.honorific_title || null;
  const roleLabel =
    saint.transmission_role_label ||
    getClassificationLabel(saint.historical_classification);

  const doctrinalConcepts = saint.doctrinal_concepts ?? [];
  const transmissionNotes = saint.transmission_notes ?? [];
  const structuralSections: { category: string; concepts: string[] }[] = [];
  if (doctrinalConcepts.length > 0) {
    structuralSections.push({
      category: 'Doctrinal Foundations',
      concepts: doctrinalConcepts,
    });
  }
  if (transmissionNotes.length > 0) {
    structuralSections.push({
      category: 'Transmission Position',
      concepts: transmissionNotes,
    });
  }

  const civilizationalImpact = saint.civilizational_impacts ?? [];
  const primarySources = saint.primary_sources_brief ?? [];
  const crossReferences =
    saint.connected_modules && saint.connected_modules.length > 0
      ? saint.connected_modules
      : [
          { label: 'Lineages & Orders', href: '/foundations/lineages' },
          { label: 'Civilizational Regions', href: '/foundations/regions' },
        ];

  const definitionText = saint.biography || saint.short_summary || null;

  const metadataGrid = [
    saint.region ? { label: 'Region', value: saint.region } : null,
    saint.era ? { label: 'Era', value: saint.era } : null,
    { label: 'Transmission Role', value: roleLabel },
    saint.archive_id ? { label: 'Archive ID', value: saint.archive_id } : null,
  ].filter(Boolean) as { label: string; value: string }[];

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-xl 2k:max-w-2xl bg-[#080C24] border-l border-[rgba(200,167,94,0.15)]">
        <ScrollArea className="h-full pr-1">
          <div className="pb-12 pt-2 px-1 space-y-0">

            {/* 1. Header Block */}
            <div className="pb-6">
              <div className="flex items-start justify-between gap-4 mb-3">
                <div>
                  <SheetTitle asChild>
                    <h2 className="text-2xl font-bold text-[#F5F3EE] font-serif leading-tight">
                      {saint.name}
                    </h2>
                  </SheetTitle>
                  <SheetDescription className="sr-only">
                    Scholarly biographical summary and archive profile for {saint.name}.
                  </SheetDescription>
                  {saint.original_script_name && (
                    <p className="text-sm text-[#AAB0D6]/75 mt-1 font-serif leading-snug" dir="auto">
                      {saint.original_script_name}
                    </p>
                  )}
                  {honorific && (
                    <p className="text-sm text-[#C8A75E] mt-1 font-medium tracking-wide">
                      {honorific}
                    </p>
                  )}
                  {lifespan && (
                    <div className="flex items-center gap-1.5 mt-2">
                      <Calendar className="h-3.5 w-3.5 text-[#AAB0D6]" />
                      <span className="text-sm text-[#AAB0D6]">{lifespan}</span>
                    </div>
                  )}
                </div>
                  {(() => {
                    const topBadge = resolvePrimaryBadges(saint)[0] || null;
                    if (!topBadge) return null;
                    return (
                      <Badge className="bg-[#C8A75E]/15 text-[#C8A75E] border border-[#C8A75E]/30 text-xs shrink-0 mt-1">
                        {topBadge}
                      </Badge>
                    );
                  })()}
              </div>

              {metadataGrid.length > 0 && (
                <div className="grid grid-cols-1 xs:grid-cols-2 gap-2 mt-4">
                  {metadataGrid.map((item) => (
                    <div
                      key={item.label}
                      className="bg-[#0F1430]/70 border border-[rgba(255,255,255,0.06)] rounded-lg px-3 py-2.5"
                    >
                      <p className="text-[10px] font-semibold text-[#C8A75E] uppercase tracking-widest mb-0.5">
                        {item.label}
                      </p>
                      <p className="text-xs text-[#F5F3EE] leading-snug">{item.value}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <Separator className="bg-[rgba(200,167,94,0.12)]" />

            {/* 2. Executive Definition */}
            {definitionText && (
              <div className="py-6">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-0.5 h-4 bg-[#C8A75E] rounded-full" />
                  <h3 className="text-xs font-bold text-[#C8A75E] uppercase tracking-widest">
                    Definition
                  </h3>
                </div>
                <p className="text-sm text-[#D8D4CC] leading-relaxed">
                  {definitionText}
                </p>
              </div>
            )}

            {definitionText && <Separator className="bg-[rgba(255,255,255,0.05)]" />}

            {/* 3. Structural Role in Sufi Tradition */}
            {structuralSections.length > 0 && (
              <div className="py-6">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-0.5 h-4 bg-[#C8A75E] rounded-full" />
                  <h3 className="text-xs font-bold text-[#C8A75E] uppercase tracking-widest">
                    Structural Role in Sufi Tradition
                  </h3>
                </div>
                <div className="space-y-4">
                  {structuralSections.map((section) => (
                    <div key={section.category}>
                      <p className="text-xs font-semibold text-[#AAB0D6] mb-2">
                        {section.category}
                      </p>
                      <ul className="space-y-1.5">
                        {section.concepts.map((concept) => (
                          <li key={concept} className="flex items-start gap-2">
                            <span className="text-[#C8A75E] mt-1.5 text-[8px]">&#9632;</span>
                            <span className="text-sm text-[#D8D4CC]">{concept}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {structuralSections.length > 0 && <Separator className="bg-[rgba(255,255,255,0.05)]" />}

            {/* 4. Civilizational Impact */}
            {civilizationalImpact.length > 0 && (
              <div className="py-6">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-0.5 h-4 bg-[#C8A75E] rounded-full" />
                  <h3 className="text-xs font-bold text-[#C8A75E] uppercase tracking-widest">
                    Civilizational Impact
                  </h3>
                </div>
                <ul className="space-y-2.5">
                  {civilizationalImpact.map((impact, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <Globe className="h-3.5 w-3.5 text-[#C8A75E] shrink-0 mt-0.5" />
                      <span className="text-sm text-[#D8D4CC] leading-relaxed">{impact}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {civilizationalImpact.length > 0 && <Separator className="bg-[rgba(255,255,255,0.05)]" />}

            {/* 5. System Cross-References */}
            <div className="py-6">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-0.5 h-4 bg-[#C8A75E] rounded-full" />
                <h3 className="text-xs font-bold text-[#C8A75E] uppercase tracking-widest">
                  Connected Modules
                </h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {crossReferences.map((ref) => (
                  <Link
                    key={ref.href}
                    href={ref.href}
                    prefetch={false}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[2px] border border-[#C8A75E]/25 bg-[#C8A75E]/08 text-[#C8A75E] text-xs font-medium hover:bg-[#C8A75E]/15 hover:border-[#C8A75E]/50 transition-colors"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Network className="h-3 w-3" />
                    {ref.label}
                  </Link>
                ))}
                {saint.themes && saint.themes.length > 0 && saint.themes.slice(0, 3).map((theme) => (
                  <Link
                    key={theme.id}
                    href={theme.slug ? `/foundations/masters-of-the-path?theme=${theme.slug}` : '/foundations/themes'}
                    prefetch={false}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[2px] border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.03)] text-[#AAB0D6] hover:text-[#C8A75E] hover:border-[#C8A75E]/30 transition-colors text-xs"
                    onClick={() => onOpenChange(false)}
                  >
                    {theme.name}
                  </Link>
                ))}
              </div>
            </div>

            <Separator className="bg-[rgba(255,255,255,0.05)]" />

            {/* 6. Primary Source Anchor */}
            {primarySources.length > 0 && (
              <div className="py-6">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-0.5 h-4 bg-[#C8A75E] rounded-full" />
                  <h3 className="text-xs font-bold text-[#C8A75E] uppercase tracking-widest">
                    Primary Sources
                  </h3>
                </div>
                <ul className="space-y-2">
                  {primarySources.map((source) => (
                    <li key={source} className="flex items-center gap-2">
                      <ScrollText className="h-3.5 w-3.5 text-[#AAB0D6] shrink-0" />
                      <span className="text-sm text-[#D8D4CC]">{source}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Archive Entry CTA */}
            <div className="pt-2 pb-4">
              <div className="border border-[#C8A75E]/20 rounded-xl p-4 bg-gradient-to-br from-[#C8A75E]/05 to-transparent">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-[#C8A75E] uppercase tracking-widest mb-1">
                      Archive Entry {saint.archive_id ? `· ${saint.archive_id}` : ''}
                    </p>
                    <p className="text-xs text-[#AAB0D6]">
                      Verified 24-field scholarly dossier &amp; bibliographic apparatus
                    </p>
                  </div>
                  <Link
                    href={`/foundations/masters-of-the-path/${saint.slug}`}
                    prefetch={false}
                    onClick={() => onOpenChange(false)}
                    className="inline-flex items-center gap-1.5 text-xs text-[#C8A75E] hover:text-[#F5F3EE] border border-[#C8A75E]/35 hover:border-[#C8A75E] bg-[#C8A75E]/10 hover:bg-[#C8A75E]/20 rounded-lg px-3 py-2 w-fit transition-colors"
                  >
                    <BookOpen className="h-3.5 w-3.5 shrink-0" />
                    <span>View Complete Archive Entry</span>
                    <ArrowRight className="h-3 w-3 shrink-0" />
                  </Link>
                </div>
              </div>
            </div>

          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
