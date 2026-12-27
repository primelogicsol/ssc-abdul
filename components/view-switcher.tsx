'use client';

import { Button } from '@/components/ui/button';
import { GitBranch, Clock, Sparkles, Globe, ListFilter } from 'lucide-react';

export type ExplorationMode = 'genealogy' | 'timeline' | 'orders' | 'atlas' | 'grid';

interface ViewSwitcherProps {
  view: ExplorationMode;
  onViewChange: (view: ExplorationMode) => void;
}

const MODES: { id: ExplorationMode; label: string; icon: typeof GitBranch }[] = [
  { id: 'genealogy', label: 'Spiritual Genealogy', icon: GitBranch },
  { id: 'timeline', label: 'Chronology', icon: Clock },
  { id: 'orders', label: 'Sufi Orders', icon: Sparkles },
  { id: 'atlas', label: 'Regions', icon: Globe },
  { id: 'grid', label: 'A–Z Index', icon: ListFilter },
];

export function ViewSwitcher({ view, onViewChange }: ViewSwitcherProps) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-1.5 glass-panel p-1.5 rounded-lg border border-[rgba(255,255,255,0.08)] w-fit max-w-full">
      {MODES.map(({ id, label, icon: Icon }) => (
        <Button
          key={id}
          variant={view === id ? 'default' : 'ghost'}
          size="sm"
          onClick={() => onViewChange(id)}
          className={
            view === id
              ? 'bg-[#C8A75E] text-[#0B0F2A] hover:bg-[#E6D5A8] font-semibold'
              : 'text-[#AAB0D6] hover:text-[#F5F3EE] hover:bg-[rgba(255,255,255,0.05)]'
          }
        >
          <Icon className="h-4 w-4 mr-1.5 shrink-0" />
          <span>{label}</span>
        </Button>
      ))}
    </div>
  );
}
