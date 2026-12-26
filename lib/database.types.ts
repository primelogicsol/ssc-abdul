export interface ConnectedModuleRef {
  label: string;
  href: string;
}

export interface Saint {
  id: string;
  archive_id?: string | null;
  name: string;
  slug: string;
  original_script_name?: string | null;
  alternate_names?: string[];
  honorific_title?: string | null;
  historical_classification?: string | null;
  transmission_role_label?: string | null;
  birth_year?: number | null;
  death_year?: number | null;
  birth_year_approx?: boolean;
  death_year_approx?: boolean;
  chronology_note?: string | null;
  short_summary?: string | null;
  biography?: string | null;
  region?: string | null;
  region_id?: string | null;
  historical_period_id?: string | null;
  birth_place?: string | null;
  residence_centers?: string[];
  teaching_centers?: string[];
  burial_location?: string | null;
  era?: string | null;
  is_founder?: boolean;
  doctrinal_concepts?: string[];
  transmission_notes?: string[];
  civilizational_impacts?: string[];
  primary_sources_brief?: string[];
  connected_modules?: ConnectedModuleRef[];
  verification_status?: string | null;
  has_dossier?: boolean;
  image_url?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface Lineage {
  id: string;
  name: string;
  slug?: string;
  description?: string | null;
  lineage_type?: string | null;
  group_label?: string | null;
  founder_name?: string | null;
  founded_period?: string | null;
  origin_region?: string | null;
  parent_id?: string | null;
  parent_lineage_id?: string | null;
  level?: number;
  display_order?: number;
  founded_year?: number | null;
  role?: string | null;
  affiliation_note?: string | null;
  is_disputed?: boolean;
  created_at?: string;
}

export interface Theme {
  id: string;
  name: string;
  slug?: string;
  description?: string | null;
  category?: string | null;
  display_order?: number;
  color?: string | null;
}

export interface SaintWithRelations extends Saint {
  lineages?: Lineage[];
  themes?: Theme[];
  roles?: string[];
}
