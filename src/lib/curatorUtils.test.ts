import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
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
    brief: 'Бриф КПТ М: мужчина, 32–42 года, Москва и онлайн.',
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
    id: 'p0',
    filename: '05-photo-portrait.md',
    name: 'Фото портрет',
    hint: '',
    category: 'photo',
    stage: 'Фото',
    targets: ['mini', 'medium'],
    text: 'Сделай портрет 4:5.\n\nОписание типажа:\n[ВСТАВЬТЕ ТЕКСТ ТИПАЖА СЮДА]',
  },
  {
    id: 'p2',
    filename: '10-naming.md',
    name: 'Нейминг',
    hint: '',
    category: 'polish-naming',
    stage: 'Нейминг',
    targets: ['mini', 'medium'],
    text: 'Инструкция нейминга',
  },
  {
    id: 'p3',
    filename: '12-publish-prep.md',
    name: 'Подготовка к публикации',
    hint: '',
    category: 'polish-naming',
    stage: 'Публикация',
    targets: ['mini', 'medium'],
    text: 'Инструкция публикации',
  },
  {
    id: 'p4',
    filename: '03-improve-polish.md',
    name: 'Хирургическое улучшение',
    hint: '',
    category: 'polish-naming',
    stage: 'Улучшение',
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
    assert.ok(FONT_PAIRS.some((f) => f.id === a1.fontPairId));
    assert.notEqual(a1.heroLayoutId, a2.heroLayoutId);
  });
});

describe('buildStagePromptForGpt', () => {
  it('keeps ALL generated prompts free of GitHub raw links, internal IDs, and unhydrated placeholders', () => {
    const stages = ['01', '01-photo', '02', '02b', '03', '04', '05', '06', '07'];
    for (const stageStep of stages) {
      const prompt = buildStagePromptForGpt({
        stageStep,
        tier: 'mini',
        conceptSlug: 'mini-kpt02',
        archetype: mockArchetypes[1],
        persona: mockPersonas[1],
        prompts: mockPrompts,
      });

      assert.ok(
        !prompt.includes('raw.githubusercontent.com'),
        `Stage ${stageStep} must not include external GitHub raw links`
      );
      assert.ok(
        !prompt.includes('[ВСТАВЬТЕ'),
        `Stage ${stageStep} must not leave manual placeholders`
      );
      assert.ok(
        !prompt.includes('per-m01') && !prompt.includes('akpt02'),
        `Stage ${stageStep} must not leak internal catalog IDs`
      );
    }
  });

  it('generates clean visual-only photo prompt without reviews, intonation, or rubles', () => {
    const richArchetype: Archetype = {
      ...mockArchetypes[1],
      brief:
        'Типаж: КПТ и ACT-психолог. Мужчина, 32–42 года, Москва и онлайн, сессия 5 500 ₽. Отзывы: без отзывов клиентов. Интонация: структурная и спокойная. Характер фото: спокойный портрет у окна в мягком трикотаже.',
    };
    const prompt = buildStagePromptForGpt({
      stageStep: '01-photo',
      tier: 'mini',
      conceptSlug: 'mini-kpt02',
      archetype: richArchetype,
      persona: mockPersonas[1],
      prompts: mockPrompts,
    });
    assert.ok(prompt.includes('32–42'));
    assert.ok(prompt.includes('спокойный портрет у окна в мягком трикотаже'));
    assert.ok(!/отзыв/i.test(prompt), 'Photo prompt must not mention reviews');
    assert.ok(!/интонац/i.test(prompt), 'Photo prompt must not mention text intonation');
    assert.ok(!/рубл|₽/i.test(prompt), 'Photo prompt must not mention rubles/prices');
    assert.ok(!/юрлиц/i.test(prompt), 'Photo prompt must not mention legal entities');
  });

  it('forbids placeholder notes like "заменить на реальные" and requests downloadable .md on stage 01', () => {
    const prompt = buildStagePromptForGpt({
      stageStep: '01',
      tier: 'mini',
      conceptSlug: 'mini-kpt02',
      archetype: mockArchetypes[1],
      persona: mockPersonas[1],
      prompts: mockPrompts,
    });
    assert.ok(prompt.includes('content-matrix.md'));
    assert.ok(prompt.includes('заменить на реальные контакты'));
  });

  it('generates a compact XML stage 02 prompt in matrix mode without visual_reference=none or duplicate archetype brief', () => {
    const prompt = buildStagePromptForGpt({
      stageStep: '02',
      tier: 'mini',
      conceptSlug: 'mini-kpt02',
      archetype: mockArchetypes[1],
      persona: mockPersonas[1],
      prompts: mockPrompts,
      heroLayoutId: 'portrait-left',
      fontPairId: 'prata-manrope',
      referenceMode: 'none',
      contentSourceMode: 'matrix',
    });

    assert.ok(prompt.length < 4600, `Expected compact prompt < 4600 chars, got ${prompt.length}`);
    assert.ok(prompt.includes('<priority_order>'));
    assert.ok(prompt.includes('<art_direction>'));
    assert.ok(prompt.includes('<ban_to_replace>'));
    assert.ok(prompt.includes('<technical_contract>'));
    assert.ok(
      !/#[0-9a-f]{6}/i.test(prompt),
      'Stage 02 must not hardcode fixed hex color palettes'
    );
    assert.ok(prompt.includes('подбери собственную сложную матовую палитру'));
    assert.ok(prompt.includes('Prata'));
    assert.ok(prompt.includes('content-matrix.md'));
    assert.ok(
      !prompt.includes('<visual_reference'),
      'Must omit <visual_reference> completely when referenceMode is none'
    );
    assert.ok(
      !prompt.includes('Бриф специалиста:') && !prompt.includes('Бриф КПТ М:'),
      'Must not duplicate generic archetype brief when content matrix is attached'
    );
    assert.ok(!prompt.includes('mini-kpt02'), 'Stage 02 should not include internal slug');
  });

  it('includes archetype brief on stage 02 only when contentSourceMode is brief', () => {
    const prompt = buildStagePromptForGpt({
      stageStep: '02',
      tier: 'mini',
      conceptSlug: 'mini-kpt02',
      archetype: mockArchetypes[1],
      persona: mockPersonas[1],
      prompts: mockPrompts,
      contentSourceMode: 'brief',
      fontPairId: 'golos-ibm',
    });

    assert.ok(prompt.includes('Бриф специалиста:'));
    assert.ok(prompt.includes('Бриф КПТ М:'));
    assert.ok(prompt.includes('Дмитрий Карпов'));
    assert.ok(
      !prompt.includes('нумерация разделов'),
      'Font pair spec must not contradict ban on section numbering'
    );
  });

  it('includes 2-step deconstruction protocol for site references, translation for mood, and slot mode', () => {
    const sitePrompt = buildStagePromptForGpt({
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
    assert.ok(sitePrompt.includes('на основе приложенного референса'));
    assert.ok(sitePrompt.includes('нейтральный слот'));

    const moodPrompt = buildStagePromptForGpt({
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
  });

  it('includes slug only on publish-prep stage 07', () => {
    const s7 = buildStagePromptForGpt({
      stageStep: '07',
      tier: 'mini',
      conceptSlug: 'mini-kpt02',
      archetype: mockArchetypes[1],
      persona: mockPersonas[1],
      prompts: mockPrompts,
    });
    assert.ok(s7.includes('mini-kpt02.html'));
    assert.ok(s7.includes('Инструкция публикации'));
  });
});
