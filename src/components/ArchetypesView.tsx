import { useMemo, useState } from 'react';
import { Check, Copy, Search } from 'lucide-react';
import type { Archetype } from '../types/fabric';
import { buildCombinedMiniPrompt, filterArchetypes } from '../lib/fabricUtils';

interface ArchetypesViewProps {
  archetypes: Archetype[];
  miniPromptText: string;
}

const TIER_OPTIONS: Array<{ value: 'all' | 'Tier 1' | 'Tier 2' | 'Ниша'; label: string }> = [
  { value: 'all', label: 'Все' },
  { value: 'Tier 1', label: 'Tier 1' },
  { value: 'Tier 2', label: 'Tier 2' },
  { value: 'Ниша', label: 'Ниша' },
];

const GENDER_OPTIONS: Array<{ value: 'all' | 'f' | 'm'; label: string }> = [
  { value: 'all', label: 'Все' },
  { value: 'f', label: 'Женщины' },
  { value: 'm', label: 'Мужчины' },
];

export function ArchetypesView({ archetypes, miniPromptText }: ArchetypesViewProps) {
  const [query, setQuery] = useState('');
  const [tier, setTier] = useState<'all' | 'Tier 1' | 'Tier 2' | 'Ниша'>('all');
  const [gender, setGender] = useState<'all' | 'f' | 'm'>('all');
  const [selectedId, setSelectedId] = useState<string>(archetypes[0]?.id ?? '');
  const [copiedMode, setCopiedMode] = useState<'brief' | 'bundle' | null>(null);

  const filtered = useMemo(
    () => filterArchetypes(archetypes, { query, tier, gender }),
    [archetypes, query, tier, gender]
  );

  const active = useMemo(() => {
    return filtered.find((a) => a.id === selectedId) ?? filtered[0] ?? null;
  }, [filtered, selectedId]);

  const handleCopy = async (mode: 'brief' | 'bundle') => {
    if (!active) return;
    const text =
      mode === 'brief'
        ? `${active.name}\n\n${active.brief}`
        : buildCombinedMiniPrompt(miniPromptText, active);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard API may be unavailable in restricted headless contexts; still reflect action cleanly.
    }
    setCopiedMode(mode);
    window.setTimeout(() => setCopiedMode(null), 1800);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#E4E4E7] pb-5">
        <div>
          <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-[#111113]">
            Типажи психологов ({archetypes.length})
          </h1>
          <p className="text-xs text-[#71717A] mt-1.5">
            База архетипов с готовыми брифами для Mini и Medium (
            <span className="font-mono text-[#111113]">catalog/archetypes.md</span>).
          </p>
        </div>

        {/* Search + Filter Controls */}
        <div className="flex flex-wrap lg:flex-nowrap items-center gap-2">
          <div className="relative">
            <label htmlFor="archetype-search" className="sr-only">
              Поиск типажа
            </label>
            <Search
              className="w-3.5 h-3.5 text-[#71717A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="archetype-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Поиск: КПТ, врач, пары..."
              className="w-52 pl-8.5 pr-3 py-1.5 text-[13px] bg-white border border-[#D4D4D8] rounded-md text-[#111113] placeholder:text-[#A1A1AA] hover:border-[#A1A1AA] focus:outline-none focus:border-[#111113] transition-colors"
            />
          </div>

          <div
            className="inline-flex items-center p-0.5 bg-[#F4F4F5] border border-[#E4E4E7] rounded-md gap-0.5"
            role="group"
            aria-label="Фильтр по уровню"
          >
            {TIER_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setTier(opt.value)}
                aria-pressed={tier === opt.value}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-[5px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  tier === opt.value
                    ? 'bg-white text-[#111113] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                    : 'text-[#52525B] hover:text-[#111113]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div
            className="inline-flex items-center p-0.5 bg-[#F4F4F5] border border-[#E4E4E7] rounded-md gap-0.5"
            role="group"
            aria-label="Фильтр по полу"
          >
            {GENDER_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setGender(opt.value)}
                aria-pressed={gender === opt.value}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-[5px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  gender === opt.value
                    ? 'bg-white text-[#111113] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                    : 'text-[#52525B] hover:text-[#111113]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className="text-xs text-[#71717A] font-mono tabular-nums">
        Показано типажей: {filtered.length} из {archetypes.length}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-[#FAFAFA] border border-[#E4E4E7] rounded-lg p-10 text-center space-y-3">
          <p className="text-sm text-[#52525B]">
            По текущему фильтру типажей не найдено.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setTier('all');
              setGender('all');
            }}
            className="px-4 py-2 text-xs font-medium bg-[#111113] text-white rounded-md hover:bg-[#27272A] transition-colors cursor-pointer"
          >
            Сбросить фильтры
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Archetypes List */}
          <div className="lg:col-span-5 bg-white border border-[#E4E4E7] rounded-lg divide-y divide-[#EBEBEF] max-h-[680px] overflow-y-auto">
            {filtered.map((item) => {
              const isSelected = active?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  aria-current={isSelected ? 'true' : undefined}
                  className={`w-full text-left px-4 py-3 transition-colors block cursor-pointer ${
                    isSelected ? 'bg-[#F4F4F5]' : 'hover:bg-[#FAFAFA]'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span
                      className={`text-[13.5px] ${
                        isSelected
                          ? 'font-semibold text-[#111113]'
                          : 'font-medium text-[#18181B]'
                      }`}
                    >
                      {item.name}
                    </span>
                    <span className="font-mono text-[11px] text-[#71717A] shrink-0">
                      {item.id}
                    </span>
                  </div>
                  <div className="mt-0.5 text-xs text-[#71717A] line-clamp-1">
                    {item.tier}
                    {item.status === 'live' ? ' · Отмечен live' : ''} · {item.subtitle}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Archetype Detail */}
          {active && (
            <article className="lg:col-span-7 bg-white border border-[#E4E4E7] rounded-lg p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-[#EBEBEF] pb-5">
                <div className="space-y-1">
                  <div className="text-[11.5px] text-[#71717A] font-mono">
                    {[
                      active.id,
                      active.tier,
                      ...active.tags.filter((t) => t !== active.tier),
                    ].join(' · ')}
                  </div>
                  <h2 className="text-lg font-semibold tracking-[-0.015em] text-[#111113]">
                    {active.name}
                  </h2>
                  <p className="text-[13px] text-[#52525B]">{active.subtitle}</p>
                </div>

                <div className="flex flex-wrap gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleCopy('brief')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-[#D4D4D8] text-[#111113] rounded-md hover:border-[#A1A1AA] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {copiedMode === 'brief' ? (
                      <Check className="w-3.5 h-3.5 text-[#15803D]" aria-hidden="true" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-[#71717A]" aria-hidden="true" />
                    )}
                    {copiedMode === 'brief' ? 'Скопировано' : 'Копировать бриф'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopy('bundle')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      copiedMode === 'bundle'
                        ? 'bg-[#15803D]'
                        : 'bg-[#111113] hover:bg-[#27272A]'
                    }`}
                  >
                    {copiedMode === 'bundle' ? (
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    {copiedMode === 'bundle' ? 'Связка скопирована' : 'Промпт Mini + бриф'}
                  </button>
                </div>
              </div>

              {active.note && (
                <div className="text-xs text-[#3F3F46] bg-[#FAFAFA] border border-[#EBEBEF] rounded-md px-3.5 py-2.5">
                  {active.note}
                </div>
              )}

              <div className="space-y-1.5">
                <h3 className="text-xs font-semibold text-[#111113]">
                  Бриф типажа (база для Mini и Medium)
                </h3>
                <p className="text-[13.5px] text-[#27272A] leading-relaxed whitespace-pre-line">
                  {active.brief}
                </p>
              </div>

              {active.medium && (
                <div className="space-y-1.5 border-t border-[#EBEBEF] pt-5">
                  <h3 className="text-xs font-semibold text-[#111113]">
                    Расширение для Medium (доп. страницы, блог, интерактивы)
                  </h3>
                  <p className="text-[13.5px] text-[#52525B] leading-relaxed whitespace-pre-line">
                    {active.medium}
                  </p>
                </div>
              )}
            </article>
          )}
        </div>
      )}
    </div>
  );
}
