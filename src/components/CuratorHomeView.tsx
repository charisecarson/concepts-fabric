import { useMemo, useState } from 'react';
import { ArrowRight, Check, Copy, Shuffle } from 'lucide-react';
import type { ActiveTab, FabricData } from '../types/fabric';
import {
  FONT_PAIRS,
  GENERATOR_STAGE_OPTIONS,
  analyzeCatalogGaps,
  buildStagePromptForGpt,
  pickDesignAxesForArchetype,
  suggestSlugFromArchetype,
  type ContentSourceMode,
  type GapRecommendation,
  type PhotoMode,
  type ReferenceMode,
} from '../lib/curatorUtils';

interface CuratorHomeViewProps {
  data: FabricData;
  repoSlug: string;
  onNavigate: (tab: ActiveTab) => void;
}

export function CuratorHomeView({
  data,
  onNavigate,
}: CuratorHomeViewProps) {
  const gaps = useMemo(
    () => analyzeCatalogGaps(data.archetypes, data.registry, data.personas),
    [data.archetypes, data.registry, data.personas]
  );

  const defaultRec = gaps.recommendations[0];
  const initialArchetype = defaultRec?.archetype ?? data.archetypes[0];
  const initialAxes = pickDesignAxesForArchetype(initialArchetype?.index ?? 1);

  const selectablePersonas = useMemo(
    () => data.personas.filter((p) => p.status === 'free' || p.status === 'reserved'),
    [data.personas]
  );

  const [selectedStage, setSelectedStage] = useState<string>('01');
  const [selectedTier, setSelectedTier] = useState<'mini' | 'medium'>('mini');
  const [selectedArchetypeId, setSelectedArchetypeId] = useState<string>(
    initialArchetype?.id ?? ''
  );
  const [selectedPersonaId, setSelectedPersonaId] = useState<string>(
    defaultRec?.suggestedPersona?.id ?? selectablePersonas[0]?.id ?? ''
  );
  const [conceptSlug, setConceptSlug] = useState<string>(
    defaultRec ? suggestSlugFromArchetype(defaultRec.archetype) : 'mini-new'
  );
  const [fontPairId, setFontPairId] = useState<string>(initialAxes.fontPairId);
  const [referenceMode, setReferenceMode] = useState<ReferenceMode>('none');
  const [referenceNote, setReferenceNote] = useState<string>('');
  const [photoMode, setPhotoMode] = useState<PhotoMode>('generate');
  const [contentSourceMode, setContentSourceMode] = useState<ContentSourceMode>('matrix');
  const [extraContext, setExtraContext] = useState<string>('');
  const [showAllRecs, setShowAllRecs] = useState<boolean>(false);
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  const selectedArchetype = useMemo(
    () =>
      data.archetypes.find((a) => a.id === selectedArchetypeId) ??
      data.archetypes[0],
    [data.archetypes, selectedArchetypeId]
  );

  const selectedPersona = useMemo(
    () => data.personas.find((p) => p.id === selectedPersonaId) ?? null,
    [data.personas, selectedPersonaId]
  );

  const generatedPrompt = useMemo(() => {
    if (!selectedArchetype) return '';
    return buildStagePromptForGpt({
      stageStep: selectedStage,
      tier: selectedTier,
      conceptSlug,
      archetype: selectedArchetype,
      persona: selectedPersona,
      prompts: data.prompts,
      referenceMode,
      referenceNote,
      photoMode,
      contentSourceMode,
      fontPairId,
      extraContext,
    });
  }, [
    selectedStage,
    selectedTier,
    conceptSlug,
    selectedArchetype,
    selectedPersona,
    data.prompts,
    referenceMode,
    referenceNote,
    photoMode,
    contentSourceMode,
    fontPairId,
    extraContext,
  ]);

  const handleApplyRecommendation = (rec: GapRecommendation) => {
    setSelectedArchetypeId(rec.archetype.id);
    setSelectedTier(rec.targetTier);
    setConceptSlug(suggestSlugFromArchetype(rec.archetype));
    if (rec.suggestedPersona) {
      setSelectedPersonaId(rec.suggestedPersona.id);
    }
    const axes = pickDesignAxesForArchetype(rec.archetype.index);
    setFontPairId(axes.fontPairId);
    setSelectedStage('01');
  };

  const handleRotateFontPair = () => {
    const fIdx = FONT_PAIRS.findIndex((f) => f.id === fontPairId);
    setFontPairId(FONT_PAIRS[(fIdx + 1) % FONT_PAIRS.length].id);
  };

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(generatedPrompt);
    } catch {
      // Fallback for headless browser environments
    }
    setCopiedPrompt(true);
    window.setTimeout(() => setCopiedPrompt(false), 2000);
  };

  const totalPublished = gaps.publishedMini + gaps.publishedMedium;
  const totalDrafts = gaps.draftMini + gaps.draftMedium;
  const totalFreePersonas = gaps.freePersonasFemale + gaps.freePersonasMale;
  const visibleRecs = showAllRecs
    ? gaps.recommendations
    : gaps.recommendations.slice(0, 3);

  const showVisualAxes = selectedStage === '02';
  const showSlugInput = selectedStage === '07';
  const showArchetypeAndPersona =
    selectedStage !== '02' || contentSourceMode === 'brief';
  const showTierToggle =
    selectedStage === '01' ||
    selectedStage === '02' ||
    selectedStage === '03' ||
    selectedStage === '07';

  const currentStageMeta = useMemo(
    () =>
      GENERATOR_STAGE_OPTIONS.find((s) => s.step === selectedStage) ??
      GENERATOR_STAGE_OPTIONS[0],
    [selectedStage]
  );

  return (
    <div className="space-y-6">
      {/* Crisp Page Header + Inline Unboxed Catalog Metrics */}
      <header className="border-b border-[#E4E4E7] pb-5 space-y-2.5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-[#111113]">
            Генератор промпта для GPT
          </h1>
          <button
            type="button"
            onClick={() => onNavigate('map')}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#52525B] hover:text-[#111113] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Где что лежит в репо
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        <div
          aria-label="Сводка каталога"
          className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#71717A]"
        >
          <span>
            На сайте{' '}
            <strong className="font-mono font-semibold text-[#111113] tabular-nums">
              {totalPublished}
            </strong>
            <span className="ml-1 tabular-nums">
              ({gaps.publishedMini} Mini · {gaps.publishedMedium} Medium)
            </span>
          </span>

          <span className="text-[#D4D4D8]" aria-hidden="true">·</span>

          <button
            type="button"
            onClick={() => onNavigate('registry')}
            className="hover:text-[#111113] transition-colors cursor-pointer"
          >
            В работе{' '}
            <strong className="font-mono font-semibold text-[#111113] tabular-nums">
              {totalDrafts}
            </strong>
          </button>

          <span className="text-[#D4D4D8]" aria-hidden="true">·</span>

          <button
            type="button"
            onClick={() => onNavigate('personas')}
            className="hover:text-[#111113] transition-colors cursor-pointer"
          >
            Свободных ФИО{' '}
            <strong className="font-mono font-semibold text-[#111113] tabular-nums">
              {totalFreePersonas}
            </strong>
            <span className="ml-1 tabular-nums">
              ({gaps.freePersonasFemale} Ж · {gaps.freePersonasMale} М)
            </span>
          </button>
        </div>
      </header>

      {/* Compact Quick-Fill Priority Strip */}
      <section aria-label="Рекомендации Куратора" className="space-y-2">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-xs font-medium text-[#71717A]">
            Не хватает в каталоге — кликни, чтобы подставить
          </h2>
          {gaps.recommendations.length > 3 && (
            <button
              type="button"
              onClick={() => setShowAllRecs((v) => !v)}
              className="text-xs font-medium text-[#52525B] hover:text-[#111113] transition-colors cursor-pointer"
            >
              {showAllRecs ? 'Свернуть' : `Показать все ${gaps.recommendations.length}`}
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-[#E4E4E7] border border-[#E4E4E7] rounded-lg overflow-hidden">
          {visibleRecs.map((rec) => {
            const isSelected = selectedArchetypeId === rec.archetype.id;
            return (
              <button
                key={rec.archetype.id}
                type="button"
                onClick={() => handleApplyRecommendation(rec)}
                className={`text-left px-3.5 py-2.5 transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#F4F4F5]'
                    : 'bg-white hover:bg-[#FAFAFA]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-[12.5px] truncate ${
                      isSelected
                        ? 'font-semibold text-[#111113]'
                        : 'font-medium text-[#27272A]'
                    }`}
                  >
                    {rec.archetype.name}
                  </span>
                  {isSelected && (
                    <Check
                      className="w-3.5 h-3.5 text-[#111113] shrink-0"
                      aria-hidden="true"
                    />
                  )}
                </div>
                <div className="mt-0.5 text-[11.5px] text-[#71717A] truncate">
                  {rec.suggestedPersona ? rec.suggestedPersona.name : 'Свободный персонаж'} ·{' '}
                  {rec.archetype.tier}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main 2-Column Workbench: Open Settings Left + Clean Prompt Document Right */}
      <section
        id="gpt-prompt-builder"
        className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-start pt-1"
      >
        {/* Left: Unboxed Architectural Controls */}
        <div className="lg:col-span-5 space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="stage-select" className="block text-xs font-medium text-[#3F3F46]">
              Что делаем в этом чате
            </label>
            <select
              id="stage-select"
              value={selectedStage}
              onChange={(e) => setSelectedStage(e.target.value)}
              className="w-full px-3 py-2 text-[13.5px] bg-white border border-[#D4D4D8] rounded-md text-[#111113] hover:border-[#A1A1AA] focus:outline-none focus:border-[#111113] transition-colors"
            >
              {GENERATOR_STAGE_OPTIONS.map((s) => (
                <option key={s.step} value={s.step}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          {(showTierToggle || showSlugInput) && (
            <div className={`grid gap-3 ${showTierToggle && showSlugInput ? 'grid-cols-2' : 'grid-cols-1'}`}>
              {showTierToggle && (
                <div className="space-y-1.5">
                  <span className="block text-xs font-medium text-[#3F3F46]">Формат сайта</span>
                  <div
                    className="inline-flex w-full p-0.5 bg-[#F4F4F5] border border-[#E4E4E7] rounded-md gap-0.5"
                    role="group"
                    aria-label="Выбор тарифа"
                  >
                    {(['mini', 'medium'] as const).map((tier) => (
                      <button
                        key={tier}
                        type="button"
                        onClick={() => setSelectedTier(tier)}
                        aria-pressed={selectedTier === tier}
                        className={`flex-1 py-1.5 text-xs font-medium rounded-[5px] transition-colors cursor-pointer ${
                          selectedTier === tier
                            ? 'bg-white text-[#111113] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                            : 'text-[#52525B] hover:text-[#111113]'
                        }`}
                      >
                        {tier === 'mini' ? 'Mini (визитка)' : 'Medium (многостр.)'}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {showSlugInput && (
                <div className="space-y-1.5">
                  <label htmlFor="slug-input" className="block text-xs font-medium text-[#3F3F46]">
                    Слаг страницы на хостинге
                  </label>
                  <input
                    id="slug-input"
                    type="text"
                    value={conceptSlug}
                    onChange={(e) => setConceptSlug(e.target.value)}
                    className="w-full px-3 py-1.5 text-[13px] font-mono bg-white border border-[#D4D4D8] rounded-md text-[#111113] hover:border-[#A1A1AA] focus:outline-none focus:border-[#111113] transition-colors"
                  />
                </div>
              )}
            </div>
          )}

          {selectedStage === '02' && (
            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-[#3F3F46]">
                Источник текстов и биографии
              </span>
              <div
                className="inline-flex w-full p-0.5 bg-[#F4F4F5] border border-[#E4E4E7] rounded-md gap-0.5"
                role="group"
                aria-label="Источник текстов специалиста"
              >
                {(
                  [
                    ['matrix', 'Приложу матрицу (шаг 1)'],
                    ['brief', 'Взять бриф типажа'],
                  ] as const
                ).map(([mode, label]) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setContentSourceMode(mode)}
                    aria-pressed={contentSourceMode === mode}
                    className={`flex-1 py-1.5 px-2 text-xs font-medium rounded-[5px] transition-colors cursor-pointer whitespace-nowrap ${
                      contentSourceMode === mode
                        ? 'bg-white text-[#111113] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                        : 'text-[#52525B] hover:text-[#111113]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              {contentSourceMode === 'matrix' && (
                <p className="text-[11.5px] text-[#71717A] leading-snug pt-0.5">
                  Типаж и ФИО берутся из матрицы и в промпт не дублируются. Если собираешь без матрицы — переключи на «Взять бриф типажа».
                </p>
              )}
            </div>
          )}

          {showArchetypeAndPersona && (
            <div className="space-y-4 pt-3 border-t border-[#F0F0F2]">
              <div className="space-y-1.5">
                <label htmlFor="archetype-select" className="block text-xs font-medium text-[#3F3F46]">
                  Типаж психолога
                </label>
                <select
                  id="archetype-select"
                  value={selectedArchetypeId}
                  onChange={(e) => {
                    const id = e.target.value;
                    setSelectedArchetypeId(id);
                    const found = data.archetypes.find((a) => a.id === id);
                    if (found) {
                      setConceptSlug(suggestSlugFromArchetype(found));
                      const axes = pickDesignAxesForArchetype(found.index);
                      setFontPairId(axes.fontPairId);
                    }
                  }}
                  className="w-full px-3 py-2 text-[13.5px] bg-white border border-[#D4D4D8] rounded-md text-[#111113] hover:border-[#A1A1AA] focus:outline-none focus:border-[#111113] transition-colors"
                >
                  {data.archetypes.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} ({a.tier})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="persona-select" className="block text-xs font-medium text-[#3F3F46]">
                  Имя психолога (свободные и в резерве)
                </label>
                <select
                  id="persona-select"
                  value={selectedPersonaId}
                  onChange={(e) => setSelectedPersonaId(e.target.value)}
                  className="w-full px-3 py-2 text-[13.5px] bg-white border border-[#D4D4D8] rounded-md text-[#111113] hover:border-[#A1A1AA] focus:outline-none focus:border-[#111113] transition-colors"
                >
                  <option value="">Придумать новое имя (без «Веры»)</option>
                  {selectablePersonas.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.gender === 'f' ? 'Ж' : 'М'})
                      {p.status === 'reserved' ? ' · в резерве' : ''}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* Typography Pair (only shown on Stage 02 build) */}
          {showVisualAxes && (
            <div className="space-y-2 pt-3.5 border-t border-[#F0F0F2]">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="font-axis-select" className="text-xs font-medium text-[#3F3F46]">
                  Шрифтовая пара (4 проверенные)
                </label>
                <button
                  type="button"
                  onClick={handleRotateFontPair}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#52525B] hover:text-[#111113] transition-colors cursor-pointer"
                >
                  <Shuffle className="w-3 h-3" aria-hidden="true" />
                  Сменить
                </button>
              </div>
              <select
                id="font-axis-select"
                value={fontPairId}
                onChange={(e) => setFontPairId(e.target.value)}
                className="w-full px-3 py-2 text-[13.5px] bg-white border border-[#D4D4D8] rounded-md text-[#111113] hover:border-[#A1A1AA] focus:outline-none focus:border-[#111113] transition-colors"
              >
                {FONT_PAIRS.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          {selectedStage === '02' && (
            <div className="space-y-3.5 pt-3.5 border-t border-[#F0F0F2]">
              <div className="space-y-1.5">
                <span className="block text-xs font-medium text-[#3F3F46]">
                  Референс к сообщению
                </span>
                <div
                  className="grid grid-cols-3 p-0.5 bg-[#F4F4F5] border border-[#E4E4E7] rounded-md gap-0.5"
                  role="group"
                  aria-label="Наличие и тип референса"
                >
                  {(
                    [
                      ['none', 'Без рефа'],
                      ['site', 'Сайт'],
                      ['mood', 'Картинка / арт'],
                    ] as const
                  ).map(([mode, label]) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setReferenceMode(mode)}
                      aria-pressed={referenceMode === mode}
                      className={`py-1.5 px-2 text-xs font-medium rounded-[5px] transition-colors cursor-pointer whitespace-nowrap ${
                        referenceMode === mode
                          ? 'bg-white text-[#111113] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                          : 'text-[#52525B] hover:text-[#111113]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                {referenceMode !== 'none' && (
                  <input
                    id="reference-note-input"
                    type="text"
                    value={referenceNote}
                    onChange={(e) => setReferenceNote(e.target.value)}
                    placeholder={
                      referenceMode === 'site'
                        ? 'Что взять: ритм первого экрана и сетку, цвета свои'
                        : 'Что перенести: свет, палитру и характер графики'
                    }
                    className="w-full px-3 py-2 text-xs bg-white border border-[#D4D4D8] rounded-md text-[#111113] placeholder:text-[#A1A1AA] hover:border-[#A1A1AA] focus:outline-none focus:border-[#111113] transition-colors"
                  />
                )}
              </div>

              <div className="space-y-1.5">
                <span className="block text-xs font-medium text-[#3F3F46]">
                  Фото персонажа
                </span>
                <div
                  className="grid grid-cols-3 p-0.5 bg-[#F4F4F5] border border-[#E4E4E7] rounded-md gap-0.5"
                  role="group"
                  aria-label="Наличие фото персонажа"
                >
                  {(
                    [
                      ['generate', 'Сгенерирует модель'],
                      ['attach', 'Приложу фото'],
                      ['slot', 'Слот без фото'],
                    ] as const
                  ).map(([mode, label]) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setPhotoMode(mode)}
                      aria-pressed={photoMode === mode}
                      className={`py-1.5 px-1.5 text-[11.5px] font-medium rounded-[5px] transition-colors cursor-pointer whitespace-nowrap truncate ${
                        photoMode === mode
                          ? 'bg-white text-[#111113] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                          : 'text-[#52525B] hover:text-[#111113]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="space-y-1.5 pt-3 border-t border-[#F0F0F2]">
            <label htmlFor="extra-context" className="block text-xs font-medium text-[#3F3F46]">
              {selectedStage === '02' && contentSourceMode === 'matrix'
                ? 'Текст матрицы или доп. пожелания (оставь пустым, если прикрепляешь .md-файл)'
                : 'Доп. пожелания (необязательно)'}
            </label>
            <textarea
              id="extra-context"
              rows={3}
              value={extraContext}
              onChange={(e) => setExtraContext(e.target.value)}
              placeholder={
                selectedStage === '02' && contentSourceMode === 'matrix'
                  ? 'Можно вставить тексты из шага 1 сюда или оставить пустым и прикрепить файл content-matrix.md в чат...'
                  : 'Например: акцент на спокойную графику, без тёмных полос...'
              }
              className="w-full px-3 py-2 text-[13.5px] bg-white border border-[#D4D4D8] rounded-md text-[#111113] placeholder:text-[#A1A1AA] hover:border-[#A1A1AA] focus:outline-none focus:border-[#111113] transition-colors"
            />
          </div>
        </div>

        {/* Right: Single-Elevation Studio Document Panel (Zero Nested Boxes) */}
        <div className="lg:col-span-7 lg:sticky lg:top-6 bg-[#FAFAFA] border border-[#E4E4E7] rounded-lg overflow-hidden">
          <div className="flex items-center justify-between gap-2 px-4 py-2.5 bg-white border-b border-[#E4E4E7]">
            <span className="text-xs font-semibold text-[#111113]">
              Готовый промпт для чата GPT
            </span>
            <span className="font-mono text-[11.5px] tabular-nums text-[#71717A]">
              {generatedPrompt.length.toLocaleString('ru-RU')} зн.
            </span>
          </div>

          <pre className="text-[12.5px] leading-[1.65] text-[#18181B] whitespace-pre-wrap font-sans px-5 py-4 max-h-[420px] overflow-y-auto">
            {generatedPrompt}
          </pre>

          <div className="px-4 py-3 bg-white border-t border-[#E4E4E7] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-[11.5px] text-[#52525B] leading-relaxed">
              {currentStageMeta.nextStepHint}
            </p>
            <button
              type="button"
              onClick={handleCopyPrompt}
              className={`inline-flex items-center justify-center gap-2 text-white text-[13px] font-medium px-4 py-2 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                copiedPrompt
                  ? 'bg-[#15803D]'
                  : 'bg-[#111113] hover:bg-[#27272A]'
              }`}
            >
              {copiedPrompt ? (
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              {copiedPrompt ? 'Скопировано' : 'Скопировать промпт'}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
