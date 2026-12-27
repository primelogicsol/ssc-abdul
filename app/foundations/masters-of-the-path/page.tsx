'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { ObservatoryHero } from '@/components/observatory-hero';
import { SaintCard } from '@/components/saint-card';
import { SaintDetailDrawer } from '@/components/saint-detail-drawer';
import { SaintFilters } from '@/components/saint-filters';
import { SaintsTimeline } from '@/components/saints-timeline';
import { SaintsAtlas } from '@/components/saints-atlas';
import { ViewSwitcher } from '@/components/view-switcher';
import { SaintWithRelations, Lineage } from '@/lib/database.types';
import { Loader as Loader2, Users, Globe, Sparkles, Clock, Lightbulb, ChevronRight } from 'lucide-react';
import { Card } from '@/components/ui/card';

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
  start_year: number;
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
  color_hex?: string | null;
}

interface LineageWithHierarchy extends Lineage {
  level?: number;
  display_order?: number;
  parent_lineage_id?: string | null;
  lineage_type?: string | null;
  group_label?: string | null;
}

/**
 * Normalize English transliteration diacritics and Arabic/Persian/Urdu/Kashmiri script
 * variants so multilingual search matches seamlessly inside the existing search bar.
 */
function normalizeSearchText(input?: string | null): string {
  if (!input) return '';
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[ʿʾ‘’'`]/g, '')
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/[يىے]/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/ة/g, 'ه')
    .replace(/(^|[\s(])ابن(?=\s)/g, '$1بن')
    .trim();
}

export default function MastersOfThePathPage() {
  const [saints, setSaints] = useState<SaintWithRelations[]>([]);
  const [lineages, setLineages] = useState<LineageWithHierarchy[]>([]);
  const [themes, setThemes] = useState<Theme[]>([]);
  const [eras, setEras] = useState<HistoricalPeriod[]>([]);
  const [allRegions, setAllRegions] = useState<RegionWithHierarchy[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLineage, setSelectedLineage] = useState<string | null>(null);
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null);
  const [selectedEra, setSelectedEra] = useState<string | null>(null);
  const [selectedTheme, setSelectedTheme] = useState<string | null>(null);
  const [view, setView] = useState<'grid' | 'timeline' | 'atlas'>('grid');
  const [selectedSaint, setSelectedSaint] = useState<SaintWithRelations | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const limit = 12;

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    try {
      const [saintsRes, lineagesRes, themesRes, erasRes, regionsRes] = await Promise.all([
        fetch('/api/foundations/saints'),
        fetch('/api/foundations/lineages'),
        fetch('/api/foundations/themes'),
        fetch('/api/foundations/periods'),
        fetch('/api/foundations/regions'),
      ]);

      const [saintsData, lineagesData, themesData, erasData, regionsData] = await Promise.all([
        saintsRes.json(),
        lineagesRes.json(),
        themesRes.json(),
        erasRes.json(),
        regionsRes.json(),
      ]);

      const loadedSaints: SaintWithRelations[] = saintsData.saints || [];
      const loadedLineages: LineageWithHierarchy[] = lineagesData.lineages || [];
      const loadedThemes: Theme[] = themesData.themes || [];
      const loadedEras: HistoricalPeriod[] = erasData.eras || [];
      const loadedRegions: RegionWithHierarchy[] = regionsData.regions || [];

      setSaints(loadedSaints);
      setLineages(loadedLineages);
      setThemes(loadedThemes);
      setEras(loadedEras);
      setAllRegions(loadedRegions);

      // Hydrate cross-module URL filter parameters (?lineage=, ?region=, ?era=, ?theme=, ?q=)
      if (typeof window !== 'undefined' && window.location.search) {
        const params = new URLSearchParams(window.location.search);
        const lParam = params.get('lineage');
        const rParam = params.get('region');
        const eParam = params.get('era');
        const tParam = params.get('theme');
        const qParam = params.get('q');

        if (lParam) {
          const found = loadedLineages.find((l) => l.slug === lParam || l.id === lParam);
          if (found) setSelectedLineage(found.id);
        }
        if (rParam) {
          const found = loadedRegions.find((r) => r.slug === rParam || r.id === rParam);
          if (found) setSelectedRegion(found.id);
        }
        if (eParam) {
          const found = loadedEras.find((e) => e.slug === eParam || e.id === eParam);
          if (found) setSelectedEra(found.id);
        }
        if (tParam) {
          const found = loadedThemes.find((t) => t.slug === tParam || t.id === tParam);
          if (found) setSelectedTheme(found.id);
        }
        if (qParam) {
          setSearchQuery(qParam);
        }
      }
    } catch (error) {
      console.error('Failed to fetch foundations data:', error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    setPage(1);
  }, [searchQuery, selectedLineage, selectedRegion, selectedEra, selectedTheme]);

  const saintSearchIndex = useMemo(() => {
    const map = new Map<string, string>();
    for (const s of saints) {
      const parts = [
        s.name,
        s.original_script_name,
        ...(s.alternate_names || []),
        s.honorific_title,
        s.archive_id,
        s.short_summary,
        s.biography,
        s.region,
        ...(s.lineages?.map((l) => l.name) || []),
        ...(s.themes?.map((t) => t.name) || []),
      ];
      map.set(s.id, normalizeSearchText(parts.filter(Boolean).join(' ')));
    }
    return map;
  }, [saints]);

  const regionById = useMemo(() => new Map(allRegions.map((r) => [r.id, r])), [allRegions]);
  const lineageById = useMemo(() => new Map(lineages.map((l) => [l.id, l])), [lineages]);
  const eraById = useMemo(() => new Map(eras.map((e) => [e.id, e])), [eras]);

  const matchesSearch = (saint: SaintWithRelations, normalizedQ: string) => {
    if (!normalizedQ) return true;
    const idx = saintSearchIndex.get(saint.id) || '';
    if (idx.includes(normalizedQ)) return true;
    const tokens = normalizedQ.split(/\s+/).filter(Boolean);
    return tokens.length > 1 && tokens.every((tok) => idx.includes(tok));
  };

  const matchesLineage = (saint: SaintWithRelations, lineageId: string | null) => {
    if (!lineageId) return true;
    return Boolean(
      saint.lineages?.some((sl) => {
        if (sl.id === lineageId) return true;
        const full = lineageById.get(sl.id);
        return full?.parent_lineage_id === lineageId;
      })
    );
  };

  const matchesRegion = (saint: SaintWithRelations, regionId: string | null) => {
    if (!regionId) return true;
    if (!saint.region_id) return false;
    if (saint.region_id === regionId) return true;
    const sr = regionById.get(saint.region_id);
    return sr?.parent_region_id === regionId;
  };

  const matchesEra = (saint: SaintWithRelations, eraId: string | null) => {
    if (!eraId) return true;
    if (saint.historical_period_id === eraId) return true;
    const era = eraById.get(eraId);
    if (!era) return true;
    const refYear = saint.birth_year ?? (saint.death_year ? saint.death_year - 45 : null);
    if (refYear == null) return false;
    return refYear >= era.start_year && (!era.end_year || refYear <= era.end_year);
  };

  const matchesTheme = (saint: SaintWithRelations, themeId: string | null) => {
    if (!themeId) return true;
    return Boolean(saint.themes?.some((t) => t.id === themeId));
  };

  const normalizedQuery = useMemo(() => normalizeSearchText(searchQuery), [searchQuery]);

  const filteredSaints = useMemo(() => {
    return saints.filter(
      (saint) =>
        matchesSearch(saint, normalizedQuery) &&
        matchesLineage(saint, selectedLineage) &&
        matchesRegion(saint, selectedRegion) &&
        matchesEra(saint, selectedEra) &&
        matchesTheme(saint, selectedTheme)
    );
  }, [saints, normalizedQuery, selectedLineage, selectedRegion, selectedEra, selectedTheme]);

  const availableLineages = useMemo(() => {
    const pool = saints.filter(
      (saint) =>
        matchesSearch(saint, normalizedQuery) &&
        matchesRegion(saint, selectedRegion) &&
        matchesEra(saint, selectedEra) &&
        matchesTheme(saint, selectedTheme)
    );
    return lineages.filter((l) => pool.some((s) => matchesLineage(s, l.id)));
  }, [lineages, saints, normalizedQuery, selectedRegion, selectedEra, selectedTheme]);

  const availableRegions = useMemo(() => {
    const regionIds = new Set<string>();
    for (const saint of saints) {
      if (!saint.region_id) continue;
      if (
        matchesSearch(saint, normalizedQuery) &&
        matchesLineage(saint, selectedLineage) &&
        matchesEra(saint, selectedEra) &&
        matchesTheme(saint, selectedTheme)
      ) {
        regionIds.add(saint.region_id);
      }
    }
    return allRegions.filter((r) => {
      if (regionIds.has(r.id)) return true;
      if (r.level === 0) {
        return allRegions.some((child) => child.parent_region_id === r.id && regionIds.has(child.id));
      }
      return false;
    });
  }, [allRegions, saints, normalizedQuery, selectedLineage, selectedEra, selectedTheme]);

  const availableEras = useMemo(() => {
    const pool = saints.filter(
      (saint) =>
        matchesSearch(saint, normalizedQuery) &&
        matchesLineage(saint, selectedLineage) &&
        matchesRegion(saint, selectedRegion) &&
        matchesTheme(saint, selectedTheme)
    );
    return eras.filter((era) => pool.some((s) => matchesEra(s, era.id)));
  }, [eras, saints, normalizedQuery, selectedLineage, selectedRegion, selectedTheme]);

  const availableThemes = useMemo(() => {
    const pool = saints.filter(
      (saint) =>
        matchesSearch(saint, normalizedQuery) &&
        matchesLineage(saint, selectedLineage) &&
        matchesRegion(saint, selectedRegion) &&
        matchesEra(saint, selectedEra)
    );
    return themes.filter((t) => pool.some((s) => matchesTheme(s, t.id)));
  }, [themes, saints, normalizedQuery, selectedLineage, selectedRegion, selectedEra]);

  const activeFiltersCount = [selectedLineage, selectedRegion, selectedEra, selectedTheme].filter(Boolean).length;

  function handleClearFilters() {
    setSelectedLineage(null);
    setSelectedRegion(null);
    setSelectedEra(null);
    setSelectedTheme(null);
  }

  function handleSaintClick(saint: SaintWithRelations) {
    setSelectedSaint(saint);
    setDrawerOpen(true);
  }

  function handleEraClick(eraId: string) {
    setSelectedEra(eraId);
    setView('grid');
  }

  const startIndex = (page - 1) * limit;
  const currentData = filteredSaints.slice(startIndex, startIndex + limit);
  const totalPages = Math.max(1, Math.ceil(filteredSaints.length / limit));

  return (
    <div className="min-h-screen bg-[#0B0F2A]">
      <ObservatoryHero
        subtitle="Foundational Studies"
        title="Masters of the Path"
        description="The primary archive of Sufi masters — organized by lineage, region, era, and theme. Apply any filter combination to navigate the full civilizational record."
        backgroundImage="/images/hero/ssc-masters-of-the-path-hero.jpg"
        overlayOpacity={0.7}
      />

      <section className="py-12 px-4 sm:px-6 lg:px-8 observatory-gradient">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-2 mb-6 text-xs text-[#AAB0D6]/50">
            <Link href="/foundations" className="hover:text-[#AAB0D6] transition-colors">
              Foundational Studies
            </Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-[#AAB0D6]/80">Masters of the Path</span>
          </div>
          {loading ? (
            <div className="py-24 flex items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-[#C8A75E]" />
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 xs:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-12">
                <Card className="p-5 glass-panel border-[rgba(255,255,255,0.08)]">
                  <div className="flex items-center justify-between mb-2">
                    <Users className="h-7 w-7 text-[#C8A75E]" />
                    <span className="text-2xl font-bold text-[#F5F3EE]">{saints.length}</span>
                  </div>
                  <p className="text-xs text-[#AAB0D6]">Sufi Masters</p>
                </Card>

                <Card className="p-5 glass-panel border-[rgba(255,255,255,0.08)]">
                  <div className="flex items-center justify-between mb-2">
                    <Sparkles className="h-7 w-7 text-[#C8A75E]" />
                    <span className="text-2xl font-bold text-[#F5F3EE]">{lineages.length}</span>
                  </div>
                  <p className="text-xs text-[#AAB0D6]">Lineages</p>
                </Card>

                <Card className="p-5 glass-panel border-[rgba(255,255,255,0.08)]">
                  <div className="flex items-center justify-between mb-2">
                    <Globe className="h-7 w-7 text-[#C8A75E]" />
                    <span className="text-2xl font-bold text-[#F5F3EE]">
                      {allRegions.filter((r) => r.level === 0).length}
                    </span>
                  </div>
                  <p className="text-xs text-[#AAB0D6]">Civilizational Regions</p>
                </Card>

                <Card className="p-5 glass-panel border-[rgba(255,255,255,0.08)]">
                  <div className="flex items-center justify-between mb-2">
                    <Clock className="h-7 w-7 text-[#C8A75E]" />
                    <span className="text-2xl font-bold text-[#F5F3EE]">{eras.length}</span>
                  </div>
                  <p className="text-xs text-[#AAB0D6]">Historical Eras</p>
                </Card>

                <Card className="p-5 glass-panel border-[rgba(255,255,255,0.08)]">
                  <div className="flex items-center justify-between mb-2">
                    <Lightbulb className="h-7 w-7 text-[#C8A75E]" />
                    <span className="text-2xl font-bold text-[#F5F3EE]">{themes.length}</span>
                  </div>
                  <p className="text-xs text-[#AAB0D6]">Scholarly Themes</p>
                </Card>
              </div>

              <SaintFilters
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                selectedLineage={selectedLineage}
                onLineageChange={setSelectedLineage}
                selectedRegion={selectedRegion}
                onRegionChange={setSelectedRegion}
                selectedEra={selectedEra}
                onEraChange={setSelectedEra}
                selectedTheme={selectedTheme}
                onThemeChange={setSelectedTheme}
                lineages={availableLineages}
                allLineages={lineages}
                regions={availableRegions}
                allRegions={allRegions}
                eras={availableEras}
                themes={availableThemes}
                allThemes={themes}
                activeFiltersCount={activeFiltersCount}
                onClearFilters={handleClearFilters}
                filteredCount={filteredSaints.length}
                totalCount={saints.length}
              />

              <div className="flex justify-center mb-8">
                <ViewSwitcher view={view} onViewChange={setView} />
              </div>

              {filteredSaints.length === 0 ? (
                <div className="text-center py-16">
                  <p className="text-lg text-[#AAB0D6]">No masters found matching your criteria.</p>
                  <button
                    onClick={handleClearFilters}
                    className="mt-4 text-[#C8A75E] hover:text-[#E6D5A8] font-medium transition-colors"
                  >
                    Clear all filters
                  </button>
                </div>
              ) : (
                <>
                  {view === 'grid' && (
                    <div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2k:grid-cols-4 4k:grid-cols-5 gap-5 lg:gap-6">
                        {currentData.map((saint) => (
                          <SaintCard
                            key={saint.id}
                            saint={saint}
                            onClick={() => handleSaintClick(saint)}
                            allRegions={allRegions}
                          />
                        ))}
                      </div>
                      <div className="mt-8 mb-4 w-full flex flex-col xs:flex-row items-center justify-between gap-4">
                        <p className="text-base sm:text-lg text-[#AAB0D6]">
                          Pages: {page} / {totalPages}
                        </p>
                        <div className="flex gap-3">
                          <button
                            className={`min-h-[44px] px-4 py-2 rounded-lg border bg-[#C8A75E]/30 border-[#C8A75E] ${
                              page === 1 ? 'opacity-50 cursor-not-allowed' : ''
                            }`}
                            disabled={page === 1}
                            onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                          >
                            Previous
                          </button>
                          <button
                            className={`min-h-[44px] bg-[#C8A75E] px-4 py-2 text-black rounded-lg hover:bg-[#E6D5A8] ${
                              page === totalPages ? 'opacity-50 cursor-not-allowed' : ''
                            }`}
                            disabled={page === totalPages}
                            onClick={() => setPage((prev) => Math.min(prev + 1, totalPages))}
                          >
                            Next Page
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {view === 'timeline' && (
                    <SaintsTimeline
                      saints={filteredSaints}
                      onSaintClick={handleSaintClick}
                      eraBands={eras}
                      onEraClick={handleEraClick}
                    />
                  )}

                  {view === 'atlas' && (
                    <SaintsAtlas
                      saints={filteredSaints}
                      onSaintClick={handleSaintClick}
                      allRegions={allRegions}
                    />
                  )}
                </>
              )}
            </>
          )}
        </div>
      </section>

      <SaintDetailDrawer
        saint={selectedSaint}
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
      />
    </div>
  );
}
