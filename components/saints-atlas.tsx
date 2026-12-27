'use client';

import { useState, useMemo } from 'react';
import { SaintWithRelations } from '@/lib/database.types';
import { compareBySpiritualGenealogy, resolvePrimaryBadges } from '@/lib/mpa-taxonomy';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MapPin, Users, ChevronRight } from 'lucide-react';

interface RegionWithHierarchy {
  id: string;
  name: string;
  slug: string;
  level: number;
  parent_region_id?: string | null;
  display_order?: number;
  color_hex?: string | null;
}

interface SaintsAtlasProps {
  saints: SaintWithRelations[];
  onSaintClick?: (saint: SaintWithRelations) => void;
  allRegions?: RegionWithHierarchy[];
}

const DEFAULT_REGION_COLORS: Record<string, string> = {
  'Early Islamic World': '#C8A75E',
  'Arabian Peninsula': '#D4956A',
  'Persia & Greater Iran': '#7B9EA8',
  'Central Asia': '#8FB49A',
  'Kashmir': '#D4AF37',
  'South Asia': '#C4956A',
  'Anatolia': '#9B8AB4',
  'Ottoman World': '#7B8FBA',
  'North Africa': '#B8A47A',
  'Al-Andalus': '#8AB48A',
  'Levant': '#A0A870',
  'Sub-Saharan Africa': '#C4906A',
  'Balkans': '#8496B8',
  'Caucasus': '#A88A8A',
  'Southeast Asia': '#8AB0A0',
  'China': '#A8A07A',
  'Global Diaspora': '#9090A0',
};

const FALLBACK_PALETTE = [
  '#C8A75E', '#7B9EA8', '#8FB49A', '#C4956A', '#9B8AB4',
  '#B8A47A', '#8AB48A', '#8496B8', '#8AB0A0', '#D4956A',
];

export function SaintsAtlas({ saints, onSaintClick, allRegions }: SaintsAtlasProps) {
  const [expandedRegion, setExpandedRegion] = useState<string | null>(null);

  const regionById = useMemo(
    () => new Map((allRegions || []).map((r) => [r.id, r])),
    [allRegions]
  );

  const regionGroups = useMemo(() => {
    const groups: Map<
      string,
      { regionName: string; displayOrder: number; colorHex: string | null; saints: SaintWithRelations[] }
    > = new Map();

    saints.forEach((saint) => {
      let regionName = 'Unknown Region';
      let displayOrder = 999;
      let colorHex: string | null = null;

      if (saint.region_id && regionById.has(saint.region_id)) {
        const region = regionById.get(saint.region_id)!;
        const root =
          region.level >= 1 && region.parent_region_id && regionById.has(region.parent_region_id)
            ? regionById.get(region.parent_region_id)!
            : region;
        regionName = root.name;
        displayOrder = root.display_order ?? 999;
        colorHex = root.color_hex ?? null;
      } else if (saint.region) {
        regionName = saint.region;
      }

      if (!groups.has(regionName)) {
        groups.set(regionName, { regionName, displayOrder, colorHex, saints: [] });
      }
      groups.get(regionName)!.saints.push(saint);
    });

    return Array.from(groups.values()).sort(
      (a, b) => a.displayOrder - b.displayOrder || a.regionName.localeCompare(b.regionName)
    );
  }, [saints, regionById]);

  if (saints.length === 0) {
    return (
      <Card className="p-8 glass-panel border-[rgba(255,255,255,0.08)]">
        <div className="text-center py-12">
          <MapPin className="h-12 w-12 text-[#AAB0D6] mx-auto mb-4 opacity-30" />
          <p className="text-[#AAB0D6]">No masters match the current filters.</p>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-2xl font-bold text-[#F5F3EE]">Geographic Atlas</h3>
          <p className="text-sm text-[#AAB0D6] mt-1">
            {saints.length} masters across {regionGroups.length} civilizational regions
          </p>
        </div>
        <div className="text-xs text-[#AAB0D6]/60 hidden sm:block">
          Click a region to explore its masters
        </div>
      </div>

      {/* Visual map representation — proportional bubbles */}
      <Card className="p-6 glass-panel border-[rgba(255,255,255,0.08)] overflow-hidden">
        <div className="flex flex-wrap gap-3 justify-center">
          {regionGroups.map(({ regionName, colorHex, saints: regionSaints }, idx) => {
            const color =
              colorHex ||
              DEFAULT_REGION_COLORS[regionName] ||
              FALLBACK_PALETTE[idx % FALLBACK_PALETTE.length];
            const maxCount = Math.max(...regionGroups.map((g) => g.saints.length));
            const size = Math.max(80, Math.round((regionSaints.length / maxCount) * 140));
            const isExpanded = expandedRegion === regionName;

            return (
              <button
                key={regionName}
                onClick={() => setExpandedRegion(isExpanded ? null : regionName)}
                className="relative flex flex-col items-center justify-center rounded-full transition-all duration-300 hover:scale-110 group"
                style={{
                  width: size,
                  height: size,
                  background: `radial-gradient(circle at 35% 35%, ${color}40, ${color}15)`,
                  border: `1.5px solid ${color}${isExpanded ? 'CC' : '40'}`,
                  boxShadow: isExpanded ? `0 0 20px ${color}30` : 'none',
                }}
                title={regionName}
              >
                <span
                  className="text-xl font-bold"
                  style={{ color }}
                >
                  {regionSaints.length}
                </span>
                <span className="text-[10px] text-center px-1 leading-tight" style={{ color: `${color}CC` }}>
                  {regionName.split(' ').slice(0, 2).join(' ')}
                </span>
              </button>
            );
          })}
        </div>
        <p className="text-center text-xs text-[#AAB0D6]/40 mt-4">
          Bubble size reflects number of masters per region
        </p>
      </Card>

      {/* Region list */}
      <div className="grid grid-cols-1 md:grid-cols-2 2k:grid-cols-3 4k:grid-cols-4 gap-4">
        {regionGroups.map(({ regionName, colorHex, saints: regionSaints }, idx) => {
          const color =
            colorHex ||
            DEFAULT_REGION_COLORS[regionName] ||
            FALLBACK_PALETTE[idx % FALLBACK_PALETTE.length];
          const isExpanded = expandedRegion === regionName;

          return (
            <Card
              key={regionName}
              className="glass-panel border-[rgba(255,255,255,0.08)] overflow-hidden transition-all duration-300"
              style={{ borderColor: isExpanded ? `${color}40` : undefined }}
            >
              <button
                className="w-full p-4 flex items-center justify-between text-left group hover:bg-[rgba(255,255,255,0.02)] transition-colors"
                onClick={() => setExpandedRegion(isExpanded ? null : regionName)}
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: color }}
                  />
                  <div>
                    <span className="font-semibold text-[#F5F3EE] text-sm">{regionName}</span>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <Users className="h-3 w-3 text-[#AAB0D6]" />
                      <span className="text-xs text-[#AAB0D6]">
                        {regionSaints.length} {regionSaints.length === 1 ? 'master' : 'masters'}
                      </span>
                    </div>
                  </div>
                </div>
                <ChevronRight
                  className="h-4 w-4 text-[#AAB0D6] transition-transform duration-200"
                  style={{
                    transform: isExpanded ? 'rotate(90deg)' : 'rotate(0deg)',
                    color: isExpanded ? color : undefined,
                  }}
                />
              </button>

              {isExpanded && (
                <div className="px-4 pb-4 space-y-2 border-t border-[rgba(255,255,255,0.06)]">
                  <div className="pt-3 grid grid-cols-1 gap-2 max-h-96 overflow-y-auto pr-1">
                    {regionSaints
                      .slice()
                      .sort((a, b) => compareBySpiritualGenealogy(a, b))
                      .map((saint) => (
                        <button
                          key={saint.id}
                          onClick={(e) => {
                            e.stopPropagation();
                            onSaintClick?.(saint);
                          }}
                          className="flex items-start gap-3 p-2.5 rounded-lg hover:bg-[rgba(255,255,255,0.04)] transition-colors text-left group/saint w-full"
                        >
                          <div
                            className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0"
                            style={{ backgroundColor: color }}
                          />
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-medium text-[#F5F3EE] group-hover/saint:text-[#C8A75E] transition-colors truncate">
                              {saint.name}
                            </div>
                            <div className="flex items-center gap-2 mt-0.5">
                              {(saint.birth_year || saint.death_year) && (
                                <span className="text-xs text-[#AAB0D6]">
                                  {saint.birth_year && saint.death_year
                                    ? `${saint.birth_year_approx ? 'c. ' : ''}${saint.birth_year}–${saint.death_year_approx ? 'c. ' : ''}${saint.death_year} CE`
                                    : saint.death_year
                                    ? `d. ${saint.death_year_approx ? 'c. ' : ''}${saint.death_year} CE`
                                    : `b. ${saint.birth_year_approx ? 'c. ' : ''}${saint.birth_year} CE`}
                                </span>
                              )}
                              {(() => {
                                const badgeLabel = resolvePrimaryBadges(saint)[0] || null;
                                if (!badgeLabel) return null;
                                return (
                                  <Badge
                                    className="text-[10px] h-4 px-1.5"
                                    style={{
                                      backgroundColor: `${color}20`,
                                      color,
                                      borderColor: `${color}40`,
                                    }}
                                  >
                                    {badgeLabel}
                                  </Badge>
                                );
                              })()}
                            </div>
                          </div>
                          <ChevronRight className="h-3.5 w-3.5 text-[#AAB0D6] shrink-0 mt-1 opacity-0 group-hover/saint:opacity-100 transition-opacity" />
                        </button>
                      ))}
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
