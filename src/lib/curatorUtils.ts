import type {
  Archetype,
  Persona,
  PromptItem,
  RegistryConcept,
} from '../types/fabric';

export type ReferenceMode = 'none' | 'site' | 'mood';
export type PhotoMode = 'attach' | 'slot';

export interface GapRecommendation {
  archetype: Archetype;
  suggestedPersona: Persona | null;
  targetTier: 'mini' | 'medium';
  reason: string;
  priorityScore: number;
}

export interface CatalogGapSummary {
  publishedMini: number;
  publishedMedium: number;
  soldTotal: number;
  readyTotal: number;
  draftMini: number;
  draftMedium: number;
  freePersonasFemale: number;
  freePersonasMale: number;
  recommendations: GapRecommendation[];
}

export interface StagePromptInput {
  repoSlug: string;
  branch?: string;
  stageStep: string;
  tier: 'mini' | 'medium';
  conceptSlug: string;
  archetype: Archetype;
  persona: Persona | null;
  prompts: PromptItem[];
  referenceMode?: ReferenceMode;
  referenceNote?: string;
  photoMode?: PhotoMode;
  extraContext?: string;
}

const STAGE_FILES_MAP: Record<string, { label: string; promptFiles: string[]; refPaths: string[] }> = {
  '01': {
    label: 'Этап 1 · Персонаж, фото и дизайн-оси',
    promptFiles: ['05-photo-portrait.md', '06-photo-second-frame.md', '07-photo-cabinet.md'],
    refPaths: [
      'docs/workflow.md',
      'catalog/personas.md',
      'shared/style-library/palettes.md',
      'shared/style-library/typography.md',
    ],
  },
  '02': {
    label: 'Этап 2 · Черновик + нейминг',
    promptFiles: ['01-mini-vizitka.md', '10-naming.md'],
    refPaths: [
      'AGENTS.md',
      'docs/workflow.md',
      'shared/style-library/anti-ai-checklist.md',
      'shared/style-library/palettes.md',
      'shared/style-library/typography.md',
      'mini/block-catalog.md',
    ],
  },
  '03': {
    label: 'Этап 3 · Улучшение дизайна',
    promptFiles: ['03-improve-polish.md'],
    refPaths: [
      'docs/workflow.md',
      'shared/style-library/anti-ai-checklist.md',
      'shared/style-library/surfaces-and-patterns.md',
    ],
  },
  '04': {
    label: 'Этап 4 · Полировка контента и деталей',
    promptFiles: ['03-improve-polish.md'],
    refPaths: [
      'AGENTS.md',
      'docs/workflow.md',
      'shared/style-library/typography.md',
      'docs/retrospective.md',
    ],
  },
  '05': {
    label: 'Этап 5 · Автопроверка и совместимость',
    promptFiles: [],
    refPaths: [
      'docs/workflow.md',
      'shared/tools/check_site.py',
      'shared/tools/check-site.js',
    ],
  },
  '06': {
    label: 'Этап 6 · Обложка для каталога',
    promptFiles: ['11-cover.md'],
    refPaths: ['docs/workflow.md', 'catalog/matrix.md'],
  },
  '07': {
    label: 'Этап 7 · Подготовка к публикации (хостинг + описание + мета-поля)',
    promptFiles: ['12-publish-prep.md'],
    refPaths: ['docs/workflow.md', 'publish/README.md', 'catalog/registry.md'],
  },
};

export function makeRawGitHubUrl(
  repoSlug: string,
  filePath: string,
  branch = 'main'
): string {
  const cleanSlug = repoSlug.trim().replace(/^https?:\/\/github\.com\//i, '').replace(/\/+$/, '');
  const cleanPath = filePath.replace(/^\/+/, '');
  return `https://raw.githubusercontent.com/${cleanSlug || 'charisecarson/concepts-fabric'}/${branch}/${cleanPath}`;
}

export function suggestSlugFromArchetype(archetype: Archetype): string {
  const base = archetype.id.replace(/^a/, '').toLowerCase();
  return `mini-${base}`;
}

export function analyzeCatalogGaps(
  archetypes: Archetype[],
  registry: RegistryConcept[],
  personas: Persona[]
): CatalogGapSummary {
  const publishedMini = registry.filter(
    (c) => c.tier === 'mini' && c.status === 'published'
  ).length;
  const publishedMedium = registry.filter(
    (c) => c.tier === 'medium' && c.status === 'published'
  ).length;
  const soldTotal = registry.filter((c) => c.status === 'sold').length;
  const readyTotal = registry.filter((c) => c.status === 'ready').length;
  const draftMini = registry.filter(
    (c) => c.tier === 'mini' && (c.status === 'draft' || c.status === 'idea')
  ).length;
  const draftMedium = registry.filter(
    (c) => c.tier === 'medium' && (c.status === 'draft' || c.status === 'idea')
  ).length;

  const freeFemale = personas.filter((p) => p.status === 'free' && p.gender === 'f');
  const freeMale = personas.filter((p) => p.status === 'free' && p.gender === 'm');

  const usedArchetypeMini = new Set(
    registry
      .filter((c) => c.tier === 'mini' && c.status !== 'sold')
      .map((c) => c.archetypeId)
  );
  const publishedArchetypes = new Set(
    registry
      .filter((c) => c.status === 'published')
      .map((c) => c.archetypeId)
  );

  const archetypeById = new Map(archetypes.map((a) => [a.id, a]));
  const publishedMaleCount = registry.filter((c) => {
    if (c.status !== 'published') return false;
    return archetypeById.get(c.archetypeId)?.gender === 'm';
  }).length;

  const scored: GapRecommendation[] = [];
  let femaleCursor = 0;
  let maleCursor = 0;

  for (const arch of archetypes) {
    const hasMini = usedArchetypeMini.has(arch.id);
    const hasLive = publishedArchetypes.has(arch.id);
    if (hasMini) continue;

    let score = 0;
    const reasons: string[] = [];

    if (arch.tier === 'Tier 1') {
      score += 50;
      reasons.push('базовый Tier 1');
    } else if (arch.tier === 'Tier 2') {
      score += 30;
      reasons.push('Tier 2');
    } else {
      score += 15;
      reasons.push('нишевый типаж');
    }

    if (!hasLive) {
      score += 30;
      reasons.push('ещё не закрыт на psy.greendiz.ru');
    } else {
      reasons.push('есть только Medium, нет Mini');
    }

    if (arch.gender === 'm' && publishedMaleCount <= 1) {
      score += 12;
      reasons.push('усиливает баланс мужских концептов');
    }

    const pool = arch.gender === 'm' ? freeMale : freeFemale;
    const persona =
      arch.gender === 'm'
        ? pool[maleCursor % Math.max(1, pool.length)] ?? null
        : pool[femaleCursor % Math.max(1, pool.length)] ?? null;

    if (arch.gender === 'm' && pool.length > 0) maleCursor += 1;
    if (arch.gender === 'f' && pool.length > 0) femaleCursor += 1;

    scored.push({
      archetype: arch,
      suggestedPersona: persona,
      targetTier: 'mini',
      reason: reasons.join(' · '),
      priorityScore: score,
    });
  }

  scored.sort((a, b) => b.priorityScore - a.priorityScore || a.archetype.index - b.archetype.index);

  return {
    publishedMini,
    publishedMedium,
    soldTotal,
    readyTotal,
    draftMini,
    draftMedium,
    freePersonasFemale: freeFemale.length,
    freePersonasMale: freeMale.length,
    recommendations: scored.slice(0, 6),
  };
}

function buildReferenceSection(mode: ReferenceMode, note?: string): string[] {
  const trimmedNote = note?.trim();

  if (mode === 'site') {
    const lines = [
      '## Работа с приложенным референсом (скриншот сайта)',
      '- К сообщению приложен скриншот другого сайта (возможно, из другой ниши). Используй его как **нестрогий визуальный ориентир** по композиции, ритму блоков, соотношению пустоты и контента, типографической иерархии и цветовой логике.',
      '- **Адаптируй, а не копируй:** переложи этот визуальный язык на формат сайта частного психолога и личность специалиста из брифа. Не переноси чужой брендинг, лишние виджеты, формы обратной связи (для Mini) и случайные антипаттерны.',
      '- Если референс слишком плотный или «тяжёлый» для визитки психолога — упрости композицию, сохранив характерный приём и пропорции.',
    ];
    if (trimmedNote) {
      lines.push(`- **Фокус на референсе:** ${trimmedNote}`);
    }
    return lines;
  }

  if (mode === 'mood') {
    const lines = [
      '## Работа с приложенным референсом (картинка / арт / деталь интерфейса)',
      '- К сообщению приложена картинка-вдохновение (рисунок, фотография, фактура или отдельная деталь интерфейса). Используй её как **ориентир по настроению, свету, палитре, тактильности и характеру графики**.',
      '- Переведи художественное ощущение в чистый современный веб-дизайн: подбери созвучную палитру (проверив контраст WCAG AA), ритм типографики и уместные мелкие графические детали/иллюстрации.',
      '- Не превращай страницу в «открытку» в ущерб читаемости: структура, воздух и быстрый путь к записи остаются на первом месте.',
    ];
    if (trimmedNote) {
      lines.push(`- **Что именно перенести из картинки:** ${trimmedNote}`);
    }
    return lines;
  }

  return [
    '## Визуальное направление (без приложенного референса)',
    '- Референсы не приложены — выбери цельный визуальный код самостоятельно по `shared/style-library/` (палитра, шрифтовая пара, пластика, графика), избегая шаблонных ИИ-паттернов.',
  ];
}

export function buildStagePromptForGpt(input: StagePromptInput): string {
  const {
    repoSlug,
    branch = 'main',
    stageStep,
    tier,
    conceptSlug,
    archetype,
    persona,
    prompts,
    referenceMode = 'none',
    referenceNote,
    photoMode = 'attach',
    extraContext,
  } = input;

  const meta = STAGE_FILES_MAP[stageStep] ?? STAGE_FILES_MAP['02'];
  const promptFiles =
    stageStep === '02' && tier === 'medium'
      ? ['02-medium-base.md', '10-naming.md']
      : meta.promptFiles;

  const matchedPrompts = promptFiles
    .map((fname) => prompts.find((p) => p.filename === fname))
    .filter((p): p is PromptItem => Boolean(p));

  const links = [
    ...meta.refPaths,
    ...promptFiles.map((f) => `prompts/${f}`),
  ];

  const uniqueLinks = Array.from(new Set(links)).map(
    (p) => `- ${p}: ${makeRawGitHubUrl(repoSlug, p, branch)}`
  );

  const tierLabel =
    tier === 'mini'
      ? 'Mini («Сайт-визитка»: одна страница, без формы обратной связи и 152-ФЗ, связь через мессенджеры)'
      : 'Medium («Многостраничный сайт»: имитация разделов/блога, 1–2 Zero-Gate интерактива, демо-форма с 152-ФЗ)';

  const personaBlock = persona
    ? [
        `- **ФИО психолога:** ${persona.name} (${persona.gender === 'f' ? 'Ж' : 'М'}, ID: \`${persona.id}\`)`,
        `- **Папка фото:** \`${persona.photo}\` (использовать только этого персонажа, имя «Вера» запрещено)`,
      ].join('\n')
    : '- **ФИО психолога:** выбрать свободное из `catalog/personas.md` (имя «Вера» запрещено)';

  const photoLine =
    photoMode === 'slot'
      ? '- **Фото персонажа:** на этом прогоне фото **не приложено** — сделай аккуратный нейтральный слот под портрет нужных пропорций (без нарисованного человека/силуэта) и в конце ответа дай короткий промпт для генерации портрета под этот макет.'
      : '- **Фото персонажа:** приложено к сообщению (или подключается по относительному пути из `assets/`).';

  const sections: string[] = [
    `# Задача для чата-исполнителя — ${meta.label}`,
    '',
    '## Вводные от Куратора',
    `- **Тариф:** ${tierLabel}`,
    `- **Рабочий слаг:** \`${conceptSlug || suggestSlugFromArchetype(archetype)}\``,
    `- **Типаж:** ${archetype.name} (\`${archetype.id}\`, ${archetype.tier}) — ${archetype.subtitle}`,
    personaBlock,
    photoLine,
    '',
    '## Бриф типажа',
    archetype.brief,
  ];

  if (tier === 'medium' && archetype.medium) {
    sections.push('', '## Особенности для Medium', archetype.medium);
  }

  sections.push('', ...buildReferenceSection(referenceMode, referenceNote));

  sections.push(
    '',
    '## Обязательные правила Greendiz Psy (коротко)',
    '- Слово «пакет» не использовать — только «тариф».',
    '- Без медлицензии запрещены слова «лечу», диагнозы как услуги и гарантии результата.',
    '- Образование слоями + видимая подсказка о проверке диплома в ФИС ФРДО.',
    '- Русская типографика: ёлочки «», длинное тире —, `text-wrap: balance` на заголовках, hover без сдвига и scale.',
    '- Шрифты и визуальное разнообразие: держись в рамках 2–4 проверенных читаемых кириллических пар (`Prata/Cormorant + Manrope`, `Literata/Spectral + Manrope`, `Inter Tight + IBM Plex Sans`, `Golos Text/Geologica`). Уникальность делай через композицию первого экрана (не штамповать «текст слева — фото справа»), палитру, иллюстрации/мелкую графику и другой типаж внешности/ракурс фото (не генерировать стандартную шатенку ~35 лет с каре на диване).',
    '- Без cookie-плашки, контакты — безопасные заглушки без переходов.',
    '- На этапе публикации раскладывать не единым файлом, а в `publish/<slug>/<slug>.html` + `assets/` + `page-copy.md`.'
  );

  if (extraContext && extraContext.trim()) {
    sections.push('', '## Контекст и правки от владелицы', extraContext.trim());
  }

  sections.push(
    '',
    '## Ссылки на актуальные файлы в репозитории (raw)',
    ...uniqueLinks
  );

  if (matchedPrompts.length > 0) {
    sections.push('', '## Инструкция этапа (вшита целиком, на случай если ссылки не откроются)');
    for (const p of matchedPrompts) {
      sections.push('', `### ${p.name} (\`prompts/${p.filename}\`)`, '', p.text.trim());
    }
  } else if (stageStep === '05') {
    sections.push(
      '',
      '## Чеклист этапа 5 (проверка)',
      '1. Проверь вёрстку на 1440px и 390px: нет горизонтального скролла, нет «узкой колонки» на десктопе, заголовки цельные.',
      '2. Проверь совместимость с `concept-shell` на `psy.greendiz.ru`: нет cookie-плашки, `Escape` не перехватывается, нет относительных `fetch()` в `<script>`, контакты-заглушки.',
      '3. Выдай короткий отчёт: «Критично исправить» / «Усилить» / «Готово к обложке».'
    );
  }

  return sections.join('\n');
}
