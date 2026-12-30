import type { FileEntry } from '../types/fabric';

export type RepoZoneId = 'active' | 'curator' | 'resources' | 'archive';

export interface RepoMapNode {
  id: string;
  zone: RepoZoneId;
  pathLabel: string;
  prefix: string;
  exactRoot?: boolean;
  title: string;
  shortDesc: string;
  whenToUse: string;
  putHere?: string;
}

export interface RepoZoneMeta {
  id: RepoZoneId;
  title: string;
  subtitle: string;
}

export const REPO_ZONES: RepoZoneMeta[] = [
  {
    id: 'active',
    title: '1. Активная работа',
    subtitle: 'Сюда заходишь чаще всего',
  },
  {
    id: 'curator',
    title: '2. Правила и учёт Куратора',
    subtitle: 'Реестры, типажи и промпты',
  },
  {
    id: 'resources',
    title: '3. Ресурсы для сборки',
    subtitle: 'Шрифты, стили, скрипты — меняются редко',
  },
  {
    id: 'archive',
    title: '4. Старый архив и обвязка',
    subtitle: 'Можно вообще не открывать',
  },
];

export const REPO_MAP_NODES: RepoMapNode[] = [
  // Zone 1: Active
  {
    id: 'mini-drafts',
    zone: 'active',
    pathLabel: 'mini/drafts/',
    prefix: 'mini/drafts/',
    title: 'Черновики Mini в доработке',
    shortDesc: 'Топ-5 концептов на полировку: sdvg-liza, krasnaya-nit, vybrat-sebya, art-terapiya, kpt-arhitektura',
    whenToUse: 'Когда берёшь сильный концепт на этапы 3–6 (дизайн, тексты, проверка, обложка).',
    putHere: 'Новые отобранные черновики Mini — по папке на слаг (например mini/drafts/mini-kpt02/).',
  },
  {
    id: 'publish',
    zone: 'active',
    pathLabel: 'publish/',
    prefix: 'publish/',
    title: 'Готово к выкладке на хостинг',
    shortDesc: 'Раздельные файлы (<слаг>.html + assets/) + обложка + тексты и мета-поля для psy.greendiz.ru',
    whenToUse: 'На Этапе 7, когда концепт проверен и готов к загрузке на psy.greendiz.ru.',
    putHere: 'Финальные папки по слагу страницы: publish/<слаг>/<слаг>.html + assets/ + page-copy.md.',
  },
  {
    id: 'shared-photos',
    zone: 'active',
    pathLabel: 'shared/photos/',
    prefix: 'shared/photos/',
    title: 'Фото персонажей',
    shortDesc: 'unsorted/ (9 загруженных), pool/ (свободный запас), per-*/ (закреплённые), used/ (на сайте)',
    whenToUse: 'Когда добавляешь новые портреты или подбираешь фото к новому концепту.',
    putHere: 'Новые неразобранные фото загружай прямо в shared/photos/unsorted/.',
  },
  {
    id: 'mini-experiments',
    zone: 'active',
    pathLabel: 'mini/experiments/',
    prefix: 'mini/experiments/',
    title: 'Первичные пробы Mini (Этап 2)',
    shortDesc: 'Исходные прогоны первичного промпта по номерам типажей (1, 3, 5… 26) и бенчмарки',
    whenToUse: 'Когда нужно сохранить сырой прогон из GPT до отбора лучших в mini/drafts/.',
    putHere: 'Новые сырые прогоны Этапа 2 складывай сюда по номеру типажа.',
  },

  // Zone 2: Curator
  {
    id: 'catalog',
    zone: 'curator',
    pathLabel: 'catalog/',
    prefix: 'catalog/',
    title: 'Каталог, реестр и пул ФИО',
    shortDesc: '29 типажей (archetypes.md), учёт концептов (registry.md) и список ФИО/фото (personas.md)',
    whenToUse: 'Куратор обновляет эти файлы автоматически, а ты можешь смотреть их прямо в этой панели.',
  },
  {
    id: 'prompts',
    zone: 'curator',
    pathLabel: 'prompts/',
    prefix: 'prompts/',
    title: 'Промпты конвейера (00–12)',
    shortDesc: 'Инструкция Куратора (00) + рабочие промпты для всех 7 этапов создания концепта',
    whenToUse: 'Для чтения и правки формулировок после отладки. В чаты GPT удобнее копировать из «Генератора промпта».',
  },
  {
    id: 'docs',
    zone: 'curator',
    pathLabel: 'docs/',
    prefix: 'docs/',
    title: 'Регламент, журнал отладки и исследования',
    shortDesc: '7-этапный цикл (workflow.md), журнал находок (retrospective.md) и промпт Deep Research',
    whenToUse: 'Когда обсуждаем, что сработало в GPT, а что стоит поправить в процессе.',
  },
  {
    id: 'root',
    zone: 'curator',
    pathLabel: '/ (корень)',
    prefix: '',
    exactRoot: true,
    title: 'Ключевые файлы в корне',
    shortDesc: 'MAP.md (карта), AGENTS.md (правила для ИИ), STATUS.md (текущий статус), README.md',
    whenToUse: 'Ориентиры в самом начале репозитория — особенно MAP.md и правила AGENTS.md.',
  },

  // Zone 3: Resources
  {
    id: 'shared-fonts',
    zone: 'resources',
    pathLabel: 'shared/fonts/',
    prefix: 'shared/fonts/',
    title: 'Локальные шрифты (OFL)',
    shortDesc: '2–4 проверенные читаемые кириллические пары (Cormorant, Prata, Manrope, Literata и др.)',
    whenToUse: 'Подключаются на этапе сборки и публикации, чтобы шрифты не зависели от внешних CDN.',
  },
  {
    id: 'shared-styles',
    zone: 'resources',
    pathLabel: 'shared/style-library/',
    prefix: 'shared/style-library/',
    title: 'Библиотека стилей и анти-ИИ чеклист',
    shortDesc: 'Палитры, типографика, мелкая графика и список ИИ-штампов, которых избегаем',
    whenToUse: 'На эти файлы ссылаются промпты Этапов 2–4, чтобы сайты не выглядели шаблонно.',
  },
  {
    id: 'shared-tools',
    zone: 'resources',
    pathLabel: 'shared/tools/',
    prefix: 'shared/tools/',
    title: 'Скрипты автопроверки',
    shortDesc: 'check_site.py и check-site.js для автоматического прогона на Этапе 5',
    whenToUse: 'Используются на Этапе 5 для проверки ссылок, мобильной вёрстки и правил psy.greendiz.ru.',
  },
  {
    id: 'medium-demos',
    zone: 'resources',
    pathLabel: 'medium/ и mini/demos/',
    prefix: 'medium/',
    title: 'Medium-черновики и эталонные демо Mini',
    shortDesc: 'Наработки по тарифу Medium и 3 опорных демо-примера Mini',
    whenToUse: 'Как ориентир по качеству или когда переходим к расширению линейки Medium.',
  },

  // Zone 4: Archive
  {
    id: 'archive-early',
    zone: 'archive',
    pathLabel: 'archive/early-drafts/',
    prefix: 'archive/early-drafts/',
    title: 'Ранние пробы прошлого поколения',
    shortDesc: 'Сюда перенесли 7 уникальных ранних HTML из unsorted/ (6 дублей удалены)',
    whenToUse: 'Просто хранится, чтобы ничего не пропало. В текущей работе открывать не нужно.',
  },
  {
    id: 'archive-legacy',
    zone: 'archive',
    pathLabel: 'archive/legacy-catalog/',
    prefix: 'archive/legacy-catalog/',
    title: 'Старый октябрьский каталог',
    shortDesc: 'Предыдущая версия структуры и файлов до запуска фабрики',
    whenToUse: 'Архив для истории — можно не открывать.',
  },
];

export const QUICK_WHERE_TO_PUT: Array<{
  id: string;
  task: string;
  path: string;
  nodeId: string;
}> = [
  {
    id: 'put-photos',
    task: 'Загрузить новые фото психологов',
    path: 'shared/photos/unsorted/',
    nodeId: 'shared-photos',
  },
  {
    id: 'put-draft',
    task: 'Положить сильный черновик Mini в работу',
    path: 'mini/drafts/<слаг>/',
    nodeId: 'mini-drafts',
  },
  {
    id: 'put-publish',
    task: 'Сложить готовый сайт для хостинга',
    path: 'publish/<слаг>/',
    nodeId: 'publish',
  },
  {
    id: 'put-experiment',
    task: 'Сохранить первичный прогон из GPT',
    path: 'mini/experiments/',
    nodeId: 'mini-experiments',
  },
];

export function getFilesForNode(files: FileEntry[], node: RepoMapNode): FileEntry[] {
  if (node.exactRoot) {
    return files.filter((f) => !f.path.includes('/'));
  }
  if (node.id === 'medium-demos') {
    return files.filter(
      (f) => f.path.startsWith('medium/') || f.path.startsWith('mini/demos/')
    );
  }
  return files.filter((f) => f.path.startsWith(node.prefix));
}

export function getImmediateChildrenSummary(
  nodeFiles: FileEntry[],
  prefix: string
): Array<{ name: string; isDir: boolean; fileCount: number; totalBytes: number }> {
  const map = new Map<
    string,
    { name: string; isDir: boolean; fileCount: number; totalBytes: number }
  >();

  for (const file of nodeFiles) {
    const rel = prefix && file.path.startsWith(prefix) ? file.path.slice(prefix.length) : file.path;
    const slashIdx = rel.indexOf('/');
    const isDir = slashIdx !== -1;
    const name = isDir ? `${rel.slice(0, slashIdx)}/` : rel;

    const existing = map.get(name);
    if (existing) {
      existing.fileCount += 1;
      existing.totalBytes += file.size;
    } else {
      map.set(name, {
        name,
        isDir,
        fileCount: 1,
        totalBytes: file.size,
      });
    }
  }

  return Array.from(map.values()).sort((a, b) => {
    if (a.isDir !== b.isDir) return a.isDir ? -1 : 1;
    return a.name.localeCompare(b.name, 'ru');
  });
}

export function searchRepoFiles(files: FileEntry[], query: string, limit = 25): FileEntry[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return files
    .filter((f) => f.path.toLowerCase().includes(q))
    .slice(0, limit);
}
