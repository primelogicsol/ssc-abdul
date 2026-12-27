'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { SaintCard } from '@/components/saint-card';
import { SaintWithRelations } from '@/lib/database.types';
import {
  GENEALOGY_SECTIONS,
  resolveGenealogySectionOrder,
  compareBySpiritualGenealogy,
} from '@/lib/mpa-taxonomy';
import { Calendar, MapPin, BookOpen, ChevronDown, ChevronUp } from 'lucide-react';

interface RegionWithHierarchy {
  id: string;
  name: string;
  slug: string;
  level: number;
  parent_region_id?: string | null;
}

interface SpiritualGenealogyViewProps {
  saints: SaintWithRelations[];
  onSaintClick: (saint: SaintWithRelations) => void;
  allRegions?: RegionWithHierarchy[];
}

const INITIAL_SECTION_LIMIT = 9;

export function SpiritualGenealogyView({
  saints,
  onSaintClick,
  allRegions,
}: SpiritualGenealogyViewProps) {
  const [expandedSections, setExpandedSections] = useState<Record<number, boolean>>({});

  const groupedSections = useMemo(() => {
    const sorted = [...saints].sort((a, b) => compareBySpiritualGenealogy(a, b));
    const byOrder = new Map<number, SaintWithRelations[]>();
    for (const s of sorted) {
      const order = resolveGenealogySectionOrder(s);
      if (!byOrder.has(order)) byOrder.set(order, []);
      byOrder.get(order)!.push(s);
    }
    return GENEALOGY_SECTIONS.map((meta) => ({
      meta,
      items: byOrder.get(meta.order) || [],
    })).filter((g) => g.items.length > 0);
  }, [saints]);

  const secI = groupedSections.find((g) => g.meta.order === 1);
  const secII = groupedSections.find((g) => g.meta.order === 2);
  const downstreamSections = groupedSections.filter((g) => g.meta.order >= 3);

  return (
    <div className="space-y-10">
      {/* SECTION I: PROPHETIC FOUNDATION (Dedicated Apex Tier — Never an ordinary directory member) */}
      {secI && secI.items.length > 0 && (
        <div className="relative">
          <div className="text-center mb-4">
            <p className="text-[11px] font-semibold text-[#C8A75E] uppercase tracking-[0.22em]">
              Section I · {secI.meta.title}
            </p>
            <p className="text-xs text-[#AAB0D6]/80 mt-1">{secI.meta.subtitle}</p>
          </div>

          {secI.items.map((prophet) => (
            <Card
              key={prophet.id}
              onClick={() => onSaintClick(prophet)}
              className="max-w-3xl mx-auto p-6 sm:p-7 glass-panel border border-[#C8A75E]/40 hover:border-[#C8A75E] glow-gold cursor-pointer transition-all duration-300 relative overflow-hidden"
            >
              <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-[#C8A75E] to-transparent" />
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge className="bg-[#C8A75E]/20 text-[#C8A75E] border border-[#C8A75E]/40 text-xs">
                      Prophetic Foundation
                    </Badge>
                    {prophet.archive_id && (
                      <Badge className="bg-[rgba(255,255,255,0.04)] text-[#AAB0D6] border border-[rgba(255,255,255,0.1)] text-xs">
                        {prophet.archive_id}
                      </Badge>
                    )}
                  </div>
                  <h3 className="text-2xl font-serif font-bold text-[#F5F3EE] tracking-wide">
                    {prophet.name}
                  </h3>
                  {prophet.original_script_name && (
                    <p className="text-sm text-[#C8A75E]/90 font-serif" dir="auto">
                      {prophet.original_script_name}
                    </p>
                  )}
                  <div className="flex flex-wrap items-center gap-4 text-xs text-[#AAB0D6] pt-0.5">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-[#C8A75E]" />
                      c. 570–632 CE
                    </span>
                    {prophet.region && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-[#C8A75E]" />
                        {prophet.region}
                      </span>
                    )}
                  </div>
                </div>

                <Link
                  href={`/foundations/masters-of-the-path/${prophet.slug}`}
                  prefetch={false}
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1.5 text-xs text-[#C8A75E] hover:text-[#F5F3EE] border border-[#C8A75E]/35 hover:border-[#C8A75E] bg-[#C8A75E]/10 rounded-lg px-3 py-2 w-fit shrink-0 transition-colors"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Foundational Dossier</span>
                </Link>
              </div>

              <p className="text-sm text-[#D8D4CC] leading-relaxed mt-4">
                {prophet.biography || prophet.short_summary}
              </p>
            </Card>
          ))}

          {secII && secII.items.length > 0 && (
            <div className="flex flex-col items-center my-3" aria-hidden="true">
              <div className="w-px h-6 bg-gradient-to-b from-[#C8A75E]/60 to-[#C8A75E]/25" />
              <div className="w-48 sm:w-80 h-px bg-[#C8A75E]/30" />
            </div>
          )}
        </div>
      )}

      {/* SECTION II: PRIMARY SPIRITUAL TRANSMISSION (Imam Ali [RA] & Abu Bakr [RA] Co-Equal Structural Tier) */}
      {secII && secII.items.length > 0 && (
        <div>
          <div className="text-center mb-5">
            <p className="text-[11px] font-semibold text-[#C8A75E] uppercase tracking-[0.22em]">
              Section II · {secII.meta.title}
            </p>
            <p className="text-xs text-[#AAB0D6]/80 mt-1 max-w-2xl mx-auto">
              {secII.meta.subtitle}
            </p>
          </div>

          <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-5">
            {secII.items.map((primary) => {
              const streamSubtitle =
                primary.slug === 'ali-ibn-abi-talib'
                  ? 'Alid Spiritual Transmission · Primary transmitter in most Sufi lineages'
                  : primary.slug === 'abu-bakr-al-siddiq'
                  ? 'Siddiqi Spiritual Transmission · Primary transmitter in the Naqshbandiyya tradition'
                  : primary.transmission_role_label;

              return (
                <Card
                  key={primary.id}
                  onClick={() => onSaintClick(primary)}
                  className="p-6 glass-panel border border-[#C8A75E]/30 hover:border-[#C8A75E]/70 glow-gold cursor-pointer transition-all duration-300 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <Badge className="bg-[#C8A75E]/15 text-[#C8A75E] border border-[#C8A75E]/35 text-xs">
                        {primary.slug === 'ali-ibn-abi-talib'
                          ? 'Alid Spiritual Transmission'
                          : primary.slug === 'abu-bakr-al-siddiq'
                          ? 'Siddiqi Spiritual Transmission'
                          : 'Primary Spiritual Transmission'}
                      </Badge>
                      {primary.birth_year && primary.death_year && (
                        <span className="text-xs text-[#AAB0D6]">
                          c. {primary.birth_year}–{primary.death_year} CE
                        </span>
                      )}
                    </div>
                    <h3 className="text-xl font-serif font-semibold text-[#F5F3EE] hover:text-[#C8A75E] transition-colors">
                      {primary.name}
                    </h3>
                    {streamSubtitle && (
                      <p className="text-xs text-[#C8A75E]/85 mt-1 font-medium">
                        {streamSubtitle}
                      </p>
                    )}
                    <p className="text-sm text-[#AAB0D6] leading-relaxed mt-3">
                      {primary.short_summary}
                    </p>
                  </div>
                </Card>
              );
            })}
          </div>

          <p className="text-[11px] text-[#AAB0D6]/55 text-center mt-3 italic">
            Co-equal structural placement documenting historical chains of spiritual transmission rather than ranking sacred status.
          </p>
        </div>
      )}

      {/* SECTIONS III – X: DOWNSTREAM SPIRITUAL GENEALOGY */}
      {downstreamSections.map(({ meta, items }) => {
        const isExpanded = Boolean(expandedSections[meta.order]);
        const visibleItems = isExpanded ? items : items.slice(0, INITIAL_SECTION_LIMIT);
        const hiddenCount = items.length - visibleItems.length;

        return (
          <div key={meta.key} className="pt-4 border-t border-[rgba(255,255,255,0.06)]">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
              <div>
                <div className="flex items-center gap-2.5">
                  <Badge className="bg-[#C8A75E]/15 text-[#C8A75E] border border-[#C8A75E]/30 text-xs">
                    Section {meta.roman}
                  </Badge>
                  <h3 className="text-lg sm:text-xl font-serif font-semibold text-[#F5F3EE]">
                    {meta.title}
                  </h3>
                </div>
                <p className="text-xs text-[#AAB0D6]/75 mt-1">{meta.subtitle}</p>
              </div>
              <span className="text-xs text-[#AAB0D6]/70 shrink-0">
                {items.length} {items.length === 1 ? 'documented figure' : 'documented figures'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2k:grid-cols-4 4k:grid-cols-5 gap-5 lg:gap-6">
              {visibleItems.map((saint) => (
                <SaintCard
                  key={saint.id}
                  saint={saint}
                  onClick={() => onSaintClick(saint)}
                  allRegions={allRegions}
                />
              ))}
            </div>

            {items.length > INITIAL_SECTION_LIMIT && (
              <div className="mt-5 flex justify-center">
                <button
                  onClick={() =>
                    setExpandedSections((prev) => ({
                      ...prev,
                      [meta.order]: !prev[meta.order],
                    }))
                  }
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-lg border border-[#C8A75E]/35 bg-[#C8A75E]/10 hover:bg-[#C8A75E]/20 text-xs font-medium text-[#C8A75E] transition-colors"
                >
                  {isExpanded ? (
                    <>
                      <ChevronUp className="h-3.5 w-3.5" />
                      <span>Collapse Section {meta.roman}</span>
                    </>
                  ) : (
                    <>
                      <ChevronDown className="h-3.5 w-3.5" />
                      <span>
                        Show all {items.length} figures in {meta.title} (+{hiddenCount} more)
                      </span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
