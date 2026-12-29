import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeCatalogGaps,
  buildStagePromptForGpt,
  makeRawGitHubUrl,
} from './curatorUtils.ts';
import type { Archetype, Persona, PromptItem, RegistryConcept } from '../types/fabric.ts';

const sampleArchetypes: Archetype[] = [
  {
    index: 1,
    id: 'akpt01',
    name: 'КПТ-психолог (Ж)',
    gender: 'f',
    subtitle: 'Тревога, выгорание',
    tags: ['КПТ'],
    tier: 'Tier 1',
    status: 'ready',
    brief: 'Бриф КПТ Ж',
    medium: '',
    note: '',
  },
  {
    index: 2,
    id: 'abiz01',
    name: 'Бизнес-психолог (М)',
    gender: 'm',
    subtitle: 'Карьера и выгорание',
    tags: ['Бизнес'],
    tier: 'Tier 1',
    status: 'ready',
    brief: 'Бриф Бизнес М',
    medium: 'Калькулятор нагрузки',
    note: '',
  },
  {
    index: 3,
    id: 'aart01',
    name: 'Арт-терапевт (Ж)',
    gender: 'f',
    subtitle: 'Творческая подача',
    tags: ['Арт'],
    tier: 'Ниша',
    status: 'ready',
    brief: 'Бриф Арт',
    medium: '',
    note: '',
  },
];

const sampleRegistry: RegistryConcept[] = [
  {
    id: 'r1',
    slug: 'kpt-demo',
    title: 'КПТ',
    tier: 'mini',
    status: 'draft',
    archetypeId: 'akpt01',
    personaId: 'per-f01',
    personaName: 'Марина Савина',
    mood: 'Строгое',
    specialty: 'Тревога',
    stage: '02',
    updatedAt: '2026-12-29',
    location: 'mini/drafts/kpt-demo/',
    notes: '',
  },
  {
    id: 'r2',
    slug: 'live-sold',
    title: 'Проданный концепт',
    tier: 'medium',
    status: 'sold',
    archetypeId: 'aart01',
    personaId: 'per-f02',
    personaName: 'Наталья Белова',
    mood: 'Тёплое',
    specialty: 'Отношения',
    stage: '07',
    updatedAt: '2026-12-29',
    location: 'publish/live-sold/',
    notes: '',
  },
];

const samplePersonas: Persona[] = [
  {
    id: 'per-f01',
    name: 'Марина Савина',
    gender: 'f',
    status: 'free',
    concept: '',
    photo: 'shared/photos/per-f01/',
    note: '',
  },
  {
    id: 'per-m01',
    name: 'Дмитрий Соколов',
    gender: 'm',
    status: 'free',
    concept: '',
    photo: 'shared/photos/per-m01/',
    note: '',
  },
];

const samplePrompts: PromptItem[] = [
  {
    id: 'p1',
    filename: '01-mini-vizitka.md',
    name: 'Сайт-визитка Mini',
    hint: '',
    category: 'mini',
    stage: 'Этап 2',
    targets: ['mini'],
    text: 'Собери одностраничник Mini.',
  },
  {
    id: 'p10',
    filename: '10-naming.md',
    name: 'Нейминг',
    hint: '',
    category: 'naming',
    stage: 'Этап 2',
    targets: ['mini', 'medium'],
    text: 'Придумай 5 названий.',
  },
  {
    id: 'p12',
    filename: '12-publish-prep.md',
    name: 'Подготовка к публикации',
    hint: '',
    category: 'naming',
    stage: 'Этап 7',
    targets: ['mini', 'medium'],
    text: 'Разложи на <slug>.html и assets/.',
  },
];

describe('makeRawGitHubUrl', () => {
  it('normalizes repo slug and file path into raw.githubusercontent.com URL', () => {
    assert.equal(
      makeRawGitHubUrl('https://github.com/reshetovan-sing2/concepts-fabric/', '/docs/workflow.md'),
      'https://raw.githubusercontent.com/reshetovan-sing2/concepts-fabric/main/docs/workflow.md'
    );
  });
});

describe('analyzeCatalogGaps', () => {
  it('prioritizes missing Tier 1 male concept when male count is low and excludes active mini drafts', () => {
    const summary = analyzeCatalogGaps(sampleArchetypes, sampleRegistry, samplePersonas);
    assert.equal(summary.draftMini, 1);
    assert.equal(summary.soldTotal, 1);
    assert.equal(summary.freePersonasFemale, 1);
    assert.equal(summary.freePersonasMale, 1);
    assert.equal(summary.recommendations[0]?.archetype.id, 'abiz01');
    assert.equal(summary.recommendations[0]?.suggestedPersona?.id, 'per-m01');
    // akpt01 already has an active mini draft, so it should not be recommended again
    assert.ok(!summary.recommendations.some((r) => r.archetype.id === 'akpt01'));
  });
});

describe('buildStagePromptForGpt', () => {
  it('generates a self-contained prompt with raw GitHub links, persona, brief, and stage instructions', () => {
    const text = buildStagePromptForGpt({
      repoSlug: 'reshetovan-sing2/concepts-fabric-curator',
      stageStep: '02',
      tier: 'mini',
      conceptSlug: 'tochka-opory',
      archetype: sampleArchetypes[1],
      persona: samplePersonas[1],
      prompts: samplePrompts,
      extraContext: 'Сделать спокойную графитово-песочную палитру.',
    });
    assert.match(text, /Дмитрий Соколов/);
    assert.match(text, /tochka-opory/);
    assert.match(text, /raw\.githubusercontent\.com\/reshetovan-sing2\/concepts-fabric-curator\/main\/prompts\/01-mini-vizitka\.md/);
    assert.match(text, /Собери одностраничник Mini\./);
    assert.match(text, /Придумай 5 названий\./);
    assert.match(text, /Сделать спокойную графитово-песочную палитру\./);
  });

  it('includes publish-prep instructions on stage 07', () => {
    const text = buildStagePromptForGpt({
      repoSlug: 'charisecarson/concepts-fabric',
      stageStep: '07',
      tier: 'mini',
      conceptSlug: 'tochka-opory',
      archetype: sampleArchetypes[1],
      persona: samplePersonas[1],
      prompts: samplePrompts,
    });
    assert.match(text, /Этап 7 · Подготовка к публикации/);
    assert.match(text, /Разложи на <slug>\.html/);
  });

  it('adds site reference rules, mood reference rules, and no-photo slot instructions', () => {
    const sitePrompt = buildStagePromptForGpt({
      repoSlug: 'charisecarson/concepts-fabric',
      stageStep: '02',
      tier: 'mini',
      conceptSlug: 'mini-kpt02',
      archetype: sampleArchetypes[1],
      persona: samplePersonas[1],
      prompts: samplePrompts,
      referenceMode: 'site',
      referenceNote: 'Взять только композицию первого экрана и типографику',
      photoMode: 'slot',
    });
    assert.match(sitePrompt, /скриншот сайта/);
    assert.match(sitePrompt, /Взять только композицию первого экрана/);
    assert.match(sitePrompt, /нейтральный слот под портрет/);
    assert.match(sitePrompt, /2–4 проверенных читаемых кириллических пар/);
    assert.match(sitePrompt, /иллюстрации\/мелкую графику/);

    const moodPrompt = buildStagePromptForGpt({
      repoSlug: 'charisecarson/concepts-fabric',
      stageStep: '02',
      tier: 'mini',
      conceptSlug: 'mini-kpt02',
      archetype: sampleArchetypes[1],
      persona: samplePersonas[1],
      prompts: samplePrompts,
      referenceMode: 'mood',
      referenceNote: 'Тёплая акварельная фактура и мягкий свет',
    });
    assert.match(moodPrompt, /картинка \/ арт \/ деталь интерфейса/);
    assert.match(moodPrompt, /Тёплая акварельная фактура/);
  });
});
