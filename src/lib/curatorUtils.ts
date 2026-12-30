import type {
  Archetype,
  Persona,
  PromptItem,
  RegistryConcept,
} from '../types/fabric';

export type ReferenceMode = 'none' | 'site' | 'mood';
export type PhotoMode = 'attach' | 'slot';

export interface DesignAxisOption {
  id: string;
  label: string;
  promptSpec: string;
}

export const HERO_LAYOUTS: DesignAxisOption[] = [
  {
    id: 'manifest-strip',
    label: 'Манифест сверху + полоса фото',
    promptSpec:
      'Манифест сверху + полоса фото: в верхней части 100svh — крупный заголовок H1 по левой оси (колонки 1–9), справа в колонках 10–12 — город/онлайн и цена; ниже — широкая горизонтальная полоса с портретом (16:9 или кроп 3:2) и 1 главной кнопкой действия. Не штамповать «текст слева — портрет справа».',
  },
  {
    id: 'portrait-left',
    label: 'Портрет слева + оглавление справа',
    promptSpec:
      'Портрет слева + оглавление справа: 12-колоночная сетка; колонки 1–5 — вертикальный портрет 4:5 (без кнопок поверх фото); колонки 6–12 — имя, суть практики бытовым языком, цена и короткое оглавление-якоря разделов через тонкие линии 1px.',
  },
  {
    id: 'editorial-spread',
    label: 'Журнальный разворот с эпиграфом',
    promptSpec:
      'Журнальный разворот: верхняя полоса метаданных через линию 1px (специализация · город/онлайн · цена), ниже крупный асимметричный H1 с выравниванием по левому краю, внизу справа камерный портрет 4:5 + короткий тезис практики и спокойный переход к контактам.',
  },
  {
    id: 'split-5-7',
    label: 'Асимметричный сплит 5/7 с фото в край',
    promptSpec:
      'Асимметричный сплит 5/7: колонки 1–5 — заголовок и суть практики прижаты к нижней линии сетки; колонки 6–12 — вертикальный портрет 4:5, уходящий в правый край экрана (bleed). Никаких бейджей над заголовком и кнопок поверх фото.',
  },
  {
    id: 'frame-sidebar',
    label: 'Боковой индекс + камерная колонка',
    promptSpec:
      'Боковой индекс: слева узкая колонка 3/12 с именем, городом, ценой и быстрой ссылкой на Telegram; справа колонки 4–12 — крупный тезис практики, компактная связка «портрет + 3 факта подхода» и открытая редакционная вёрстка ниже.',
  },
];

export const COLOR_CLIMATES: DesignAxisOption[] = [
  {
    id: 'limestone-terracotta',
    label: 'Известняк + графит + терракота',
    promptSpec:
      'Палитра «Известняк + графит + сухая терракота»: `:root { --bg: #f4f1ea; --surface: #ebe6dc; --ink: #1e1d1b; --muted: #5c5852; --accent: #9c4a32; --border: #d9d2c5; --radius: 2px; }`',
  },
  {
    id: 'paper-cobalt',
    label: 'Холодная бумага + кобальт',
    promptSpec:
      'Палитра «Холодная бумага + глубокий кобальт»: `:root { --bg: #f6f7f9; --surface: #eceff4; --ink: #161b26; --muted: #525b6e; --accent: #1d428a; --border: #d7dde8; --radius: 4px; }`',
  },
  {
    id: 'linen-pine',
    label: 'Небелёный лён + хвоя',
    promptSpec:
      'Палитра «Небелёный лён + хвойный зелёный»: `:root { --bg: #f5f4ef; --surface: #eae8e0; --ink: #1a211c; --muted: #545e57; --accent: #1f4d3a; --border: #d8d5ca; --radius: 6px; }`',
  },
  {
    id: 'chalk-burgundy',
    label: 'Чистый мел + уголь + винный',
    promptSpec:
      'Палитра «Чистый мел + угольный + приглушённый винный»: `:root { --bg: #faf9f8; --surface: #f1eeec; --ink: #1b1919; --muted: #5e5757; --accent: #722f37; --border: #e2dcdc; --radius: 0px; }`',
  },
  {
    id: 'mineral-slate',
    label: 'Минеральный серый + сланец',
    promptSpec:
      'Палитра «Минеральный серый + чернильный сланец»: `:root { --bg: #f2f3f2; --surface: #e6e8e7; --ink: #182026; --muted: #525e66; --accent: #2c4a52; --border: #cfd4d6; --radius: 4px; }`',
  },
  {
    id: 'dark-slate-sand',
    label: 'Тёмный сланец + тёплый песок',
    promptSpec:
      'Палитра «Тёмный сланец + тёплый песок (dark mode)»: `:root { --bg: #161a1d; --surface: #20262b; --ink: #f0ece4; --muted: #b0aaa0; --accent: #c89d66; --border: #323a41; --radius: 2px; }`',
  },
];

export const FONT_PAIRS: DesignAxisOption[] = [
  {
    id: 'prata-manrope',
    label: 'Prata + Manrope',
    promptSpec:
      'Шрифтовая пара (из 4 утверждённых кириллических): заголовки `Prata` (400), основной текст `Manrope` (400/600). Без посторонних шрифтов.',
  },
  {
    id: 'cormorant-manrope',
    label: 'Cormorant Garamond + Manrope',
    promptSpec:
      'Шрифтовая пара (из 4 утверждённых кириллических): заголовки `Cormorant Garamond` (500/600, допустим курсив для 1–2 смысловых слов), набор `Manrope` (400/600).',
  },
  {
    id: 'literata-manrope',
    label: 'Literata + Manrope',
    promptSpec:
      'Шрифтовая пара (из 4 утверждённых кириллических): заголовки `Literata` (500/600), основной текст `Manrope` (400/600) — спокойный книжный ритм.',
  },
  {
    id: 'golos-ibm',
    label: 'Golos Text + IBM Plex Mono',
    promptSpec:
      'Шрифтовая пара (из 4 утверждённых кириллических): заголовки и набор `Golos Text` (400/600), цены и нумерация разделов `IBM Plex Mono` (400/500).',
  },
];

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
  heroLayoutId?: string;
  colorClimateId?: string;
  fontPairId?: string;
  extraContext?: string;
}

export const GENERATOR_STAGE_OPTIONS: Array<{ step: string; label: string }> = [
  { step: '01', label: '01. Персонаж, фото и контент-матрица' },
  { step: '02', label: '02. Сборка черновика (компактный XML)' },
  { step: '02b', label: '02б. Нейминг по готовому экрану' },
  { step: '03', label: '03. Хирургическое улучшение по скринам' },
  { step: '04', label: '04. Русская типографика и редактура' },
  { step: '05', label: '05. Автопроверка и совместимость' },
  { step: '06', label: '06. Обложка каталога (1600×1000)' },
  { step: '07', label: '07. Подготовка к публикации на хостинг' },
];

const STAGE_FILES_MAP: Record<
  string,
  { label: string; promptFiles: string[]; refPaths: string[] }
> = {
  '01': {
    label: 'Этап 1 · Персонаж, фото и контент-матрица',
    promptFiles: ['05-photo-portrait.md', '06-photo-second-frame.md'],
    refPaths: [
      'docs/workflow.md',
      'catalog/personas.md',
      'shared/style-library/palettes.md',
    ],
  },
  '02': {
    label: 'Этап 2 · Сборка черновика (чистый HTML/CSS/JS)',
    promptFiles: ['01-mini-vizitka.md'],
    refPaths: [
      'AGENTS.md',
      'shared/style-library/anti-ai-checklist.md',
      'shared/style-library/palettes.md',
      'mini/block-catalog.md',
    ],
  },
  '02b': {
    label: 'Этап 2б · Нейминг концепта по готовому экрану',
    promptFiles: ['10-naming.md'],
    refPaths: ['prompts/10-naming.md', 'catalog/registry.md'],
  },
  '03': {
    label: 'Этап 3 · Хирургическое улучшение по скриншотам 1440 / 390',
    promptFiles: ['03-improve-polish.md'],
    refPaths: [
      'shared/style-library/anti-ai-checklist.md',
      'shared/style-library/surfaces-and-patterns.md',
    ],
  },
  '04': {
    label: 'Этап 4 · Русская типографика и шеф-редактура',
    promptFiles: [],
    refPaths: ['AGENTS.md', 'shared/style-library/typography.md'],
  },
  '05': {
    label: 'Этап 5 · Автопроверка и совместимость с psy.greendiz.ru',
    promptFiles: [],
    refPaths: [
      'docs/workflow.md',
      'shared/tools/check_site.py',
      'shared/tools/check-site.js',
    ],
  },
  '06': {
    label: 'Этап 6 · Обложка для каталога (1600×1000 webp)',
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
  const cleanSlug = repoSlug
    .trim()
    .replace(/^https?:\/\/github\.com\//i, '')
    .replace(/\/+$/, '');
  const cleanPath = filePath.replace(/^\/+/, '');
  return `https://raw.githubusercontent.com/${cleanSlug || 'charisecarson/concepts-fabric'}/${branch}/${cleanPath}`;
}

export function suggestSlugFromArchetype(archetype: Archetype): string {
  const base = archetype.id.replace(/^a/, '').toLowerCase();
  return `mini-${base}`;
}

export function pickDesignAxesForArchetype(archetypeIndex: number): {
  heroLayoutId: string;
  colorClimateId: string;
  fontPairId: string;
} {
  const safeIndex = Math.max(0, archetypeIndex - 1);
  return {
    heroLayoutId: HERO_LAYOUTS[safeIndex % HERO_LAYOUTS.length].id,
    colorClimateId: COLOR_CLIMATES[(safeIndex * 2) % COLOR_CLIMATES.length].id,
    fontPairId: FONT_PAIRS[safeIndex % FONT_PAIRS.length].id,
  };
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

  scored.sort(
    (a, b) => b.priorityScore - a.priorityScore || a.archetype.index - b.archetype.index
  );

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

function buildReferenceXmlBlock(mode: ReferenceMode, note?: string): string {
  const trimmedNote = note?.trim();

  if (mode === 'site') {
    return [
      '<visual_reference type="site_screenshot">',
      'К сообщению приложен скриншот сайта (возможно, из другой ниши). НЕ копируй его буквально.',
      'Сначала мысленно выдели ровно 5 абстрактных принципов: (1) пропорции и плотность сетки, (2) контраст кеглей, (3) характер границ/линий, (4) распределение цветов 70/20/10, (5) ритм чередования блоков.',
      'СТРОГОЕ ОГРАНИЧЕНИЕ: полностью игнорируй чужую навигацию, виджеты, формы и структуру чужой ниши. Сверстай сайт психолога с нуля строго по этим 5 принципам и <content_blueprint>.',
      trimmedNote ? `Фокус от дизайнера: ${trimmedNote}` : '',
      '</visual_reference>',
    ]
      .filter(Boolean)
      .join('\n');
  }

  if (mode === 'mood') {
    return [
      '<visual_reference type="mood_art">',
      'К сообщению приложена картинка настроения (арт/фото/фактура/деталь, не веб-макет).',
      'Переведи её физические свойства в веб-систему: (1) 4 цвета с контрастом WCAG AA ≥ 4.5:1, (2) свет → резкие границы 1px или мягкие матовые поверхности, (3) пластика формы → радиусы и линии, (4) воздух → вертикальные отступы секций и характер мелкой графики.',
      'Сначала выведи короткую таблицу перевода (4–5 строк), затем пиши код.',
      trimmedNote ? `Что именно перенести: ${trimmedNote}` : '',
      '</visual_reference>',
    ]
      .filter(Boolean)
      .join('\n');
  }

  return [
    '<visual_reference type="none">',
    'Референс не приложен — строго исполняй дизайн-оси и CSS-токены из <art_direction>.',
    '</visual_reference>',
  ].join('\n');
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
    heroLayoutId,
    colorClimateId,
    fontPairId,
    extraContext,
  } = input;

  const meta = STAGE_FILES_MAP[stageStep] ?? STAGE_FILES_MAP['02'];
  const slug = conceptSlug || suggestSlugFromArchetype(archetype);

  const defaultAxes = pickDesignAxesForArchetype(archetype.index);
  const heroAxis =
    HERO_LAYOUTS.find((h) => h.id === (heroLayoutId ?? defaultAxes.heroLayoutId)) ??
    HERO_LAYOUTS[0];
  const colorAxis =
    COLOR_CLIMATES.find(
      (c) => c.id === (colorClimateId ?? defaultAxes.colorClimateId)
    ) ?? COLOR_CLIMATES[0];
  const fontAxis =
    FONT_PAIRS.find((f) => f.id === (fontPairId ?? defaultAxes.fontPairId)) ??
    FONT_PAIRS[0];

  const personaLine = persona
    ? `${persona.name} (${persona.gender === 'f' ? 'Ж' : 'М'}, ID: ${persona.id}, папка фото: ${persona.photo})`
    : 'Выбрать свободное ФИО из catalog/personas.md (имя «Вера» запрещено)';

  const photoLine =
    photoMode === 'slot'
      ? 'Фото НЕ приложено: сделай аккуратный нейтральный слот нужных пропорций (без нарисованного человека/силуэта) и в конце ответа дай короткий промпт для генерации портрета под этот макет (не стандартную шатенку ~35 лет на диване).'
      : 'Фото приложено (подключать по относительному пути из assets/).';

  const tierLine =
    tier === 'mini'
      ? 'Mini («Сайт-визитка»: одна страница, без формы обратной связи и 152-ФЗ, связь через мессенджеры)'
      : 'Medium («Многостраничный сайт»: разделы/блог, 1–2 Zero-Gate интерактива, демо-форма с 152-ФЗ)';

  // Stage 02: Compact XML architecture (~4 200–5 000 chars) optimized for 2026 reasoning models
  if (stageStep === '02') {
    const stageLinks = meta.refPaths.map(
      (p) => `- ${p}: ${makeRawGitHubUrl(repoSlug, p, branch)}`
    );

    const blocks: string[] = [
      `# ${meta.label} (${slug})`,
      '',
      '<priority_order>',
      '1. Композиционная сетка, Hero в 100svh и визуальная иерархия из <art_direction>.',
      '2. Чистый статический HTML5/CSS/JS без сборщиков, фреймворков и внешних CDN.',
      '3. Живой русский язык специалиста, соблюдение медстатуса и правил Greendiz Psy.',
      'При конфликте между «добавить декор» и «сохранить воздух и читаемость» всегда выбирай воздух и читаемость.',
      '</priority_order>',
      '',
      '<art_direction>',
      `- Геометрия Hero: ${heroAxis.promptSpec}`,
      `- ${colorAxis.promptSpec}`,
      `- ${fontAxis.promptSpec}`,
      '- Разнообразие и иллюстрации: уникальность создаём через композицию, палитру, уместную мелкую редакционную графику/инфографику и живой ракурс портрета (не выходим за 2–4 проверенные шрифтовые пары).',
      '- Инварианты ритма: контейнер 1140–1280px, ширина текстовой колонки 58ch–66ch, базовый шаг 8px, межсекционные паузы на десктопе ≥ 96–112px; на 390px всё складывается в 1 колонку без горизонтального скролла.',
      '</art_direction>',
      '',
      buildReferenceXmlBlock(referenceMode, referenceNote),
      '',
      '<content_blueprint>',
      `- Тариф: ${tierLine}`,
      `- Рабочий слаг: ${slug}`,
      `- Типаж: ${archetype.name} (${archetype.id}, ${archetype.tier}) — ${archetype.subtitle}`,
      `- Персонаж: ${personaLine} (имя «Вера» запрещено)`,
      `- Фото: ${photoLine}`,
      '',
      'Бриф типажа:',
      archetype.brief,
      tier === 'medium' && archetype.medium
        ? `\nРасширение для Medium:\n${archetype.medium}`
        : '',
      extraContext?.trim()
        ? `\nДоп. пожелания дизайнера:\n${extraContext.trim()}`
        : '',
      '</content_blueprint>',
      '',
      '<ban_to_replace>',
      '- BAN: Пилюли-бейджи (border-radius: 999px) над заголовками → REPLACE: Плоский индекс или мета-строка через «·» с линией 1px.',
      '- BAN: Одинаковые белые карточки 3 в ряд с тенью и radius 16px → REPLACE: Открытая вёрстка на фоне страницы, разделение воздухом и линиями 1px (или 1 асимметричный блок на страницу).',
      '- BAN: Иконки-кружочки и эмодзи у пунктов → REPLACE: Типографическая нумерация (01 / 02 / 03), тире или точечная графика.',
      '- BAN: Три залитые кнопки подряд → REPLACE: Одна главная кнопка действия + вторичная текстовая ссылка.',
      '- BAN: Штампы («бережно», «экологично», «ресурс», «путь к себе», «проработка») → REPLACE: Конкретные бытовые ситуации клиентов и ясный порядок первой встречи.',
      '</ban_to_replace>',
      '',
      '<technical_contract>',
      tier === 'mini'
        ? '- Состав Mini: (1) Hero в 100svh (портрет/слот, имя, суть практики, город/онлайн, цена, переход к контактам), (2) «С чем приходят» (инфографика или лёгкий интерактив: почему держится проблема + что делаем + коротко «С чем не работаю»), (3) Образование слоями в компактном раскрытии + видимая подсказка проверки диплома в ФИС ФРДО вне раскрытия, (4) Порядок работы и прогресс, (5) Стоимость (длительность, отмена за 24 ч), (6) Контакты-заглушки (Telegram, почта, b17.ru, подпись «можно написать без звонка», статус самозанятый/ИП в подвале; БЕЗ формы обратной связи и БЕЗ 152-ФЗ).'
        : '- Состав Medium: многостраничная структура с навигацией/блогом, 1–2 Zero-Gate интерактивами (без клинических опросников по памяти, с пометкой «не диагноз»), образованием слоями + ФИС ФРДО и короткой демо-формой (2–3 поля + отдельный чекбокс 152-ФЗ).',
      '- Строго: слово «пакет» запрещено (только «тариф»); без медлицензии запрещены «лечу», диагнозы и гарантии результата; отзывы не выдумывать.',
      '- Русская типографика: «ёлочки», длинное тире — с неразрывным пробелом, `text-wrap: balance` на заголовках, основной текст ≥ 16px, контраст WCAG AA ≥ 4.5:1.',
      '- Совместимость с `psy.greendiz.ru`: без cookie-плашки, контакты — заглушки без переходов, относительные пути к медиа только в HTML/CSS (не в `<script>` и без `fetch()`), `Escape` не блокируется, `hover` без сдвига и `scale`, не добавлять `prefers-reduced-motion`.',
      '- Формат выдачи: один статический `index.html` (<head> + <body>, CSS/JS внутри) + папка `assets/`. Нейминг делать НЕ нужно (вынесен в отдельный шаг после просмотра скриншота).',
      '</technical_contract>',
      '',
      'Ссылки на справочники в репозитории (raw):',
      ...stageLinks,
    ];

    return blocks.filter((line) => line !== undefined).join('\n');
  }

  // Other stages (01, 02b, 03, 04, 05, 06, 07): crisp targeted instructions
  const promptFiles = meta.promptFiles;
  const matchedPrompts = promptFiles
    .map((fname) => prompts.find((p) => p.filename === fname))
    .filter((p): p is PromptItem => Boolean(p));

  const links = Array.from(
    new Set([...meta.refPaths, ...promptFiles.map((f) => `prompts/${f}`)])
  ).map((p) => `- ${p}: ${makeRawGitHubUrl(repoSlug, p, branch)}`);

  const sections: string[] = [
    `# ${meta.label}`,
    '',
    '<context>',
    `- Тариф: ${tierLine}`,
    `- Рабочий слаг: ${slug}`,
    `- Типаж: ${archetype.name} (${archetype.id}, ${archetype.tier}) — ${archetype.subtitle}`,
    `- Персонаж: ${personaLine}`,
    stageStep === '01' ? `- Выбранные оси: Hero «${heroAxis.label}» · Палитра «${colorAxis.label}» · Шрифты «${fontAxis.label}»` : '',
    stageStep === '03'
      ? '- Важно по скриншотам: приложи отдельно Hero 1440px, отдельно середину/низ и отдельно мобильный экран 390px (не склеивай в 1 сверхдлинный full-page кадр).'
      : '',
    extraContext?.trim() ? `- Контекст от дизайнера: ${extraContext.trim()}` : '',
    '</context>',
  ].filter(Boolean);

  if (stageStep === '01') {
    sections.push(
      '',
      '<content_matrix_task>',
      'Подготовь компактный `content_blueprint` перед сборкой кода (код на этом этапе НЕ пишем):',
      '1. Уточни живую биографию специалиста (реальный российский вуз, программа в методе, стаж, цена в ₽) строго без выдуманных отзывов и с соблюдением медстатуса.',
      '2. Напиши черновики ключевых текстов: H1 + подзаголовок первого экрана (бытовой язык клиента), 4–5 конкретных ситуаций в «С чем приходят», 2–3 пункта «С чем не работаю», 3–4 шага порядка работы.',
      '3. Подготовь промпты для фото персонажа (живой естественный портрет, НЕ шаблонная шатенка ~35 лет с каре на диване).',
      '</content_matrix_task>',
      '',
      'Бриф типажа:',
      archetype.brief
    );
  }

  if (stageStep === '04') {
    sections.push(
      '',
      '<ru_typography_and_copy_audit>',
      'Проверь тексты и вёрстку как шеф-редактор и корректор русского языка:',
      '1. Замени прямые кавычки на «ёлочки», дефисы в роли тире — на длинное тире (—) с неразрывным пробелом (`&nbsp;`) перед ним.',
      '2. Расставь `&nbsp;` после коротких предлогов и союзов (в, на, с, к, и, а, но, о, у, по, из, не) в заголовках и коротких абзацах, чтобы убрать висячие предлоги на 1440px и 390px.',
      '3. Убери инфобизнес-штампы («бережно», «экологично», «ресурс», «трансформация», «проработка», «путь к себе») и слово «пакет» (только «тариф»).',
      '4. Проверь медстатус (без «лечу»/диагнозов без лицензии), образование слоями + видимую подсказку ФИС ФРДО и спокойный взрослый тон.',
      '5. Выдай короткий список правок и обновлённый HTML целиком.',
      '</ru_typography_and_copy_audit>'
    );
  }

  if (stageStep === '05') {
    sections.push(
      '',
      '<qa_checklist>',
      '1. Проверь вёрстку на 1440px и 390px: 0 горизонтального скролла, Hero помещается в 100svh, нет узкой колонки на десктопе, длина строки 58ch–66ch.',
      '2. Проверь совместимость с `concept-shell` на `psy.greendiz.ru`: без cookie-плашки, `Escape` не блокируется, относительные пути к медиа только в HTML/CSS (не в `<script>` и без `fetch()`), контакты-заглушки.',
      '3. Прогони правила Greendiz Psy: нет «пакет», нет имени «Вера», есть ФИС ФРДО вне раскрытия, hover без сдвига/scale.',
      '4. Выдай короткий отчёт: «Критично исправить» / «Усилить» / «Готово к обложке».',
      '</qa_checklist>'
    );
  }

  if (matchedPrompts.length > 0) {
    sections.push('', '## Инструкция этапа (вшита целиком)');
    for (const p of matchedPrompts) {
      sections.push('', `### ${p.name} (\`prompts/${p.filename}\`)`, '', p.text.trim());
    }
  }

  sections.push('', 'Ссылки на файлы в репозитории (raw):', ...links);

  return sections.join('\n');
}
