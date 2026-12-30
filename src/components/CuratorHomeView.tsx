import { useMemo, useState } from 'react';
import { ArrowRight, Check, Copy, Shuffle } from 'lucide-react';
import type { ActiveTab, FabricData } from '../types/fabric';
import {
  COLOR_CLIMATES,
  FONT_PAIRS,
  GENERATOR_STAGE_OPTIONS,
  HERO_LAYOUTS,
  analyzeCatalogGaps,
  buildStagePromptForGpt,
  pickDesignAxesForArchetype,
  suggestSlugFromArchetype,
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
  repoSlug,
  onNavigate,
}: CuratorHomeViewProps) {
  const gaps = useMemo(
    () => analyzeCatalogGaps(data.archetypes, data.registry, data.personas),
    [data.archetypes, data.registry, data.personas]
  );

  const defaultRec = gaps.recommendations[0];
  const initialArchetype = defaultRec?.archetype ?? data.archetypes[0];
  const initialAxes = pickDesignAxesForArchetype(initialArchetype?.index ?? 1);

  const freePersonas = useMemo(
    () => data.personas.filter((p) => p.status === 'free'),
    [data.personas]
  );

  const [selectedStage, setSelectedStage] = useState<string>('02');
  const [selectedTier, setSelectedTier] = useState<'mini' | 'medium'>('mini');
  const [selectedArchetypeId, setSelectedArchetypeId] = useState<string>(
    initialArchetype?.id ?? ''
  );
  const [selectedPersonaId, setSelectedPersonaId] = useState<string>(
    defaultRec?.suggestedPersona?.id ?? freePersonas[0]?.id ?? ''
  );
  const [conceptSlug, setConceptSlug] = useState<string>(
    defaultRec ? suggestSlugFromArchetype(defaultRec.archetype) : 'mini-new'
  );
  const [heroLayoutId, setHeroLayoutId] = useState<string>(initialAxes.heroLayoutId);
  const [colorClimateId, setColorClimateId] = useState<string>(
    initialAxes.colorClimateId
  );
  const [fontPairId, setFontPairId] = useState<string>(initialAxes.fontPairId);
  const [referenceMode, setReferenceMode] = useState<ReferenceMode>('none');
  const [referenceNote, setReferenceNote] = useState<string>('');
  const [photoMode, setPhotoMode] = useState<PhotoMode>('slot');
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
      repoSlug,
      stageStep: selectedStage,
      tier: selectedTier,
      conceptSlug,
      archetype: selectedArchetype,
      persona: selectedPersona,
      prompts: data.prompts,
      referenceMode,
      referenceNote,
      photoMode,
      heroLayoutId,
      colorClimateId,
      fontPairId,
      extraContext,
    });
  }, [
    repoSlug,
    selectedStage,
    selectedTier,
    conceptSlug,
    selectedArchetype,
    selectedPersona,
    data.prompts,
    referenceMode,
    referenceNote,
    photoMode,
    heroLayoutId,
    colorClimateId,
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
    setHeroLayoutId(axes.heroLayoutId);
    setColorClimateId(axes.colorClimateId);
    setFontPairId(axes.fontPairId);
    setSelectedStage('02');
  };

  const handleRotateAxes = () => {
    const hIdx = HERO_LAYOUTS.findIndex((h) => h.id === heroLayoutId);
    const cIdx = COLOR_CLIMATES.findIndex((c) => c.id === colorClimateId);
    const fIdx = FONT_PAIRS.findIndex((f) => f.id === fontPairId);
    setHeroLayoutId(HERO_LAYOUTS[(hIdx + 1) % HERO_LAYOUTS.length].id);
    setColorClimateId(COLOR_CLIMATES[(cIdx + 1) % COLOR_CLIMATES.length].id);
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

  const showVisualAxes = selectedStage === '01' || selectedStage === '02';

  return (
    <div className="space-y-7">
      {/* Focused Page Header with Single Primary CTA */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#e6e4de] pb-5">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#1c1b19]">
            Генератор промпта для GPT
          </h1>
          <p className="text-sm text-[#5c5a54] mt-1">
            Компактный XML-промпт (~4–5 тыс. зн.) с дизайн-осями, CSS-токенами, свободным ФИО и ссылками на репо.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCopyPrompt}
          className="inline-flex items-center justify-center gap-2 bg-[#1f4d3a] text-white text-sm font-medium px-5 py-2.5 rounded-lg hover:bg-[#173b2c] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {copiedPrompt ? (
            <Check className="w-4 h-4" aria-hidden="true" />
          ) : (
            <Copy className="w-4 h-4" aria-hidden="true" />
          )}
          {copiedPrompt ? 'Промпт скопирован' : 'Скопировать промпт'}
        </button>
      </div>

      {/* Compact Single-Row Status Summary Strip */}
      <section
        aria-label="Сводка каталога"
        className="bg-white border border-[#e6e4de] rounded-xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-xs"
      >
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <div>
            <span className="text-[#6c6962]">На сайте: </span>
            <strong className="font-mono font-semibold text-[#1c1b19] tabular-nums">
              {totalPublished}
            </strong>
            <span className="text-[#8c8981] ml-1 tabular-nums">
              ({gaps.publishedMini} Mini · {gaps.publishedMedium} Medium)
            </span>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('registry')}
            className="hover:text-[#1f4d3a] transition-colors cursor-pointer"
          >
            <span className="text-[#6c6962]">В работе: </span>
            <strong className="font-mono font-semibold text-[#1c1b19] tabular-nums">
              {totalDrafts}
            </strong>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('personas')}
            className="hover:text-[#1f4d3a] transition-colors cursor-pointer"
          >
            <span className="text-[#6c6962]">Свободных ФИО: </span>
            <strong className="font-mono font-semibold text-[#1c1b19] tabular-nums">
              {totalFreePersonas}
            </strong>
            <span className="text-[#8c8981] ml-1 tabular-nums">
              ({gaps.freePersonasFemale} Ж · {gaps.freePersonasMale} М)
            </span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('map')}
          className="inline-flex items-center gap-1 font-medium text-[#1f4d3a] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
        >
          Где что лежит в репо
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </section>

      {/* Quick Priority Presets */}
      <section aria-label="Рекомендации Куратора" className="space-y-2.5">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-xs font-semibold text-[#5c5a54]">
            Что не хватает в каталоге (кликни, чтобы подставить в генератор)
          </h2>
          {gaps.recommendations.length > 3 && (
            <button
              type="button"
              onClick={() => setShowAllRecs((v) => !v)}
              className="text-xs font-medium text-[#1f4d3a] hover:underline cursor-pointer"
            >
              {showAllRecs ? 'Свернуть до 3' : `Показать все ${gaps.recommendations.length}`}
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {visibleRecs.map((rec) => {
            const isSelected = selectedArchetypeId === rec.archetype.id;
            return (
              <button
                key={rec.archetype.id}
                type="button"
                onClick={() => handleApplyRecommendation(rec)}
                className={`text-left px-4 py-3 rounded-xl border transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#eff5f1] border-[#1f4d3a]/40'
                    : 'bg-white border-[#e6e4de] hover:border-[#c9c5bb]'
                }`}
              >
                <div className="text-[13px] font-medium text-[#1c1b19] truncate">
                  {rec.archetype.name}
                </div>
                <div className="mt-1 text-xs text-[#6c6962] truncate">
                  {rec.suggestedPersona ? rec.suggestedPersona.name : 'Свободный персонаж'} ·{' '}
                  {rec.archetype.tier}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main 2-Column Workbench */}
      <section
        id="gpt-prompt-builder"
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
      >
        {/* Left: Clean Step-by-Step Controls */}
        <div className="lg:col-span-5 bg-white border border-[#e6e4de] rounded-xl p-5 space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="stage-select" className="block text-xs font-medium text-[#5c5a54]">
              Этап разработки (для отдельного чата)
            </label>
            <select
              id="stage-select"
              value={selectedStage}
              onChange={(e) => setSelectedStage(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-[#faf9f7] border border-[#dad7cf] rounded-lg text-[#1c1b19] focus:outline-none focus:border-[#1f4d3a]"
            >
              {GENERATOR_STAGE_OPTIONS.map((s) => (
                <option key={s.step} value={s.step}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-[#5c5a54]">Тариф</span>
              <div
                className="inline-flex w-full p-1 bg-[#f0eee8] rounded-lg gap-0.5"
                role="group"
                aria-label="Выбор тарифа"
              >
                {(['mini', 'medium'] as const).map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => setSelectedTier(tier)}
                    aria-pressed={selectedTier === tier}
                    className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                      selectedTier === tier
                        ? 'bg-white text-[#1c1b19] shadow-2xs'
                        : 'text-[#5c5a54] hover:text-[#1c1b19]'
                    }`}
                  >
                    {tier === 'mini' ? 'Mini' : 'Medium'}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="slug-input" className="block text-xs font-medium text-[#5c5a54]">
                Рабочий слаг
              </label>
              <input
                id="slug-input"
                type="text"
                value={conceptSlug}
                onChange={(e) => setConceptSlug(e.target.value)}
                className="w-full px-3 py-1.5 text-sm font-mono bg-[#faf9f7] border border-[#dad7cf] rounded-lg text-[#1c1b19] focus:outline-none focus:border-[#1f4d3a]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="archetype-select" className="block text-xs font-medium text-[#5c5a54]">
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
                  setHeroLayoutId(axes.heroLayoutId);
                  setColorClimateId(axes.colorClimateId);
                  setFontPairId(axes.fontPairId);
                }
              }}
              className="w-full px-3 py-2 text-sm bg-[#faf9f7] border border-[#dad7cf] rounded-lg text-[#1c1b19] focus:outline-none focus:border-[#1f4d3a]"
            >
              {data.archetypes.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} ({a.tier})
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="persona-select" className="block text-xs font-medium text-[#5c5a54]">
              Свободное ФИО и фото
            </label>
            <select
              id="persona-select"
              value={selectedPersonaId}
              onChange={(e) => setSelectedPersonaId(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-[#faf9f7] border border-[#dad7cf] rounded-lg text-[#1c1b19] focus:outline-none focus:border-[#1f4d3a]"
            >
              <option value="">Подобрать вручную</option>
              {freePersonas.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.gender === 'f' ? 'Ж' : 'М'}) · {p.id}
                </option>
              ))}
            </select>
          </div>

          {/* Design Axes (only shown on stages 01 & 02 to prevent AI template clones) */}
          {showVisualAxes && (
            <div className="space-y-3 pt-2.5 border-t border-[#f0eee8]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#1c1b19]">
                  Дизайн-оси (против однотипности)
                </span>
                <button
                  type="button"
                  onClick={handleRotateAxes}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#1f4d3a] hover:underline cursor-pointer"
                >
                  <Shuffle className="w-3 h-3" aria-hidden="true" />
                  Сменить оси
                </button>
              </div>

              <div className="space-y-2.5">
                <div className="space-y-1">
                  <label htmlFor="hero-axis-select" className="block text-[11px] font-medium text-[#6c6962]">
                    Композиция первого экрана (Hero)
                  </label>
                  <select
                    id="hero-axis-select"
                    value={heroLayoutId}
                    onChange={(e) => setHeroLayoutId(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs bg-[#faf9f7] border border-[#dad7cf] rounded-lg text-[#1c1b19] focus:outline-none focus:border-[#1f4d3a]"
                  >
                    {HERO_LAYOUTS.map((h) => (
                      <option key={h.id} value={h.id}>
                        {h.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div className="space-y-1">
                    <label htmlFor="color-axis-select" className="block text-[11px] font-medium text-[#6c6962]">
                      Палитра (:root)
                    </label>
                    <select
                      id="color-axis-select"
                      value={colorClimateId}
                      onChange={(e) => setColorClimateId(e.target.value)}
                      className="w-full px-2.5 py-1.5 text-xs bg-[#faf9f7] border border-[#dad7cf] rounded-lg text-[#1c1b19] focus:outline-none focus:border-[#1f4d3a]"
                    >
                      {COLOR_CLIMATES.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="font-axis-select" className="block text-[11px] font-medium text-[#6c6962]">
                      Шрифты (4 пары)
                    </label>
                    <select
                      id="font-axis-select"
                      value={fontPairId}
                      onChange={(e) => setFontPairId(e.target.value)}
                      className="w-full px-2.5 py-1.5 text-xs bg-[#faf9f7] border border-[#dad7cf] rounded-lg text-[#1c1b19] focus:outline-none focus:border-[#1f4d3a]"
                    >
                      {FONT_PAIRS.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>
          )}

          {selectedStage === '02' && (
            <>
              <div className="space-y-2 pt-2.5 border-t border-[#f0eee8]">
                <span className="block text-xs font-medium text-[#5c5a54]">
                  Референс (2-шаговая деконструкция)
                </span>
                <div
                  className="grid grid-cols-3 p-1 bg-[#f0eee8] rounded-lg gap-0.5"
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
                      className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                        referenceMode === mode
                          ? 'bg-white text-[#1c1b19] shadow-2xs'
                          : 'text-[#5c5a54] hover:text-[#1c1b19]'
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
                    className="w-full px-3 py-2 text-xs bg-[#faf9f7] border border-[#dad7cf] rounded-lg text-[#1c1b19] placeholder:text-[#8c8981] focus:outline-none focus:border-[#1f4d3a]"
                  />
                )}
              </div>

              <div className="space-y-1.5">
                <span className="block text-xs font-medium text-[#5c5a54]">
                  Фото персонажа
                </span>
                <div
                  className="inline-flex w-full p-1 bg-[#f0eee8] rounded-lg gap-0.5"
                  role="group"
                  aria-label="Наличие фото персонажа"
                >
                  {(
                    [
                      ['attach', 'Приложу фото'],
                      ['slot', 'Без фото (нейтральный слот)'],
                    ] as const
                  ).map(([mode, label]) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setPhotoMode(mode)}
                      aria-pressed={photoMode === mode}
                      className={`flex-1 py-1.5 px-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                        photoMode === mode
                          ? 'bg-white text-[#1c1b19] shadow-2xs'
                          : 'text-[#5c5a54] hover:text-[#1c1b19]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          <div className="space-y-1.5">
            <label htmlFor="extra-context" className="block text-xs font-medium text-[#5c5a54]">
              Доп. пожелания (необязательно)
            </label>
            <textarea
              id="extra-context"
              rows={2}
              value={extraContext}
              onChange={(e) => setExtraContext(e.target.value)}
              placeholder="Например: светлая графика, без тёмных полос..."
              className="w-full px-3 py-2 text-sm bg-[#faf9f7] border border-[#dad7cf] rounded-lg text-[#1c1b19] placeholder:text-[#8c8981] focus:outline-none focus:border-[#1f4d3a]"
            />
          </div>
        </div>

        {/* Right: Sticky Live Prompt Output */}
        <div className="lg:col-span-7 lg:sticky lg:top-6 bg-white border border-[#e6e4de] rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between gap-2 text-xs text-[#5c5a54]">
            <span className="font-medium text-[#1c1b19]">
              Готовый текст для нового чата GPT
            </span>
            <span className="font-mono tabular-nums text-[#1f4d3a] font-medium">
              {generatedPrompt.length.toLocaleString('ru-RU')} зн.
            </span>
          </div>
          <pre className="text-[12.5px] leading-relaxed text-[#2b2926] whitespace-pre-wrap font-sans bg-[#faf9f7] border border-[#f0eee8] rounded-lg p-4 max-h-[580px] overflow-y-auto">
            {generatedPrompt}
          </pre>
        </div>
      </section>
    </div>
  );
}
