'use client';

import { useState, useMemo } from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { SaintWithRelations, Lineage } from '@/lib/database.types';
import { compareBySpiritualGenealogy, LINEAGE_TYPES, LineageTypeKey } from '@/lib/mpa-taxonomy';
import { Users, ChevronRight, Sparkles } from 'lucide-react';

interface LineageWithMeta extends Lineage {
  level?: number;
  display_order?: number;
  parent_lineage_id?: string | null;
  lineage_type?: string | null;
  group_label?: string | null;
}

interface SufiOrdersViewProps {
  saints: SaintWithRelations[];
  lineages: LineageWithMeta[];
  onSaintClick: (saint: SaintWithRelations) => void;
  onSelectOrderFilter?: (lineageId: string) => void;
}

export function SufiOrdersView({
  saints,
  lineages,
  onSaintClick,
  onSelectOrderFilter,
}: SufiOrdersViewProps) {
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);

  const orderEntries = useMemo(() => {
    const lineageById = new Map(lineages.map((l) => [l.id, l]));
    return [...lineages]
      .sort(
        (a, b) =>
          (a.level ?? 0) - (b.level ?? 0) ||
          (a.display_order ?? 0) - (b.display_order ?? 0) ||
          a.name.localeCompare(b.name)
      )
      .map((lineage) => {
        const members = saints
          .filter((s) =>
            s.lineages?.some((sl) => {
              if (sl.id === lineage.id) return true;
              const full = lineageById.get(sl.id);
              return full?.parent_lineage_id === lineage.id;
            })
          )
          .sort((a, b) => compareBySpiritualGenealogy(a, b));
        return { lineage, members };
      })
      .filter((entry) => entry.members.length > 0);
  }, [saints, lineages]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h3 className="text-xl font-bold text-[#F5F3EE] font-serif">
            Sufi Orders &amp; Spiritual Traditions
          </h3>
          <p className="text-sm text-[#AAB0D6] mt-0.5">
            {orderEntries.length} documented orders, sub-orders, and contemplative traditions
          </p>
        </div>
        {onSelectOrderFilter && (
          <p className="text-xs text-[#C8A75E]/80">
            Expand any tradition to inspect its documented transmission chain
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 2k:grid-cols-3 gap-4">
        {orderEntries.map(({ lineage, members }) => {
          const isExpanded = expandedOrder === lineage.id;
          const typeLabel =
            (lineage.lineage_type &&
              LINEAGE_TYPES[lineage.lineage_type as LineageTypeKey]) ||
            'Spiritual Tradition';

          return (
            <Card
              key={lineage.id}
              className="glass-panel border-[rgba(255,255,255,0.08)] overflow-hidden transition-all duration-300"
              style={{ borderColor: isExpanded ? 'rgba(200,167,94,0.45)' : undefined }}
            >
              <button
                onClick={() => setExpandedOrder(isExpanded ? null : lineage.id)}
                className="w-full p-4 flex items-start justify-between text-left hover:bg-[rgba(255,255,255,0.02)] transition-colors gap-3"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Sparkles className="h-3.5 w-3.5 text-[#C8A75E] shrink-0" />
                    <span className="font-semibold text-[#F5F3EE] text-sm">
                      {lineage.name}
                    </span>
                    <Badge className="bg-[#C8A75E]/12 text-[#C8A75E] border border-[#C8A75E]/25 text-[10px] h-4 px-1.5">
                      {typeLabel}
                    </Badge>
                  </div>
                  {lineage.description && (
                    <p className="text-xs text-[#AAB0D6]/80 line-clamp-2 leading-relaxed">
                      {lineage.description}
                    </p>
                  )}
                  <div className="flex items-center gap-1.5 pt-0.5">
                    <Users className="h-3 w-3 text-[#C8A75E]" />
                    <span className="text-xs text-[#AAB0D6]">
                      {members.length} {members.length === 1 ? 'documented figure' : 'documented figures'}
                    </span>
                  </div>
                </div>
                <ChevronRight
                  className="h-4 w-4 text-[#AAB0D6] shrink-0 mt-1 transition-transform duration-200"
                  style={{
                    transform: isExpanded ? 'rotate(90deg)' : 'rotate(0deg)',
                    color: isExpanded ? '#C8A75E' : undefined,
                  }}
                />
              </button>

              {isExpanded && (
                <div className="px-4 pb-4 space-y-2 border-t border-[rgba(255,255,255,0.06)]">
                  {onSelectOrderFilter && (
                    <div className="pt-2.5 flex justify-end">
                      <button
                        onClick={() => onSelectOrderFilter(lineage.id)}
                        className="text-xs text-[#C8A75E] hover:text-[#F5F3EE] underline underline-offset-4"
                      >
                        Filter full directory by {lineage.name}
                      </button>
                    </div>
                  )}
                  <div className="pt-1 grid grid-cols-1 gap-1.5 max-h-80 overflow-y-auto pr-1">
                    {members.map((saint) => {
                      const lifespan =
                        saint.birth_year && saint.death_year
                          ? `${saint.birth_year_approx ? 'c. ' : ''}${saint.birth_year}–${saint.death_year_approx ? 'c. ' : ''}${saint.death_year} CE`
                          : saint.death_year
                          ? `d. ${saint.death_year_approx ? 'c. ' : ''}${saint.death_year} CE`
                          : null;

                      return (
                        <button
                          key={saint.id}
                          onClick={() => onSaintClick(saint)}
                          className="flex items-center justify-between gap-3 p-2 rounded-lg hover:bg-[rgba(255,255,255,0.04)] text-left transition-colors group/member"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-[#F5F3EE] group-hover/member:text-[#C8A75E] truncate transition-colors">
                              {saint.name}
                            </p>
                            <p className="text-xs text-[#AAB0D6] truncate">
                              {[lifespan, saint.region].filter(Boolean).join(' · ')}
                            </p>
                          </div>
                          <ChevronRight className="h-3.5 w-3.5 text-[#AAB0D6] opacity-0 group-hover/member:opacity-100 shrink-0 transition-opacity" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
