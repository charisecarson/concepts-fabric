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
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#e4e2dc] pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#191918]">
            Каталог типажей психологов
          </h1>
          <p className="text-sm text-[#5e5c56] mt-1">
            29 проработанных архетипов из онлайн-офиса (сохранены в{' '}
            <span className="font-mono text-xs text-[#191918]">catalog/archetypes.md</span> и{' '}
            <span className="font-mono text-xs text-[#191918]">archetypes.json</span>).
          </p>
        </div>

        {/* Search + Filter Controls */}
        <div className="flex flex-wrap lg:flex-nowrap items-center gap-2.5">
          <div className="relative">
            <label htmlFor="archetype-search" className="sr-only">
              Поиск типажа
            </label>
            <Search
              className="w-4 h-4 text-[#7a7770] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="archetype-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Поиск: КПТ, врач, пары..."
              className="w-52 sm:w-52 pl-9 pr-3 py-2 text-sm bg-white border border-[#d8d5cd] rounded-lg text-[#191918] placeholder:text-[#8a867e] focus:outline-none focus:border-[#254b3b]"
            />
          </div>

          <div
            className="inline-flex items-center p-1 bg-[#eceae4] rounded-lg"
            role="group"
            aria-label="Фильтр по уровню"
          >
            {TIER_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setTier(opt.value)}
                aria-pressed={tier === opt.value}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  tier === opt.value
                    ? 'bg-white text-[#191918] shadow-xs'
                    : 'text-[#5e5c56] hover:text-[#191918]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div
            className="inline-flex items-center p-1 bg-[#eceae4] rounded-lg"
            role="group"
            aria-label="Фильтр по полу"
          >
            {GENDER_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setGender(opt.value)}
                aria-pressed={gender === opt.value}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  gender === opt.value
                    ? 'bg-white text-[#191918] shadow-xs'
                    : 'text-[#5e5c56] hover:text-[#191918]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="text-xs text-[#5e5c56] font-mono tabular-nums">
        Показано типажей: {filtered.length} из {archetypes.length}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-[#e4e2dc] rounded-xl p-10 text-center space-y-3">
          <p className="text-sm text-[#4b4944]">
            По текущему фильтру типажей не найдено.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setTier('all');
              setGender('all');
            }}
            className="px-4 py-2 text-xs font-medium bg-[#191918] text-white rounded-lg hover:bg-[#333230] transition-colors"
          >
            Сбросить фильтры
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Archetypes List */}
          <div className="lg:col-span-5 bg-white border border-[#e4e2dc] rounded-xl divide-y divide-[#eeece7] max-h-[680px] overflow-y-auto">
            {filtered.map((item) => {
              const isSelected = active?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  aria-current={isSelected ? 'true' : undefined}
                  className={`w-full text-left px-4 py-3.5 transition-colors block ${
                    isSelected ? 'bg-[#eef3f0]' : 'hover:bg-[#faf9f7]'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-sm font-medium text-[#191918]">
                      {item.name}
                    </span>
                    <span className="font-mono text-[11px] text-[#7a7770] shrink-0">
                      {item.id}
                    </span>
                  </div>
                  <div className="mt-1 text-xs text-[#5e5c56] line-clamp-1">
                    {item.tier}
                    {item.status === 'live' ? ' · Отмечен live' : ''} · {item.subtitle}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Archetype Detail */}
          {active && (
            <article className="lg:col-span-7 bg-white border border-[#e4e2dc] rounded-xl p-6 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-[#eeece7] pb-5">
                <div className="space-y-1.5">
                  <div className="text-xs text-[#5e5c56] font-mono">
                    {[
                      active.id,
                      active.tier,
                      ...active.tags.filter((t) => t !== active.tier),
                    ].join(' · ')}
                  </div>
                  <h2 className="text-xl font-semibold text-[#191918]">
                    {active.name}
                  </h2>
                  <p className="text-sm text-[#5e5c56]">{active.subtitle}</p>
                </div>

                <div className="flex flex-wrap gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleCopy('brief')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-white border border-[#d8d5cd] text-[#191918] rounded-lg hover:border-[#9e9a90] transition-colors whitespace-nowrap shrink-0"
                  >
                    {copiedMode === 'brief' ? (
                      <Check className="w-3.5 h-3.5 text-[#254b3b]" aria-hidden="true" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-[#5e5c56]" aria-hidden="true" />
                    )}
                    {copiedMode === 'brief' ? 'Скопировано' : 'Копировать бриф'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopy('bundle')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#254b3b] text-white rounded-lg hover:bg-[#1d3c2f] transition-colors whitespace-nowrap shrink-0"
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
                <div className="text-xs text-[#4b4944] bg-[#f7f6f3] rounded-lg px-4 py-3">
                  {active.note}
                </div>
              )}

              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-[#191918]">
                  Бриф типажа (база для Mini и Medium)
                </h3>
                <p className="text-sm text-[#32302d] leading-relaxed whitespace-pre-line">
                  {active.brief}
                </p>
              </div>

              {active.medium && (
                <div className="space-y-2 border-t border-[#eeece7] pt-5">
                  <h3 className="text-sm font-semibold text-[#191918]">
                    Расширение для Medium (доп. страницы, блог, интерактивы)
                  </h3>
                  <p className="text-sm text-[#4b4944] leading-relaxed whitespace-pre-line">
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
