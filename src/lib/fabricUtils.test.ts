import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCombinedMiniPrompt,
  filterArchetypes,
  filterFiles,
  filterPrompts,
  formatBytes,
  isValidZipBuffer,
  pluralizeFiles,
} from './fabricUtils';
import type { Archetype, FileEntry, PromptItem } from '../types/fabric';

const sampleArchetypes: Archetype[] = [
  {
    index: 1,
    id: 'akpt01',
    name: '1. КПТ, тревога и сон (Ж)',
    gender: 'f',
    subtitle: 'Женщина, 33–38 · онлайн',
    tags: ['Доказательный', 'КПТ', 'Tier 1'],
    tier: 'Tier 1',
    status: 'free',
    brief: 'Типаж: Доказательный КПТ-психолог (тревога, бессонница).',
    medium: 'Блог о тревоге.',
    note: 'Лидер спроса.',
  },
  {
    index: 2,
    id: 'abiz01',
    name: '7. Бизнес-психолог и коуч (М)',
    gender: 'm',
    subtitle: 'Мужчина, 38–46 · Москва + онлайн',
    tags: ['Бизнес', 'Мужчина', 'Tier 1'],
    tier: 'Tier 1',
    status: 'free',
    brief: 'Типаж: Бизнес-психолог и коуч для фаундеров.',
    medium: 'B2B-трек.',
    note: 'Высокий чек.',
  },
  {
    index: 3,
    id: 'arpp01',
    name: '28. РПП и образ тела (Ж)',
    gender: 'f',
    subtitle: 'Женщина, 29–40 · онлайн',
    tags: ['РПП', 'Ниша'],
    tier: 'Ниша',
    status: 'free',
    brief: 'Типаж: Психолог по РПП.',
    medium: 'Блог о теле.',
    note: 'Самостоятельная ниша.',
  },
];

const samplePrompts: PromptItem[] = [
  {
    id: 'pmini03',
    filename: '01-mini-vizitka.md',
    name: 'Промт для визитки (Мини)',
    hint: 'Компактная визитка',
    category: 'mini',
    stage: 'Старт Mini',
    targets: ['mini'],
    text: 'Сделай одностраничную визитку.',
  },
  {
    id: 'pimp002',
    filename: '03-improve-polish.md',
    name: 'Промт на улучшение',
    hint: 'Полировка',
    category: 'polish',
    stage: 'Полировка',
    targets: ['mini', 'medium'],
    text: 'Доведи до уровня студии.',
  },
  {
    id: 'pl7ruwx1r4i',
    filename: '05-photo-portrait.md',
    name: 'Портрет для первого экрана',
    hint: 'Портрет',
    category: 'photo',
    stage: 'Фото',
    targets: ['mini', 'medium'],
    text: 'Сгенерируй портрет.',
  },
];

const sampleFiles: FileEntry[] = [
  { path: 'AGENTS.md', folder: '(корень)', size: 3200 },
  { path: 'catalog/archetypes.md', folder: 'catalog', size: 48000 },
  { path: 'prompts/01-mini-vizitka.md', folder: 'prompts', size: 5100 },
];

test('formatBytes formats bytes, KB, and MB cleanly', () => {
  assert.equal(formatBytes(512), '512 Б');
  assert.equal(formatBytes(2048), '2.0 КБ');
  assert.equal(formatBytes(15 * 1024 * 1024), '15.00 МБ');
  assert.equal(formatBytes(-5), '0 Б');
});

test('filterArchetypes filters by tier, gender, and Russian query', () => {
  assert.equal(
    filterArchetypes(sampleArchetypes, { query: '', tier: 'Tier 1', gender: 'all' }).length,
    2
  );
  assert.equal(
    filterArchetypes(sampleArchetypes, { query: '', tier: 'Tier 1', gender: 'm' }).length,
    1
  );
  const kpt = filterArchetypes(sampleArchetypes, {
    query: 'тревог',
    tier: 'all',
    gender: 'all',
  });
  assert.equal(kpt.length, 1);
  assert.equal(kpt[0].id, 'akpt01');
});

test('filterPrompts groups polish and naming together', () => {
  assert.equal(filterPrompts(samplePrompts, 'all').length, 3);
  assert.equal(filterPrompts(samplePrompts, 'mini').length, 1);
  assert.equal(filterPrompts(samplePrompts, 'polish-naming').length, 1);
  assert.equal(filterPrompts(samplePrompts, 'photo').length, 1);
});

test('filterFiles narrows by folder and case-insensitive substring', () => {
  assert.equal(filterFiles(sampleFiles, 'all', '').length, 3);
  assert.equal(filterFiles(sampleFiles, 'catalog', '').length, 1);
  assert.equal(filterFiles(sampleFiles, 'all', 'MINI').length, 1);
});

test('buildCombinedMiniPrompt appends archetype heading and brief cleanly', () => {
  const combined = buildCombinedMiniPrompt('Базовый промпт Mini', sampleArchetypes[0]);
  assert.ok(combined.includes('Базовый промпт Mini'));
  assert.ok(combined.includes('1. КПТ, тревога и сон (Ж) (akpt01)'));
  assert.ok(combined.includes('Доказательный КПТ-психолог'));
});

test('pluralizeFiles uses Russian grammar rules', () => {
  assert.equal(pluralizeFiles(1), '1 файл');
  assert.equal(pluralizeFiles(304), '304 файла');
  assert.equal(pluralizeFiles(14), '14 файлов');
  assert.equal(pluralizeFiles(25), '25 файлов');
});

test('isValidZipBuffer accepts PK header and rejects HTML or truncated data', () => {
  const valid = new Uint8Array(64);
  valid.set([0x50, 0x4b, 0x03, 0x04]);
  assert.equal(isValidZipBuffer(valid, 60), true);
  assert.equal(isValidZipBuffer(valid, 100), false);

  const html = new TextEncoder().encode('<!doctype html><html><body>Login</body></html>');
  assert.equal(isValidZipBuffer(html, 10), false);
});
