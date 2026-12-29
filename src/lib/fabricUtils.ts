import type { Archetype, FileEntry, PromptItem } from '../types/fabric';

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) {
    return '0 Б';
  }
  if (bytes < 1024) {
    return `${bytes} Б`;
  }
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} КБ`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} МБ`;
}

export function pluralizeFiles(count: number): string {
  const mod100 = Math.abs(count) % 100;
  const mod10 = mod100 % 10;
  if (mod100 >= 11 && mod100 <= 19) {
    return `${count} файлов`;
  }
  if (mod10 === 1) {
    return `${count} файл`;
  }
  if (mod10 >= 2 && mod10 <= 4) {
    return `${count} файла`;
  }
  return `${count} файлов`;
}

export interface ArchetypeFilterOptions {
  query: string;
  tier: 'all' | 'Tier 1' | 'Tier 2' | 'Ниша';
  gender: 'all' | 'f' | 'm';
}

export function filterArchetypes(
  archetypes: Archetype[],
  opts: ArchetypeFilterOptions
): Archetype[] {
  const q = opts.query.trim().toLowerCase();
  return archetypes.filter((a) => {
    if (opts.tier !== 'all' && a.tier !== opts.tier) {
      return false;
    }
    if (opts.gender !== 'all' && a.gender !== opts.gender) {
      return false;
    }
    if (!q) {
      return true;
    }
    const haystack = [
      a.id,
      a.name,
      a.subtitle,
      a.tags.join(' '),
      a.brief,
      a.note,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });
}

export function filterPrompts(
  prompts: PromptItem[],
  category: 'all' | 'mini' | 'medium' | 'photo' | 'polish-naming'
): PromptItem[] {
  if (category === 'all') {
    return prompts;
  }
  if (category === 'polish-naming') {
    return prompts.filter(
      (p) => p.category === 'polish' || p.category === 'naming'
    );
  }
  return prompts.filter((p) => p.category === category);
}

export function filterFiles(
  files: FileEntry[],
  folder: string,
  query: string
): FileEntry[] {
  const q = query.trim().toLowerCase();
  return files.filter((f) => {
    if (folder !== 'all' && f.folder !== folder) {
      return false;
    }
    if (!q) {
      return true;
    }
    return f.path.toLowerCase().includes(q);
  });
}

export function buildCombinedMiniPrompt(
  miniPromptText: string,
  archetype: Archetype
): string {
  return [
    miniPromptText.trim(),
    '',
    '---',
    '',
    `## Выбранный типаж: ${archetype.name} (${archetype.id})`,
    '',
    archetype.brief.trim(),
  ].join('\n');
}

export function isValidZipBuffer(
  bytes: Uint8Array,
  expectedMinBytes = 22
): boolean {
  if (bytes.byteLength < expectedMinBytes || bytes.byteLength < 4) {
    return false;
  }
  return (
    bytes[0] === 0x50 &&
    bytes[1] === 0x4b &&
    bytes[2] === 0x03 &&
    bytes[3] === 0x04
  );
}
