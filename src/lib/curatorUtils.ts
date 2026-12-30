import type {
  Archetype,
  Persona,
  PromptItem,
  RegistryConcept,
} from '../types/fabric';

export type ReferenceMode = 'none' | 'site' | 'mood';
export type PhotoMode = 'generate' | 'attach' | 'slot';
export type ContentSourceMode = 'matrix' | 'brief';

export interface DesignAxisOption {
  id: string;
  label: string;
  promptSpec: string;
}

export const FONT_PAIRS: DesignAxisOption[] = [
  {
    id: 'prata-manrope',
    label: 'Prata + Manrope',
    promptSpec:
      'Шрифтовая пара: заголовки `Prata` (400), основной текст `Manrope` (400/600). Другие шрифты не подключать.',
  },
  {
    id: 'cormorant-manrope',
    label: 'Cormorant Garamond + Manrope',
    promptSpec:
      'Шрифтовая пара: заголовки `Cormorant Garamond` (500/600, допустим курсив на 1–2 смысловых словах), набор `Manrope` (400/600).',
  },
  {
    id: 'literata-manrope',
    label: 'Literata + Manrope',
    promptSpec:
      'Шрифтовая пара: заголовки `Literata` (500/600), основной текст `Manrope` (400/600) — спокойный книжный ритм.',
  },
  {
    id: 'golos-ibm',
    label: 'Golos Text + IBM Plex Mono',
    promptSpec:
      'Шрифтовая пара: заголовки и набор `Golos Text` (400/600), цены, метаданные и подписи `IBM Plex Mono` (400/500).',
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
  repoSlug?: string;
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
  contentSourceMode?: ContentSourceMode;
  fontPairId?: string;
  extraContext?: string;
}

export interface GeneratorStageOption {
  step: string;
  label: string;
  nextStepHint: string;
}

export const GENERATOR_STAGE_OPTIONS: GeneratorStageOption[] = [
  {
    step: '01',
    label: 'Контент-матрица (тексты и биография)',
    nextStepHint:
      'Дальше: скачай выданный .md-файл (или скопируй готовый блок) → переключи шаг на «Сборка сайта» и вставь текст в поле «Готовые тексты» (или прикрепи файл в новый чат сборки).',
  },
  {
    step: '01-photo',
    label: 'Промпт на фото-портрет психолога',
    nextStepHint:
      'Дальше: сгенерируй портрет, сохрани в shared/photos/unsorted/ (или сразу прикрепи файл к новому чату «Сборка сайта»).',
  },
  {
    step: '02',
    label: 'Сборка сайта (первая версия)',
    nextStepHint:
      'Дальше: открой новый чистый чат GPT, вставь этот промпт (при необходимости прикрепи фото/референс) и сохрани готовый index.html в mini/experiments/.',
  },
  {
    step: '02b',
    label: 'Нейминг по готовому экрану',
    nextStepHint:
      'Дальше: приложи скриншот готового первого экрана + этот промпт и выбери финальное название концепта для каталога.',
  },
  {
    step: '03',
    label: 'Улучшение дизайна по скриншотам',
    nextStepHint:
      'Дальше: приложи нарезанные скриншоты (отдельно Hero 1440px, середина/низ и мобильный 390px) + текущий HTML — получишь точечный патч без лишнего декора.',
  },
  {
    step: '04',
    label: 'Русская типографика и редактура',
    nextStepHint:
      'Дальше: отправь этот промпт вместе с HTML-файлом, чтобы вычистить кавычки, тире, висячие предлоги и речевые штампы.',
  },
  {
    step: '05',
    label: 'Финальная проверка перед обложкой',
    nextStepHint:
      'Дальше: прогони чеклист на готовом HTML перед тем, как снимать обложку каталога.',
  },
  {
    step: '06',
    label: 'Обложка каталога (1600×1000)',
    nextStepHint:
      'Дальше: сними чистый кадр первого экрана 1600×1000 webp (до 180 КБ) без рамок и плашек.',
  },
  {
    step: '07',
    label: 'Подготовка к публикации на хостинг',
    nextStepHint:
      'Дальше: разложи выданные файлы в publish/<слаг>/ (<слаг>.html + assets/ + cover + page-copy.md) и загружай на psy.greendiz.ru.',
  },
];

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
  fontPairId: string;
} {
  const safeIndex = Math.max(0, archetypeIndex - 1);
  return {
    fontPairId: FONT_PAIRS[safeIndex % FONT_PAIRS.length].id,
  };
}

export function extractVisualBriefForPhoto(
  archetype: Archetype,
  persona: Persona | null
): {
  subjectLine: string;
  wardrobeAndSpace: string;
  photoCharacter: string;
  medicalGuard: string;
} {
  const brief = archetype.brief || '';
  const genderLabel =
    (persona?.gender ?? archetype.gender) === 'm' ? 'Мужчина' : 'Женщина';

  // Extract honest age range if present (e.g., "32–42 года" or "35–43")
  const ageMatch =
    brief.match(/(\d{2}\s*[–-]\s*\d{2}\s*(?:лет|год[а-я]*)?)/i) ??
    archetype.subtitle.match(/(\d{2}\s*[–-]\s*\d{2})/);
  const ageText = ageMatch ? ageMatch[1].trim() : '34–42 года';

  // Extract "Характер фото:" sentence cleanly
  const photoMatch = brief.match(/Характер фото:\s*([^\n]+)/i);
  const photoCharacter = photoMatch
    ? photoMatch[1].trim().replace(/\.$/, '')
    : 'спокойный живой портрет в естественном дневном свете кабинета, без офисного официоза и без шаблонной «шатенки ~35 лет на бежевом диване»';

  // Detect business/premium vs standard segment strictly for wardrobe & interior styling (no prices/rubles in output!)
  const isBusinessOrLux = /бизнес|коуч|люкс|гламур|дубай|9\s*000|10\s*000|12\s*000|15\s*000/i.test(
    `${archetype.name} ${brief}`
  );
  const isMedical = /врач-психотерапевт|медицинск(?:им|ое)\s+образован|медлиценз/i.test(
    `${archetype.name} ${brief}`
  ) && !/без медицинской лицензии/i.test(brief);

  const wardrobeAndSpace = isBusinessOrLux
    ? 'Современный светлый архитектурный кабинет с натуральным деревом и матовыми поверхностями; сдержанный smart casual из качественных натуральных тканей (структурный жакет, плотный хлопок, трикотаж или кашемир).'
    : 'Спокойный светлый кабинет или уютное жилое пространство в Москве/Петербурге (матовые стены нейтрального тона, дерево, текстиль, немного зелени); повседневная аккуратная одежда из натуральных тканей (рубашка, спокойный трикотаж, мягкий пиджак без офисной строгости).';

  const medicalGuard = isMedical
    ? 'Врачебный статус допустим, но без больничной стерильности и без белого халата в кадре — живой кабинетный портрет.'
    : 'Никакой медицинской эстетики: без белых халатов, больничной мебели, фонендоскопов и клиник.';

  const subjectLine = `${genderLabel}, около середины диапазона ${ageText} (честный живой возраст с естественной мимикой и текстурой кожи, без глянца и омоложения), современный специалист из России.`;

  return {
    subjectLine,
    wardrobeAndSpace,
    photoCharacter,
    medicalGuard,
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

function buildReferenceBlock(mode: ReferenceMode, note?: string): string {
  const trimmedNote = note?.trim();

  if (mode === 'site') {
    return [
      'Референс (скриншот сайта):',
      'К сообщению приложен скриншот сайта (возможно, из другой ниши). НЕ копируй его буквально и полностью игнорируй чужую навигацию и структуру. Сначала мысленно выдели 5 абстрактных принципов (пропорции сетки, контраст кеглей, характер поверхностей/границ, распределение цветов 70/20/10, ритм блоков) и собери сайт психолога с нуля в этом же визуальном уровне.',
      trimmedNote ? `На что опереться: ${trimmedNote}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  }

  if (mode === 'mood') {
    return [
      'Референс (картинка настроения / арт):',
      'К сообщению приложена картинка для настроения и пластики (не веб-макет). Переведи её физические качества в дизайн сайта: палитру с контрастом ≥ 4.5:1, характер света и фактуры поверхностей, пластику форм и графических деталей, ритм воздуха. Сначала выведи короткую таблицу перевода (4–5 строк), затем пиши код.',
      trimmedNote ? `Что именно перенести: ${trimmedNote}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  }

  return '';
}

export function buildStagePromptForGpt(input: StagePromptInput): string {
  const {
    stageStep,
    tier,
    conceptSlug,
    archetype,
    persona,
    prompts,
    referenceMode = 'none',
    referenceNote,
    photoMode = 'generate',
    contentSourceMode = 'matrix',
    fontPairId,
    extraContext,
  } = input;

  const slug = conceptSlug || suggestSlugFromArchetype(archetype);
  const cleanArchetypeTitle = archetype.name.replace(/^\d+\.\s*/, '');

  const defaultAxes = pickDesignAxesForArchetype(archetype.index);
  const fontAxis =
    FONT_PAIRS.find((f) => f.id === (fontPairId ?? defaultAxes.fontPairId)) ??
    FONT_PAIRS[0];

  const specialistNameLine = persona
    ? `${persona.name} (${persona.gender === 'f' ? 'женщина' : 'мужчина'})`
    : 'Подбери правдоподобное русское имя и фамилию (имя «Вера» запрещено)';

  const photoLine =
    photoMode === 'generate'
      ? 'Сгенерируй сам живой, естественный редакционный портрет этого специалиста (честный возраст, дневной свет, без стоковой улыбки и без белых халатов) и при желании 1–2 атмосферных кадра кабинета/деталей пространства. Сохрани их в `assets/` в `.webp` и встрой в макет по относительным путям — портрет должен стать сильным визуальным якорем первого экрана.'
      : photoMode === 'attach'
        ? 'Фотография специалиста приложена — сделай её сильным визуальным якорем первого экрана и подключай по относительному пути из папки `assets/`.'
        : 'Фото на этом шаге не генерируй: встрой аккуратный композиционный слот правильных пропорций без нарисованных людей и без подписей «здесь будет фото», а визуальную выразительность страницы держи за счёт крупной типографики, контрастных секций и авторской графики.';

  const tierDescription =
    tier === 'mini'
      ? 'Одностраничный сайт-визитка (без формы обратной связи и 152-ФЗ, запись через мессенджеры)'
      : 'Многостраничный сайт (навигация по разделам/блогу, 1–2 лёгких Zero-Gate интерактива, короткая демо-форма с отдельным чекбоксом 152-ФЗ)';

  // 1. Content Matrix (clean text ready for copy or .md download, zero placeholder comments!)
  if (stageStep === '01') {
    return [
      'Подготовь компактную контент-матрицу (готовые финальные тексты и биографию) для сайта частного психолога в России. Код и вёрстку на этом шаге писать НЕ нужно.',
      '',
      '<input>',
      `- Формат сайта: ${tierDescription}`,
      `- Имя специалиста: ${specialistNameLine}`,
      `- Профиль: ${cleanArchetypeTitle} — ${archetype.subtitle}`,
      '',
      'Бриф специалиста:',
      archetype.brief,
      tier === 'medium' && archetype.medium
        ? `\nДополнительно для многостраничной версии:\n${archetype.medium}`
        : '',
      extraContext?.trim() ? `\nПожелания:\n${extraContext.trim()}` : '',
      '</input>',
      '',
      '<output_structure>',
      'Выдай чистый готовый текст в формате Markdown (если среда умеет отдавать файлы — дополнительно прикрепи готовый файл `content-matrix.md` для скачивания):',
      '1. Биография и образование слоями: реальный российский вуз, программа в методе, супервизия/личная терапия, стаж, город/онлайн, открытая стоимость сессии в ₽ (длительность + правило отмены за 24 ч).',
      '2. Первый экран: H1 + 1–2 предложения сути практики на бытовом языке клиента.',
      '3. «С чем приходят»: 4–5 конкретных узнаваемых ситуаций словами клиента + короткое объяснение, почему проблема держится и что делаем на встречах + 2–3 пункта «С чем не работаю».',
      '4. Порядок работы: 3–4 понятных шага от первого сообщения до отслеживания прогресса.',
      '5. Блок контактов: правдоподобные контакты по фамилии специалиста (Telegram-ник, почта, профиль b17.ru, подпись «можно написать без звонка», статус самозанятый или ИП в подвале).',
      '</output_structure>',
      '',
      '<rules>',
      '- Пиши живым взрослым голосом специалиста без штампов («бережно», «экологично», «в ресурсе», «путь к себе», «проработка», «трансформация»).',
      '- Слово «пакет» не использовать — только «тариф».',
      '- Строго соблюдай медстатус из брифа (без медлицензии запрещены «лечу», диагнозы как услуги и гарантии результата); отзывы клиентов и имена коллег не выдумывать.',
      '- ВАЖНО: текст пойдёт напрямую в следующий чат на вёрстку — НЕ пиши никаких служебных пометок, скобок и оговорок вроде «заменить на реальные контакты», «[ваш ник]», «пример», «демо» или комментариев для разработчика. Всё должно выглядеть как финальный текст реального сайта.',
      '</rules>',
    ]
      .filter((line) => line !== undefined)
      .join('\n');
  }

  // 1-photo. Clean visual-only photo generation prompt (ZERO mentions of reviews, intonation, rubles, or therapy methods!)
  if (stageStep === '01-photo') {
    const visual = extractVisualBriefForPhoto(archetype, persona);
    return [
      'Сгенерируй реалистичную редакционную фотографию-портрет для первого экрана сайта. Вертикальный кадр 4:5, поясной или погрудный портрет с небольшим запасом воздуха сверху и по бокам для удобного кадрирования.',
      '',
      'Кого снимаем:',
      `— ${visual.subjectLine}`,
      `— Образ и настроение кадра: ${visual.photoCharacter}.`,
      `— Одежда и пространство: ${visual.wardrobeAndSpace}`,
      `— ${visual.medicalGuard}`,
      '',
      'Свет, оптика и естественность:',
      '— Естественный, внимательный, спокойный взгляд в камеру без натянутой «стоковой» улыбки во все зубы и без скрещённых рук.',
      '— Полнокадровая камера, объектив 85 мм, диафрагма около f/2.2: лицо в резкости, фон мягко размыт, но читается как настоящая комната.',
      '— Мягкий рассеянный дневной свет из бокового окна (как в спокойный светлый день), без студийных вспышек, цветных подсветок и «киношных» фильтров.',
      '— Настоящая текстура кожи, естественные лёгкие складки на одежде, спокойная приглушённая цветовая палитра, едва заметное естественное зерно.',
      '— На изображении не должно быть никакого текста, надписей, логотипов, бейджей, графиков и включённых экранов.',
      extraContext?.trim() ? `\nДополнительно:\n${extraContext.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  }

  // 2. Stage 02: Expressive showcase build prompt (5.1 + 10.1 craft, zero wireframe traps, open layout rhythm)
  if (stageStep === '02') {
    const referenceBlock = buildReferenceBlock(referenceMode, referenceNote);
    const trimmedExtra = extraContext?.trim() ?? '';

    const contentBlock =
      contentSourceMode === 'matrix'
        ? [
            'Контент:',
            trimmedExtra
              ? '— Все тексты, биография, цены и контакты указаны ниже — используй их как единственный источник фактов и ничего не придумывай от себя.'
              : '— Все тексты, биография, цены и контакты приложены в файле `content-matrix.md` — используй их как единственный источник фактов и ничего не придумывай от себя.',
            ...(trimmedExtra ? ['', trimmedExtra] : []),
          ].join('\n')
        : [
            'Контент и персонаж:',
            `— Специалист: ${specialistNameLine}`,
            `— Профиль: ${cleanArchetypeTitle} — ${archetype.subtitle}`,
            '',
            archetype.brief,
            ...(tier === 'medium' && archetype.medium
              ? ['', 'Особенности многостраничной версии:', archetype.medium]
              : []),
            ...(trimmedExtra ? ['', 'Пожелания:', trimmedExtra] : []),
          ].join('\n');

    const blocks = [
      `Собери ${tier === 'mini' ? 'одностраничный сайт-визитку' : 'многостраничный сайт'} частного психолога в России: чистый статический HTML5/CSS/JS без фреймворков и внешних CDN, адаптив от 360px до 1440px.`,
      'Зачем это делается: это витринный шаблон на продажу для каталога сайтов психологов. На него будут смотреть живые психологи и решать, хотят ли себе такой же. Страница должна выглядеть как штучная работа сильного арт-директора и редактора — выразительная с первого экрана, со своим характером, чтобы её хотелось разглядывать и остаться на ней подольше. Не делай сухую схему из текста, серых линий и одинаковых раскрытий.',
      [
        'Дизайн, сетка и визуальный контраст:',
        '— Сначала придумай одну яркую, целостную визуальную идею под личность этого специалиста и выдержи её в деталях (не своди «фирменную деталь» к мелкому одинаковому значку над заголовками).',
        '— Сделай сложную, живую композицию с выраженной сменой ритма от секции к секции: асимметрия, журнальные пропорции, крупный контраст заголовка и набора, смена фонов и поверхностей — обязательно добавь 1–2 визуально контрастных блока (например, глубокий цветной или тёмный акцентный разворот, выразительную подложку, крупную выноску). Не повторяй один и тот же двухколоночный шаблон или серию аккордеонов подряд.',
        referenceMode === 'none'
          ? '— Палитра: подбери запоминающуюся, но взрослую палитру под характер этого человека (сложные природные, архитектурные или редакционные цвета + уверенный акцент; не скатывайся в стерильно-серое, заезженный «бежевый + шалфей» и фиолетовые градиенты). Контраст текста ≥ 4.5:1.'
          : '— Палитра: выстрой цветовую систему на основе приложенного референса с контрастом текста ≥ 4.5:1.',
        `— ${fontAxis.promptSpec} Не больше 4–5 размеров текста на всю страницу (основной ≥ 16px, мелкий ≥ 14px).`,
        '— Добавь уместную тактильную анимацию появления/переключения и, если усиливает образ, авторскую графику или аккуратную визуальную схему.',
      ].join('\n'),
      referenceBlock,
      ['Фото и графика:', photoLine].join('\n'),
      [
        'Структура и интерактив:',
        '— Порядок и композицию секций придумай сам под этого психолога, не по типовой схеме. На первом экране (в пределах окна 1440×900) сразу понятно: кто специалист, с чем помогает, город/онлайн, цена и как записаться.',
        '— Обязательно встрой 1 настоящий, продуманный интерактив прямо в браузере (не сухой аккордеон!): например, интерактивный переключатель жизненных ситуаций «что происходит → почему держится → что делаем на встрече», мини-схему/диаграмму или осмысленное упражнение (если есть шкала/тест — с пометкой «не диагноз»).',
        '— Компактность без сухости: в раскрытия/вкладки убирай только второстепенные подробности (детали дипломов, правила отмены), а главные смыслы и «С чем приходят» подавай открыто и визуально. Подсказку про проверку диплома в ФИС ФРДО оставь видимой рядом с образованием.',
      ].join('\n'),
      contentBlock,
      [
        'Важные рамки:',
        '— Без визуальных и речевых штампов: никаких пилюль-бейджей над заголовками, никаких 3 одинаковых белых карточек с иконками, без нумерации разделов (01/02/03), бегущих строк, клише-метафор (карта местности, маршрут, лабиринт, клубок) и слов «бережно», «экологично», «ресурс», «путь к себе», «проработка».',
        '— Этика и язык: слово «пакет» запрещено (только «тариф»); соблюдай медстатус (без медлицензии нет «лечу», диагнозов и гарантий); отзывы не выдумывать; никаких служебных приписок вроде «демо» или «заменить на реальные».',
        tier === 'mini'
          ? '— Формат Mini: запись через мессенджеры (без формы обратной связи и без 152-ФЗ).'
          : '— Формат Medium: навигация по разделам/блогу и короткая демо-форма (2–3 поля + отдельный чекбокс 152-ФЗ).',
        '— Техника и типографика: русские «ёлочки» и длинное тире с неразрывным пробелом; без cookie-плашки; контакты без внешних переходов; относительные пути к медиа только в HTML/CSS (не в `<script>` и без `fetch()`); клавиша `Escape` не блокируется; `hover` без сдвига и `scale`; не добавлять `prefers-reduced-motion`.',
      ].join('\n'),
      'Перед кодом в 5–7 строках опиши придуманную арт-концепцию (визуальная идея, палитра, как меняется ритм блоков, в чём фишка интерактива), затем сразу выдай готовый статический `index.html` целиком (HTML, CSS и JS внутри) и список файлов `assets/`.',
    ].filter(Boolean);

    return blocks.join('\n\n');
  }

  // 2b. Naming by final screenshot
  if (stageStep === '02b') {
    const namingPrompt = prompts.find((p) => p.filename === '10-naming.md');
    const body = namingPrompt ? namingPrompt.text.trim() : '';
    return [
      body,
      '',
      `Контекст специалиста: ${cleanArchetypeTitle} (${archetype.subtitle}).`,
      'Выдай чистые готовые названия без служебных пометок, скобок вроде «заменить позже» и лишних вступлений.',
      extraContext?.trim() ? `Дополнительно: ${extraContext.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  }

  // 3. Stage 03: Surgical design polish by cropped screenshots
  if (stageStep === '03') {
    const improvePrompt = prompts.find((p) => p.filename === '03-improve-polish.md');
    const body = improvePrompt ? improvePrompt.text.trim() : '';
    return [
      body,
      '',
      `Контекст: ${tier === 'mini' ? 'визитка (без формы)' : 'многостраничник'} · ${cleanArchetypeTitle} · ${specialistNameLine}.`,
      extraContext?.trim() ? `На что обратить особое внимание: ${extraContext.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  }

  // 4. Stage 04: Russian typography & copy editor
  if (stageStep === '04') {
    return [
      'Проверь тексты и вёрстку этого сайта как шеф-редактор и корректор русского языка:',
      '',
      '1. Замени прямые кавычки на «ёлочки», дефисы в роли тире — на длинное тире (—) с неразрывным пробелом (`&nbsp;`) перед ним.',
      '2. Расставь `&nbsp;` после коротких предлогов и союзов (в, на, с, к, и, а, но, о, у, по, из, не) в заголовках и коротких абзацах, чтобы убрать висячие предлоги на 1440px и 390px.',
      '3. Убери инфобизнес-штампы («бережно», «экологично», «ресурс», «трансформация», «проработка», «путь к себе») и слово «пакет» (только «тариф»).',
      '4. Проверь медстатус из брифа (без «лечу» и диагнозов без лицензии), образование слоями + видимую подсказку проверки диплома в ФИС ФРДО и спокойный взрослый тон.',
      '5. Выдай короткий список внесённых правок и обновлённый HTML-файл целиком.',
      extraContext?.trim() ? `\nДополнительные замечания:\n${extraContext.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  }

  // 5. Stage 05: QA & compatibility check
  if (stageStep === '05') {
    return [
      'Проведи финальную техническую и редакторскую проверку готового HTML-файла:',
      '',
      '1. Адаптив на 1440px и 390px: нет горизонтального скролла, первый экран помещается в 100svh, на десктопе полноценная сетка (не узкая колонка), длина строки 58ch–66ch.',
      '2. Встраивание в оболочку сайта: без cookie-плашки, клавиша `Escape` не блокируется, относительные пути к медиа только в HTML/CSS (не в `<script>` и без `fetch()`), контакты — заглушки без переходов.',
      '3. Контент и правила: нет слова «пакет» (только «тариф»), соблюдён медстатус, нет выдуманных отзывов, подсказка ФИС ФРДО видна вне раскрытия, `hover` без сдвига и `scale`.',
      '4. Выдай короткий отчёт по 3 группам: «Критично исправить» / «Усилить» / «Готово к обложке».',
      extraContext?.trim() ? `\nПроверить отдельно:\n${extraContext.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  }

  // 6. Stage 06: Cover 1600x1000
  if (stageStep === '06') {
    const coverPrompt = prompts.find((p) => p.filename === '11-cover.md');
    const body = coverPrompt ? coverPrompt.text.trim() : '';
    return [
      body,
      '',
      `Концепт: ${cleanArchetypeTitle} · ${specialistNameLine}.`,
      extraContext?.trim() ? `Уточнения: ${extraContext.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  }

  // 7. Stage 07: Publish prep (ONLY stage where slug is actually needed for hosting file naming!)
  const publishPrompt = prompts.find((p) => p.filename === '12-publish-prep.md');
  const body = publishPrompt ? publishPrompt.text.trim() : '';
  return [
    body,
    '',
    `Параметры публикации: слаг страницы \`${slug}\` (итоговый HTML назвать \`${slug}.html\`, сложить в \`publish/${slug}/\`), тариф ${tier === 'mini' ? 'Mini' : 'Medium'}, специализация: ${cleanArchetypeTitle}.`,
    extraContext?.trim() ? `Дополнительно: ${extraContext.trim()}` : '',
  ]
    .filter(Boolean)
    .join('\n');
}
