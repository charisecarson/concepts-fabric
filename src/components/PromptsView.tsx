import { useMemo, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import type { PromptItem } from '../types/fabric';
import { filterPrompts } from '../lib/fabricUtils';

interface PromptsViewProps {
  prompts: PromptItem[];
}

const CATEGORY_OPTIONS: Array<{
  value: 'all' | 'mini' | 'medium' | 'photo' | 'polish-naming';
  label: string;
}> = [
  { value: 'all', label: 'Все (13)' },
  { value: 'mini', label: 'Визитка Mini' },
  { value: 'medium', label: 'Сайт Medium' },
  { value: 'polish-naming', label: 'Куратор, полировка, публикация' },
  { value: 'photo', label: 'Фото (5)' },
];

export function PromptsView({ prompts }: PromptsViewProps) {
  const [category, setCategory] = useState<
    'all' | 'mini' | 'medium' | 'photo' | 'polish-naming'
  >('all');
  const [selectedId, setSelectedId] = useState<string>(prompts[0]?.id ?? '');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = useMemo(
    () => filterPrompts(prompts, category),
    [prompts, category]
  );

  const active = useMemo(() => {
    return filtered.find((p) => p.id === selectedId) ?? filtered[0] ?? null;
  }, [filtered, selectedId]);

  const handleCopy = async (item: PromptItem) => {
    try {
      await navigator.clipboard.writeText(item.text);
    } catch {
      // Clipboard API fallback for headless browser
    }
    setCopiedId(item.id);
    window.setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#e4e2dc] pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#191918]">
            Промпты конвейера
          </h1>
          <p className="text-sm text-[#5e5c56] mt-1">
            Актуальная серия промптов из онлайн-офиса — сохранены по отдельным файлам в{' '}
            <span className="font-mono text-xs text-[#191918]">prompts/</span>.
          </p>
        </div>

        <div
          className="inline-flex flex-wrap items-center p-1 bg-[#eceae4] rounded-lg gap-0.5"
          role="group"
          aria-label="Категория промптов"
        >
          {CATEGORY_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setCategory(opt.value)}
              aria-pressed={category === opt.value}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                category === opt.value
                  ? 'bg-white text-[#191918] shadow-xs'
                  : 'text-[#5e5c56] hover:text-[#191918]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 bg-white border border-[#e4e2dc] rounded-xl divide-y divide-[#eeece7]">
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
                <div className="text-sm font-medium text-[#191918]">
                  {item.name}
                </div>
                <div className="mt-1 text-xs text-[#5e5c56]">
                  {item.stage} · <span className="font-mono">{item.filename}</span>
                </div>
              </button>
            );
          })}
        </div>

        {active && (
          <article className="lg:col-span-8 lg:sticky lg:top-20 bg-white border border-[#e4e2dc] rounded-xl p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-[#eeece7] pb-4">
              <div className="space-y-1">
                <div className="text-xs text-[#5e5c56] font-mono">
                  prompts/{active.filename} · {active.stage}
                </div>
                <h2 className="text-xl font-semibold text-[#191918]">
                  {active.name}
                </h2>
                {active.hint && (
                  <p className="text-sm text-[#5e5c56]">{active.hint}</p>
                )}
              </div>

              <button
                type="button"
                onClick={() => handleCopy(active)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#254b3b] text-white rounded-lg hover:bg-[#1d3c2f] transition-colors whitespace-nowrap shrink-0"
              >
                {copiedId === active.id ? (
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                {copiedId === active.id ? 'Скопировано' : 'Копировать промпт'}
              </button>
            </div>

            <pre className="text-[13px] leading-relaxed text-[#2b2926] whitespace-pre-wrap font-sans bg-[#faf9f7] border border-[#eeece7] rounded-lg p-5 max-h-[560px] overflow-y-auto">
              {active.text}
            </pre>
          </article>
        )}
      </div>
    </div>
  );
}
