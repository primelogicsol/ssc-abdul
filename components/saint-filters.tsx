'use client';

import { useMemo } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Search, X, GitBranch, Globe, Clock, Sparkles } from 'lucide-react';
import { Lineage } from '@/lib/database.types';

interface LineageWithHierarchy extends Lineage {
  level?: number;
  display_order?: number;
  parent_lineage_id?: string | null;
  lineage_type?: string | null;
  group_label?: string | null;
}

interface Theme {
  id: string;
  name: string;
  slug: string;
  category?: string;
  display_order?: number;
}

interface HistoricalPeriod {
  id: string;
  name: string;
  slug: string;
  start_year?: number;
  end_year?: number;
}

interface RegionWithHierarchy {
  id: string;
  name: string;
  slug: string;
  level: number;
  parent_region_id?: string | null;
  display_order?: number;
  group_label?: string | null;
}

interface SaintFiltersProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedLineage: string | null;
  onLineageChange: (lineageId: string | null) => void;
  selectedRegion: string | null;
  onRegionChange: (regionId: string | null) => void;
  selectedEra: string | null;
  onEraChange: (eraId: string | null) => void;
  selectedTheme: string | null;
  onThemeChange: (themeId: string | null) => void;
  lineages: LineageWithHierarchy[];
  allLineages?: LineageWithHierarchy[];
  regions: RegionWithHierarchy[];
  allRegions?: RegionWithHierarchy[];
  eras: HistoricalPeriod[];
  themes: Theme[];
  allThemes?: Theme[];
  activeFiltersCount: number;
  onClearFilters: () => void;
  filteredCount: number;
  totalCount: number;
}

const THEME_CLUSTERS = [
  { label: 'Core Metaphysical Themes', category: 'metaphysical', range: [100, 199] as [number, number] },
  { label: 'Spiritual Psychology & Inner Science', category: 'psychology', range: [200, 299] as [number, number] },
  { label: 'Devotional & Ritual Life', category: 'devotional', range: [300, 399] as [number, number] },
  { label: 'Transmission & Authority', category: 'transmission', range: [400, 499] as [number, number] },
  { label: 'Intellectual & Theological Engagement', category: 'intellectual', range: [500, 599] as [number, number] },
  { label: 'Social & Civilizational Dimensions', category: 'civilizational', range: [600, 699] as [number, number] },
];

const LINEAGE_GROUP_ORDER = [
  'Formative & Pre-Institutional',
  'Major Classical Orders',
  'Regional & Reformist Orders',
  'Sub-Orders & Regional Branches',
  'Non-Institutional & Philosophical Traditions',
];

function resolveLineageGroupLabel(lineage: LineageWithHierarchy): string {
  if (lineage.group_label) return lineage.group_label;
  if (lineage.slug === 'formative-sufi-era' || lineage.lineage_type === 'pre_institutional') {
    return 'Formative & Pre-Institutional';
  }
  if ((lineage.level ?? 0) >= 1 || lineage.lineage_type === 'sub_order') {
    return 'Sub-Orders & Regional Branches';
  }
  if (
    lineage.lineage_type === 'independent_way' ||
    lineage.lineage_type === 'philosophical_school'
  ) {
    return 'Non-Institutional & Philosophical Traditions';
  }
  if (lineage.lineage_type === 'regional_tradition') {
    return 'Regional & Reformist Orders';
  }
  return 'Major Classical Orders';
}

export function SaintFilters({
  searchQuery,
  onSearchChange,
  selectedLineage,
  onLineageChange,
  selectedRegion,
  onRegionChange,
  selectedEra,
  onEraChange,
  selectedTheme,
  onThemeChange,
  lineages,
  allLineages,
  regions,
  allRegions,
  eras,
  themes,
  allThemes,
  activeFiltersCount,
  onClearFilters,
  filteredCount,
  totalCount,
}: SaintFiltersProps) {
  const fullLineages = allLineages || lineages;
  const fullRegions = allRegions || regions;
  const fullThemes = allThemes || themes;

  const availableLineageIds = useMemo(() => new Set(lineages.map((l) => l.id)), [lineages]);
  const availableRegionIds = useMemo(() => new Set(regions.map((r) => r.id)), [regions]);
  const availableThemeIds = useMemo(() => new Set(themes.map((t) => t.id)), [themes]);

  const dynamicLineageGroups = useMemo(() => {
    const bucket = new Map<string, LineageWithHierarchy[]>();
    const sorted = [...fullLineages].sort(
      (a, b) => (a.display_order ?? 0) - (b.display_order ?? 0) || a.name.localeCompare(b.name)
    );
    for (const l of sorted) {
      if (!availableLineageIds.has(l.id)) continue;
      const label = resolveLineageGroupLabel(l);
      if (!bucket.has(label)) bucket.set(label, []);
      bucket.get(label)!.push(l);
    }
    const labels = Array.from(bucket.keys()).sort((a, b) => {
      const ai = LINEAGE_GROUP_ORDER.indexOf(a);
      const bi = LINEAGE_GROUP_ORDER.indexOf(b);
      if (ai === -1 && bi === -1) return a.localeCompare(b);
      if (ai === -1) return 1;
      if (bi === -1) return -1;
      return ai - bi;
    });
    return labels.map((label) => ({ label, items: bucket.get(label)! }));
  }, [fullLineages, availableLineageIds]);

  const dynamicRegionGroups = useMemo(() => {
    const roots = fullRegions
      .filter((r) => r.level === 0)
      .sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0) || a.name.localeCompare(b.name));
    const childrenByParent = new Map<string, RegionWithHierarchy[]>();
    for (const r of fullRegions) {
      if (r.level >= 1 && r.parent_region_id) {
        if (!childrenByParent.has(r.parent_region_id)) childrenByParent.set(r.parent_region_id, []);
        childrenByParent.get(r.parent_region_id)!.push(r);
      }
    }
    for (const arr of childrenByParent.values()) {
      arr.sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0) || a.name.localeCompare(b.name));
    }

    const groups: { label: string; items: RegionWithHierarchy[] }[] = [];
    for (const root of roots) {
      const kids = (childrenByParent.get(root.id) || []).filter((c) => availableRegionIds.has(c.id));
      const rootVisible = availableRegionIds.has(root.id) || kids.length > 0;
      if (!rootVisible) continue;
      const items: RegionWithHierarchy[] = [];
      if (availableRegionIds.has(root.id)) items.push(root);
      items.push(...kids);
      if (items.length > 0) {
        groups.push({ label: root.name, items });
      }
    }
    return groups;
  }, [fullRegions, availableRegionIds]);

  const dynamicThemeClusters = useMemo(() => {
    const matchedIds = new Set<string>();
    const clusters = THEME_CLUSTERS.map((cluster) => {
      const [min, max] = cluster.range;
      const items = fullThemes.filter((t) => {
        if (!availableThemeIds.has(t.id)) return false;
        const order = t.display_order ?? 0;
        const inRange = order >= min && order <= max;
        const inCat = !order && t.category === cluster.category;
        if (inRange || inCat) {
          matchedIds.add(t.id);
          return true;
        }
        return false;
      });
      return { label: cluster.label, items };
    }).filter((c) => c.items.length > 0);

    const uncategorized = fullThemes.filter(
      (t) => availableThemeIds.has(t.id) && !matchedIds.has(t.id)
    );
    if (uncategorized.length > 0) {
      clusters.push({ label: 'Interdisciplinary Themes', items: uncategorized });
    }
    return clusters;
  }, [fullThemes, availableThemeIds]);

  const selectedLineageName = selectedLineage
    ? fullLineages.find((l) => l.id === selectedLineage)?.name
    : null;
  const selectedRegionName = selectedRegion
    ? fullRegions.find((r) => r.id === selectedRegion)?.name
    : null;
  const selectedEraName = selectedEra
    ? eras.find((e) => e.id === selectedEra)?.name
    : null;
  const selectedThemeName = selectedTheme
    ? fullThemes.find((t) => t.id === selectedTheme)?.name
    : null;

  return (
    <div className="space-y-5 mb-8">
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-[#AAB0D6]" />
        <Input
          type="text"
          placeholder="Search by name, teaching, region, or biography..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-12 pr-10 h-14 text-base glass-panel border-[rgba(255,255,255,0.08)] focus:border-[#C8A75E] text-[#F5F3EE] placeholder:text-[#AAB0D6]/60"
        />
        {searchQuery && (
          <button
            onClick={() => onSearchChange('')}
            aria-label="Clear search"
            className="absolute right-2 top-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] flex items-center justify-center text-[#AAB0D6] hover:text-[#F5F3EE] transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:flex xl:flex-wrap gap-3">
        {/* Lineage Filter */}
        <Select value={selectedLineage || 'all'} onValueChange={(v) => onLineageChange(v === 'all' ? null : v)}>
          <SelectTrigger className="w-full xl:w-[clamp(12.5rem,14vw,16.5rem)] glass-panel border-[rgba(255,255,255,0.08)] text-[#F5F3EE] h-11 hover:border-[#C8A75E]/50 transition-colors">
            <GitBranch className="h-4 w-4 mr-2 opacity-60 shrink-0" />
            <SelectValue placeholder="Lineage">
              {selectedLineage ? (
                <span className="text-[#C8A75E] truncate">{selectedLineageName}</span>
              ) : (
                <span className="text-[#AAB0D6]">Lineage</span>
              )}
            </SelectValue>
          </SelectTrigger>
          <SelectContent className="max-h-[420px]">
            <SelectItem value="all">All Lineages</SelectItem>
            {dynamicLineageGroups.map((group) => (
              <SelectGroup key={group.label}>
                <SelectLabel className="text-[#C8A75E]/70 text-xs font-semibold uppercase tracking-widest py-1">
                  {group.label}
                </SelectLabel>
                {group.items.map((lineage) => (
                  <SelectItem
                    key={lineage.id}
                    value={lineage.id}
                    className={(lineage.level ?? 0) >= 1 ? 'pl-6 text-[#AAB0D6] text-sm' : 'text-sm'}
                  >
                    {(lineage.level ?? 0) >= 1 && <span className="mr-1 opacity-50">└</span>}
                    {lineage.name}
                  </SelectItem>
                ))}
              </SelectGroup>
            ))}
          </SelectContent>
        </Select>

        {/* Region Filter */}
        <Select value={selectedRegion || 'all'} onValueChange={(v) => onRegionChange(v === 'all' ? null : v)}>
          <SelectTrigger className="w-full xl:w-[clamp(13rem,14.5vw,17rem)] glass-panel border-[rgba(255,255,255,0.08)] text-[#F5F3EE] h-11 hover:border-[#C8A75E]/50 transition-colors">
            <Globe className="h-4 w-4 mr-2 opacity-60 shrink-0" />
            <SelectValue placeholder="Region">
              {selectedRegion ? (
                <span className="text-[#C8A75E] truncate">{selectedRegionName}</span>
              ) : (
                <span className="text-[#AAB0D6]">Region</span>
              )}
            </SelectValue>
          </SelectTrigger>
          <SelectContent className="max-h-[420px]">
            <SelectItem value="all">All Regions</SelectItem>
            {dynamicRegionGroups.map((group) => (
              <SelectGroup key={group.label}>
                <SelectLabel className="text-[#C8A75E]/70 text-xs font-semibold uppercase tracking-widest py-1">
                  {group.label}
                </SelectLabel>
                {group.items.map((region) => (
                  <SelectItem
                    key={region.id}
                    value={region.id}
                    className={region.level >= 1 ? 'pl-6 text-[#AAB0D6] text-sm' : 'text-sm'}
                  >
                    {region.level >= 1 && <span className="mr-1 opacity-50">└</span>}
                    {region.name}
                  </SelectItem>
                ))}
              </SelectGroup>
            ))}
          </SelectContent>
        </Select>

        {/* Era Filter */}
        <Select value={selectedEra || 'all'} onValueChange={(v) => onEraChange(v === 'all' ? null : v)}>
          <SelectTrigger className="w-full xl:w-[clamp(13rem,14.5vw,17rem)] glass-panel border-[rgba(255,255,255,0.08)] text-[#F5F3EE] h-11 hover:border-[#C8A75E]/50 transition-colors">
            <Clock className="h-4 w-4 mr-2 opacity-60 shrink-0" />
            <SelectValue placeholder="Era">
              {selectedEra ? (
                <span className="text-[#C8A75E] truncate text-xs">{selectedEraName}</span>
              ) : (
                <span className="text-[#AAB0D6]">Era</span>
              )}
            </SelectValue>
          </SelectTrigger>
          <SelectContent className="max-h-[420px]">
            <SelectItem value="all">All Eras</SelectItem>
            <SelectGroup>
              <SelectLabel className="text-[#C8A75E]/70 text-xs font-semibold uppercase tracking-widest py-1">
                Historical Periods
              </SelectLabel>
              {eras.map((era) => (
                <SelectItem key={era.id} value={era.id} className="text-sm">
                  <span>{era.name}</span>
                  {era.start_year && (
                    <span className="ml-2 text-xs text-[#AAB0D6]/60">
                      {era.start_year}–{era.end_year || ''}
                    </span>
                  )}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>

        {/* Theme Filter */}
        <Select value={selectedTheme || 'all'} onValueChange={(v) => onThemeChange(v === 'all' ? null : v)}>
          <SelectTrigger className="w-full xl:w-[clamp(14rem,15.5vw,18rem)] glass-panel border-[rgba(255,255,255,0.08)] text-[#F5F3EE] h-11 hover:border-[#C8A75E]/50 transition-colors">
            <Sparkles className="h-4 w-4 mr-2 opacity-60 shrink-0" />
            <SelectValue placeholder="Theme">
              {selectedTheme ? (
                <span className="text-[#C8A75E] truncate text-xs">{selectedThemeName}</span>
              ) : (
                <span className="text-[#AAB0D6]">Theme</span>
              )}
            </SelectValue>
          </SelectTrigger>
          <SelectContent className="max-h-[460px]">
            <SelectItem value="all">All Themes</SelectItem>
            {dynamicThemeClusters.map((cluster) => (
              <SelectGroup key={cluster.label}>
                <SelectLabel className="text-[#C8A75E]/70 text-xs font-semibold uppercase tracking-widest py-1 leading-tight">
                  {cluster.label}
                </SelectLabel>
                {cluster.items.map((theme) => (
                  <SelectItem key={theme.id} value={theme.id} className="text-sm">
                    {theme.name}
                  </SelectItem>
                ))}
              </SelectGroup>
            ))}
          </SelectContent>
        </Select>

        {activeFiltersCount > 0 && (
          <Button
            variant="outline"
            onClick={onClearFilters}
            className="glass-panel border-[rgba(255,255,255,0.08)] text-[#F5F3EE] hover:bg-[rgba(255,255,255,0.05)] hover:border-[#C8A75E]/40 h-11 transition-all"
          >
            <X className="h-4 w-4 mr-1.5" />
            Clear All
          </Button>
        )}
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="text-sm">
          <span className="text-[#F5F3EE] font-semibold">{filteredCount} Documented Figures</span>
          {activeFiltersCount > 0 ? (
            <span className="text-[#AAB0D6] ml-2">filtered from {totalCount}</span>
          ) : (
            <span className="text-[#AAB0D6] ml-2">in the archive</span>
          )}
        </div>

        {activeFiltersCount > 0 && (
          <div className="flex flex-wrap gap-2">
            {selectedLineage && selectedLineageName && (
              <Badge className="bg-[#C8A75E]/15 text-[#C8A75E] border border-[#C8A75E]/30 hover:bg-[#C8A75E]/25 transition-colors gap-1 pr-1">
                <GitBranch className="h-3 w-3" />
                {selectedLineageName}
                <button
                  onClick={() => onLineageChange(null)}
                  className="ml-1 hover:text-white transition-colors rounded-full"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            )}
            {selectedRegion && selectedRegionName && (
              <Badge className="bg-[#C8A75E]/15 text-[#C8A75E] border border-[#C8A75E]/30 hover:bg-[#C8A75E]/25 transition-colors gap-1 pr-1">
                <Globe className="h-3 w-3" />
                {selectedRegionName}
                <button
                  onClick={() => onRegionChange(null)}
                  className="ml-1 hover:text-white transition-colors"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            )}
            {selectedEra && selectedEraName && (
              <Badge className="bg-[#C8A75E]/15 text-[#C8A75E] border border-[#C8A75E]/30 hover:bg-[#C8A75E]/25 transition-colors gap-1 pr-1">
                <Clock className="h-3 w-3" />
                <span className="max-w-[160px] truncate">{selectedEraName}</span>
                <button
                  onClick={() => onEraChange(null)}
                  className="ml-1 hover:text-white transition-colors"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            )}
            {selectedTheme && selectedThemeName && (
              <Badge className="bg-[#C8A75E]/15 text-[#C8A75E] border border-[#C8A75E]/30 hover:bg-[#C8A75E]/25 transition-colors gap-1 pr-1">
                <Sparkles className="h-3 w-3" />
                <span className="max-w-[160px] truncate">{selectedThemeName}</span>
                <button
                  onClick={() => onThemeChange(null)}
                  className="ml-1 hover:text-white transition-colors"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
