export interface FabricStats {
  totalFiles: number;
  uncompressedBytes: number;
  zipBytes: number;
  archetypesCount: number;
  promptsCount: number;
  liveMediumCount: number;
  localMiniExperimentsCount: number;
}

export interface FolderSummary {
  folder: string;
  description: string;
  files: number;
  bytes: number;
}

export interface FileEntry {
  path: string;
  folder: string;
  size: number;
}

export interface Archetype {
  index: number;
  id: string;
  name: string;
  gender: 'f' | 'm';
  subtitle: string;
  tags: string[];
  tier: 'Tier 1' | 'Tier 2' | 'Ниша';
  status: string;
  brief: string;
  medium: string;
  note: string;
}

export interface PromptItem {
  id: string;
  filename: string;
  name: string;
  hint: string;
  category: string;
  stage: string;
  targets: string[];
  text: string;
}

export interface OfficeExperiment {
  id: string;
  archetypeId: string;
  name: string;
  kind: string;
  status: string;
  date: string;
  note: string;
  chatUrl: string;
  onGitHub: boolean;
}

export interface LiveConcept {
  slug: string;
  title: string;
  interactive: string;
  tier: string;
  archetype: string;
}

export interface MigrationRow {
  source: string;
  included: string;
  excluded: string;
}

export interface Persona {
  id: string;
  name: string;
  gender: 'f' | 'm';
  status: 'used_live' | 'used_draft' | 'reserved' | 'free';
  concept: string;
  photo: string;
  note: string;
}

export interface WorkflowStage {
  step: string;
  title: string;
  output: string;
  ref: string;
}

export type ConceptStatus = 'idea' | 'draft' | 'ready' | 'published' | 'sold';

export interface RegistryConcept {
  id: string;
  slug: string;
  title: string;
  tier: 'mini' | 'medium';
  status: ConceptStatus;
  archetypeId: string;
  personaId: string;
  personaName: string;
  mood: string;
  specialty: string;
  stage: string;
  updatedAt: string;
  location: string;
  notes: string;
}

export interface RetrospectiveEntry {
  id: string;
  date: string;
  stage: string;
  concept: string;
  worked: string;
  issue: string;
  action: string;
}

export interface FabricData {
  repoName: string;
  zipUrl: string;
  zipFileName: string;
  stats: FabricStats;
  folders: FolderSummary[];
  files: FileEntry[];
  archetypes: Archetype[];
  prompts: PromptItem[];
  personas: Persona[];
  workflowStages: WorkflowStage[];
  registry: RegistryConcept[];
  retrospective: RetrospectiveEntry[];
  officeItems: OfficeExperiment[];
  liveConcepts: LiveConcept[];
  migrationAudit: MigrationRow[];
}

export type ActiveTab =
  | 'curator'
  | 'map'
  | 'registry'
  | 'archetypes'
  | 'personas'
  | 'prompts';
