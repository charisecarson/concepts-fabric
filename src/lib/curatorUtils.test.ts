import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  COLOR_CLIMATES,
  FONT_PAIRS,
  HERO_LAYOUTS,
  analyzeCatalogGaps,
  buildStagePromptForGpt,
  makeRawGitHubUrl,
  pickDesignAxesForArchetype,
} from './curatorUtils';
import type { Archetype, Persona, PromptItem, RegistryConcept } from '../types/fabric';

const mockArchetypes: Archetype[] = [
  {
    index: 1,
    id: 'akpt01',
    name: '1. КПТ, тревога и сон (Ж)',
    gender: 'f',
    subtitle: 'Женщина, 30–39',
    tags: ['Tier 1'],
    tier: 'Tier 1',
    status: 'live',
    brief: 'Бриф КПТ Ж',
    medium: '',
    note: '',
  },
  {
    index: 2,
    id: 'akpt02',
    name: '2. КПТ и ACT, стресс (М)',
    gender: 'm',
    subtitle: 'Мужчина, 32–42',
    tags: ['Tier 1'],
    tier: 'Tier 1',
    status: '',
    brief: 'Бриф КПТ М',
    medium: '',
    note: '',
  },
];

const mockPersonas: Persona[] = [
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
    name: 'Дмитрий Карпов',
    gender: 'm',
    status: 'free',
    concept: '',
    photo: 'shared/photos/per-m01/',
    note: '',
  },
];

const mockRegistry: RegistryConcept[] = [
  {
    id: 'live-01',
    slug: 'tochka-opory',
    title: 'Точка опоры',
    tier: 'medium',
    status: 'published',
    archetypeId: 'akpt01',
    personaId: 'used-live-01',
    personaName: 'Вера Орлова',
    mood: 'Спокойный',
    specialty: 'КПТ',
    stage: '07. Опубликован',
    updatedAt: '2026-10-15',
    location: 'https://psy.greendiz.ru/',
    notes: '',
  },
];

const mockPrompts: PromptItem[] = [
  {
    id: 'p1',
    filename: '01-mini-vizitka.md',
    name: 'Визитка Mini',
    hint: '',
    category: 'mini',
    stage: 'Этап 2',
    targets: ['mini'],
    text: 'Инструкция визитки Mini',
  },
  {
    id: 'p2',
    filename: '10-naming.md',
    name: 'Нейминг',
    hint: '',
    category: 'polish-naming',
    stage: 'Этап 2б',
    targets: ['mini', 'medium'],
    text: 'Инструкция нейминга',
  },
  {
    id: 'p3',
    filename: '12-publish-prep.md',
    name: 'Подготовка к публикации',
    hint: '',
    category: 'polish-naming',
    stage: 'Этап 7',
    targets: ['mini', 'medium'],
    text: 'Инструкция публикации',
  },
  {
    id: 'p4',
    filename: '03-improve-polish.md',
    name: 'Хирургическое улучшение',
    hint: '',
    category: 'polish-naming',
    stage: 'Этап 3',
    targets: ['mini', 'medium'],
    text: 'Правило неприкосновенности и 3–5 дефектов',
  },
];

describe('makeRawGitHubUrl', () => {
  it('normalizes repo slug and file path into raw.githubusercontent.com URL', () => {
    const url = makeRawGitHubUrl('https://github.com/charisecarson/concepts-fabric/', '/AGENTS.md');
    assert.equal(
      url,
      'https://raw.githubusercontent.com/charisecarson/concepts-fabric/main/AGENTS.md'
    );
  });
});

describe('analyzeCatalogGaps', () => {
  it('prioritizes missing Tier 1 male concept when male count is low and excludes active mini drafts', () => {
    const gaps = analyzeCatalogGaps(mockArchetypes, mockRegistry, mockPersonas);
    assert.equal(gaps.publishedMedium, 1);
    assert.equal(gaps.publishedMini, 0);
    assert.equal(gaps.recommendations[0].archetype.id, 'akpt02');
    assert.equal(gaps.recommendations[0].suggestedPersona?.name, 'Дмитрий Карпов');
  });
});

describe('pickDesignAxesForArchetype', () => {
  it('returns valid distinct axes from the curated lists', () => {
    const a1 = pickDesignAxesForArchetype(1);
    const a2 = pickDesignAxesForArchetype(2);
    assert.ok(HERO_LAYOUTS.some((h) => h.id === a1.heroLayoutId));
    assert.ok(COLOR_CLIMATES.some((c) => c.id === a1.colorClimateId));
    assert.ok(FONT_PAIRS.some((f) => f.id === a1.fontPairId));
    assert.notEqual(a1.heroLayoutId, a2.heroLayoutId);
  });
});

describe('buildStagePromptForGpt', () => {
  it('generates a compact XML stage 02 prompt under 5500 chars with axes, CSS tokens, and Ban -> Replace', () => {
    const prompt = buildStagePromptForGpt({
      repoSlug: 'charisecarson/concepts-fabric',
      stageStep: '02',
      tier: 'mini',
      conceptSlug: 'mini-kpt02',
      archetype: mockArchetypes[1],
      persona: mockPersonas[1],
      prompts: mockPrompts,
      heroLayoutId: 'portrait-left',
      colorClimateId: 'paper-cobalt',
      fontPairId: 'prata-manrope',
      extraContext: 'Светлая графика',
    });

    assert.ok(prompt.length < 5500, `Expected compact prompt < 5500 chars, got ${prompt.length}`);
    assert.ok(prompt.includes('<priority_order>'));
    assert.ok(prompt.includes('<art_direction>'));
    assert.ok(prompt.includes('<ban_to_replace>'));
    assert.ok(prompt.includes('<technical_contract>'));
    assert.ok(prompt.includes('--accent: #1d428a'));
    assert.ok(prompt.includes('Prata'));
    assert.ok(prompt.includes('Дмитрий Карпов'));
    assert.ok(prompt.includes('https://raw.githubusercontent.com/charisecarson/concepts-fabric/main/AGENTS.md'));
    assert.ok(!prompt.includes('Инструкция нейминга'), 'Naming should be decoupled from Stage 02');
  });

  it('generates separate stage 02b naming prompt cleanly', () => {
    const prompt = buildStagePromptForGpt({
      repoSlug: 'charisecarson/concepts-fabric',
      stageStep: '02b',
      tier: 'mini',
      conceptSlug: 'mini-kpt02',
      archetype: mockArchetypes[1],
      persona: mockPersonas[1],
      prompts: mockPrompts,
    });
    assert.ok(prompt.includes('Инструкция нейминга'));
  });

  it('includes 2-step deconstruction protocol for site references, translation for mood, and slot mode', () => {
    const sitePrompt = buildStagePromptForGpt({
      repoSlug: 'charisecarson/concepts-fabric',
      stageStep: '02',
      tier: 'mini',
      conceptSlug: 'mini-kpt02',
      archetype: mockArchetypes[1],
      persona: mockPersonas[1],
      prompts: mockPrompts,
      referenceMode: 'site',
      referenceNote: 'взять сетку первого экрана',
      photoMode: 'slot',
    });
    assert.ok(sitePrompt.includes('<visual_reference type="site_screenshot">'));
    assert.ok(sitePrompt.includes('5 абстрактных принципов'));
    assert.ok(sitePrompt.includes('взять сетку первого экрана'));
    assert.ok(sitePrompt.includes('нейтральный слот'));

    const moodPrompt = buildStagePromptForGpt({
      repoSlug: 'charisecarson/concepts-fabric',
      stageStep: '02',
      tier: 'mini',
      conceptSlug: 'mini-kpt02',
      archetype: mockArchetypes[1],
      persona: mockPersonas[1],
      prompts: mockPrompts,
      referenceMode: 'mood',
      referenceNote: 'перенести палитру рисунка',
    });
    assert.ok(moodPrompt.includes('<visual_reference type="mood_art">'));
    assert.ok(moodPrompt.includes('таблицу перевода'));
    assert.ok(moodPrompt.includes('перенести палитру рисунка'));
  });

  it('includes surgical screenshot reminder on stage 03 and publish-prep on stage 07', () => {
    const s3 = buildStagePromptForGpt({
      repoSlug: 'charisecarson/concepts-fabric',
      stageStep: '03',
      tier: 'mini',
      conceptSlug: 'mini-kpt02',
      archetype: mockArchetypes[1],
      persona: mockPersonas[1],
      prompts: mockPrompts,
    });
    assert.ok(s3.includes('отдельно Hero 1440px'));
    assert.ok(s3.includes('Правило неприкосновенности'));

    const s7 = buildStagePromptForGpt({
      repoSlug: 'charisecarson/concepts-fabric',
      stageStep: '07',
      tier: 'mini',
      conceptSlug: 'mini-kpt02',
      archetype: mockArchetypes[1],
      persona: mockPersonas[1],
      prompts: mockPrompts,
    });
    assert.ok(s7.includes('Инструкция публикации'));
  });
});
