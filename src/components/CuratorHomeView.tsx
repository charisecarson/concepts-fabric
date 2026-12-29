import { useMemo, useRef, useState } from 'react';
import { Check, Copy, Sparkles, ArrowRight } from 'lucide-react';
import type { ActiveTab, FabricData } from '../types/fabric';
import {
  analyzeCatalogGaps,
  buildStagePromptForGpt,
  suggestSlugFromArchetype,
  type GapRecommendation,
  type PhotoMode,
  type ReferenceMode,
} from '../lib/curatorUtils';

interface CuratorHomeViewProps {
  data: FabricData;
  repoSlug: string;
  onRepoSlugChange: (value: string) => void;
  onNavigate: (tab: ActiveTab) => void;
}

export function CuratorHomeView({
  data,
  repoSlug,
  onRepoSlugChange,
  onNavigate,
}: CuratorHomeViewProps) {
  const gaps = useMemo(
    () => analyzeCatalogGaps(data.archetypes, data.registry, data.personas),
    [data.archetypes, data.registry, data.personas]
  );

  const defaultRec = gaps.recommendations[0];
  const freePersonas = useMemo(
    () => data.personas.filter((p) => p.status === 'free'),
    [data.personas]
  );

  const [selectedStage, setSelectedStage] = useState<string>('02');
  const [selectedTier, setSelectedTier] = useState<'mini' | 'medium'>('mini');
  const [selectedArchetypeId, setSelectedArchetypeId] = useState<string>(
    defaultRec?.archetype.id ?? data.archetypes[0]?.id ?? ''
  );
  const [selectedPersonaId, setSelectedPersonaId] = useState<string>(
    defaultRec?.suggestedPersona?.id ?? freePersonas[0]?.id ?? ''
  );
  const [conceptSlug, setConceptSlug] = useState<string>(
    defaultRec ? suggestSlugFromArchetype(defaultRec.archetype) : 'mini-new'
  );
  const [referenceMode, setReferenceMode] = useState<ReferenceMode>('none');
  const [referenceNote, setReferenceNote] = useState<string>('');
  const [photoMode, setPhotoMode] = useState<PhotoMode>('slot');
  const [extraContext, setExtraContext] = useState<string>('');
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  const builderRef = useRef<HTMLElement | null>(null);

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
    extraContext,
  ]);

  const handleApplyRecommendation = (rec: GapRecommendation) => {
    setSelectedArchetypeId(rec.archetype.id);
    setSelectedTier(rec.targetTier);
    setConceptSlug(suggestSlugFromArchetype(rec.archetype));
    if (rec.suggestedPersona) {
      setSelectedPersonaId(rec.suggestedPersona.id);
    }
    setSelectedStage('02');
    builderRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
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

  return (
    <div className="space-y-12">
      {/* Curator Hero + Repo Sync Slug */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start border-b border-[#e4e2dc] pb-10">
        <div className="lg:col-span-7 space-y-4">
          <p className="text-xs font-medium text-[#5e5c56] tracking-wide">
            Кураторский центр · Greendiz Psy · psy.greendiz.ru
          </p>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#191918] leading-[1.15]">
            Фабрика концептов и генератор промптов
          </h1>
          <p className="text-[15px] leading-relaxed text-[#4b4944] max-w-[62ch]">
            Все файлы конвейера (<span className="font-mono text-xs text-[#191918]">docs/</span>,{' '}
            <span className="font-mono text-xs text-[#191918]">catalog/</span>,{' '}
            <span className="font-mono text-xs text-[#191918]">prompts/</span>,{' '}
            <span className="font-mono text-xs text-[#191918]">shared/</span>,{' '}
            <span className="font-mono text-xs text-[#191918]">publish/</span>) лежат прямо в корне этого
            репозитория. Здесь мы отслеживаем пробелы каталога, правим инструкции после отладки и собираем
            готовые промпты со ссылками для отдельных чатов GPT под каждый из 7 этапов.
          </p>
        </div>

        <div className="lg:col-span-5 bg-white border border-[#e4e2dc] rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="repo-slug-input"
              className="text-xs font-semibold text-[#191918]"
            >
              GitHub-репозиторий для raw-ссылок в промптах
            </label>
            <span className="font-mono text-[11px] text-[#5e5c56]">ветка main</span>
          </div>
          <input
            id="repo-slug-input"
            type="text"
            value={repoSlug}
            onChange={(e) => onRepoSlugChange(e.target.value)}
            placeholder="charisecarson/concepts-fabric"
            className="w-full px-3 py-2 text-sm font-mono bg-[#faf9f7] border border-[#d8d5cd] rounded-lg text-[#191918] focus:outline-none focus:border-[#254b3b]"
          />
          <p className="text-xs text-[#5e5c56] leading-relaxed">
            Укажи имя нового репозитория после синхронизации из AI Studio — все ссылки{' '}
            <span className="font-mono text-[#191918]">raw.githubusercontent.com</span> в конструкторе
            промптов ниже обновятся автоматически.
          </p>
        </div>
      </section>

      {/* Catalog Statistics Strip */}
      <section aria-label="Статистика каталога" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#e4e2dc] rounded-xl p-5">
          <div className="text-xs text-[#5e5c56]">Опубликовано на сайте</div>
          <div className="mt-2 text-2xl font-semibold text-[#191918] font-mono tabular-nums">
            {totalPublished}
          </div>
          <div className="mt-1 text-xs text-[#5e5c56] tabular-nums">
            {gaps.publishedMini} Mini · {gaps.publishedMedium} Medium
          </div>
        </div>
        <div className="bg-white border border-[#e4e2dc] rounded-xl p-5">
          <div className="text-xs text-[#5e5c56]">В работе и черновиках</div>
          <div className="mt-2 text-2xl font-semibold text-[#191918] font-mono tabular-nums">
            {totalDrafts}
          </div>
          <button
            type="button"
            onClick={() => onNavigate('registry')}
            className="mt-1 text-xs font-medium text-[#254b3b] hover:underline cursor-pointer"
          >
            Открыть реестр →
          </button>
        </div>
        <div className="bg-white border border-[#e4e2dc] rounded-xl p-5">
          <div className="text-xs text-[#5e5c56]">Продано клиентам</div>
          <div className="mt-2 text-2xl font-semibold text-[#191918] font-mono tabular-nums">
            {gaps.soldTotal}
          </div>
          <div className="mt-1 text-xs text-[#5e5c56]">
            Учёт в <span className="font-mono">catalog/registry.md</span>
          </div>
        </div>
        <div className="bg-white border border-[#e4e2dc] rounded-xl p-5">
          <div className="text-xs text-[#5e5c56]">Свободных ФИО в пуле</div>
          <div className="mt-2 text-2xl font-semibold text-[#191918] font-mono tabular-nums">
            {gaps.freePersonasFemale + gaps.freePersonasMale}
          </div>
          <button
            type="button"
            onClick={() => onNavigate('personas')}
            className="mt-1 text-xs font-medium text-[#254b3b] hover:underline cursor-pointer"
          >
            {gaps.freePersonasFemale} Ж · {gaps.freePersonasMale} М →
          </button>
        </div>
      </section>

      {/* Curator Recommendations: What is Missing in the Catalog */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="text-xl font-semibold text-[#191918]">
              Чего не хватает в каталоге: приоритетные Mini
            </h2>
            <p className="text-sm text-[#5e5c56] mt-1">
              Автоподбор по <span className="font-mono text-xs text-[#191918]">catalog/registry.json</span>:
              сначала базовые Tier 1 без готового Mini и усиление баланса мужских/женских типажей.
            </p>
          </div>
        </div>

        <div className="bg-white border border-[#e4e2dc] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#e4e2dc] bg-[#faf9f7] text-xs font-medium text-[#5e5c56]">
                  <th className="py-3 px-4">Типаж</th>
                  <th className="py-3 px-4">Почему сейчас</th>
                  <th className="py-3 px-4">Свободный персонаж</th>
                  <th className="py-3 px-4 text-right">Действие</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eeece7]">
                {gaps.recommendations.map((rec) => (
                  <tr key={rec.archetype.id} className="hover:bg-[#faf9f7] transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-[#191918]">{rec.archetype.name}</div>
                      <div className="text-xs text-[#5e5c56] mt-0.5">
                        <span className="font-mono">{rec.archetype.id}</span> · {rec.archetype.subtitle}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#4b4944]">
                      {rec.reason}
                    </td>
                    <td className="py-3.5 px-4 text-xs">
                      {rec.suggestedPersona ? (
                        <div>
                          <div className="font-medium text-[#191918]">
                            {rec.suggestedPersona.name}
                          </div>
                          <div className="font-mono text-[11px] text-[#5e5c56]">
                            {rec.suggestedPersona.photo}
                          </div>
                        </div>
                      ) : (
                        <span className="text-[#5e5c56]">Подобрать вручную</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleApplyRecommendation(rec)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#254b3b] hover:underline cursor-pointer"
                      >
                        Собрать промпт
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Self-Contained GPT Stage Prompt Builder */}
      <section ref={builderRef} id="gpt-prompt-builder" className="space-y-4 scroll-mt-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-[#191918] flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#254b3b]" aria-hidden="true" />
              Готовый промпт для нового чата GPT
            </h2>
            <p className="text-sm text-[#5e5c56] mt-1">
              Выбери этап (01–07), типаж и свободного персонажа — получишь самодостаточный промпт с
              raw-ссылками на репо и вшитой инструкцией этапа.
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopyPrompt}
            className="inline-flex items-center justify-center gap-2 bg-[#254b3b] text-white text-sm font-medium px-5 py-2.5 rounded-lg hover:bg-[#1d3c2f] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copiedPrompt ? (
              <Check className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Copy className="w-4 h-4" aria-hidden="true" />
            )}
            {copiedPrompt ? 'Промпт скопирован' : 'Скопировать промпт для GPT'}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Controls */}
          <div className="lg:col-span-5 bg-white border border-[#e4e2dc] rounded-xl p-5 space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="stage-select" className="block text-xs font-medium text-[#5e5c56]">
                Этап разработки (для отдельного чата)
              </label>
              <select
                id="stage-select"
                value={selectedStage}
                onChange={(e) => setSelectedStage(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#faf9f7] border border-[#d8d5cd] rounded-lg text-[#191918] focus:outline-none focus:border-[#254b3b]"
              >
                {data.workflowStages.map((s) => (
                  <option key={s.step} value={s.step}>
                    {s.step}. {s.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <span className="block text-xs font-medium text-[#5e5c56]">Тариф</span>
                <div
                  className="inline-flex w-full p-1 bg-[#eceae4] rounded-lg gap-0.5"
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
                          ? 'bg-white text-[#191918] shadow-xs'
                          : 'text-[#5e5c56] hover:text-[#191918]'
                      }`}
                    >
                      {tier === 'mini' ? 'Mini' : 'Medium'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="slug-input" className="block text-xs font-medium text-[#5e5c56]">
                  Рабочий слаг
                </label>
                <input
                  id="slug-input"
                  type="text"
                  value={conceptSlug}
                  onChange={(e) => setConceptSlug(e.target.value)}
                  className="w-full px-3 py-1.5 text-sm font-mono bg-[#faf9f7] border border-[#d8d5cd] rounded-lg text-[#191918] focus:outline-none focus:border-[#254b3b]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="archetype-select" className="block text-xs font-medium text-[#5e5c56]">
                Типаж психолога (29)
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
                  }
                }}
                className="w-full px-3 py-2 text-sm bg-[#faf9f7] border border-[#d8d5cd] rounded-lg text-[#191918] focus:outline-none focus:border-[#254b3b]"
              >
                {data.archetypes.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name} ({a.tier})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="persona-select" className="block text-xs font-medium text-[#5e5c56]">
                Персонаж (свободные ФИО и фото)
              </label>
              <select
                id="persona-select"
                value={selectedPersonaId}
                onChange={(e) => setSelectedPersonaId(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#faf9f7] border border-[#d8d5cd] rounded-lg text-[#191918] focus:outline-none focus:border-[#254b3b]"
              >
                <option value="">Подобрать вручную</option>
                {freePersonas.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.gender === 'f' ? 'Ж' : 'М'}) · {p.id}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2 pt-1 border-t border-[#eeece7]">
              <span className="block text-xs font-medium text-[#5e5c56]">
                Референс к промпту
              </span>
              <div
                className="grid grid-cols-3 p-1 bg-[#eceae4] rounded-lg gap-0.5"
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
                        ? 'bg-white text-[#191918] shadow-xs'
                        : 'text-[#5e5c56] hover:text-[#191918]'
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
                      ? 'Что взять: напр., ритм первого экрана и сетку, цвета свои'
                      : 'Что перенести: напр., свет, палитру и характер графики'
                  }
                  className="w-full px-3 py-2 text-xs bg-[#faf9f7] border border-[#d8d5cd] rounded-lg text-[#191918] placeholder:text-[#8b8880] focus:outline-none focus:border-[#254b3b]"
                />
              )}
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-[#5e5c56]">
                Фото персонажа
              </span>
              <div
                className="inline-flex w-full p-1 bg-[#eceae4] rounded-lg gap-0.5"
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
                        ? 'bg-white text-[#191918] shadow-xs'
                        : 'text-[#5e5c56] hover:text-[#191918]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="extra-context" className="block text-xs font-medium text-[#5e5c56]">
                Доп. пожелания или правки с прошлого этапа (необязательно)
              </label>
              <textarea
                id="extra-context"
                rows={2}
                value={extraContext}
                onChange={(e) => setExtraContext(e.target.value)}
                placeholder="Например: светлая графитово-песочная палитра, без тёмных полос..."
                className="w-full px-3 py-2 text-sm bg-[#faf9f7] border border-[#d8d5cd] rounded-lg text-[#191918] placeholder:text-[#8b8880] focus:outline-none focus:border-[#254b3b]"
              />
            </div>
          </div>

          {/* Live Prompt Preview */}
          <div className="lg:col-span-7 bg-white border border-[#e4e2dc] rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between gap-2 text-xs text-[#5e5c56]">
              <span>Предпросмотр промпта для вставки в GPT</span>
              <span className="font-mono tabular-nums">
                {generatedPrompt.length.toLocaleString('ru-RU')} зн.
              </span>
            </div>
            <pre className="text-[12.5px] leading-relaxed text-[#2b2926] whitespace-pre-wrap font-sans bg-[#faf9f7] border border-[#eeece7] rounded-lg p-4 max-h-[430px] overflow-y-auto">
              {generatedPrompt}
            </pre>
          </div>
        </div>
      </section>

      {/* 7-Stage Concept Workflow */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-semibold text-[#191918]">
            Конвейер создания концепта: {data.workflowStages.length} этапов
          </h2>
          <p className="text-sm text-[#5e5c56] mt-1">
            На каждый этап можно запускать отдельный чат в GPT через конструктор выше. Регламент в{' '}
            <span className="font-mono text-xs text-[#191918]">docs/workflow.md</span>.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {data.workflowStages.map((stage, idx) => {
            const isFinaleFullWidth =
              idx === data.workflowStages.length - 1 &&
              data.workflowStages.length % 3 === 1;
            return (
              <div
                key={stage.step}
                className={`bg-white border border-[#e4e2dc] rounded-xl p-5 space-y-2 ${
                  isFinaleFullWidth ? 'md:col-span-2 lg:col-span-3' : ''
                }`}
              >
                <div className="flex items-baseline justify-between gap-3 flex-wrap">
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono text-xs font-medium text-[#254b3b] tabular-nums">
                      {stage.step}.
                    </span>
                    <h3 className="text-sm font-semibold text-[#191918]">
                      {stage.title}
                    </h3>
                  </div>
                  {isFinaleFullWidth && (
                    <span className="text-[11px] font-mono text-[#7a7770]">
                      {stage.ref}
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#4b4944] leading-relaxed">
                  {stage.output}
                </p>
                {!isFinaleFullWidth && (
                  <div className="text-[11px] font-mono text-[#7a7770] pt-1">
                    {stage.ref}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
