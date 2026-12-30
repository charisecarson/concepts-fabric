import { useMemo, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import type { PromptItem, WorkflowStage } from '../types/fabric';
import { filterPrompts } from '../lib/fabricUtils';

interface PromptsViewProps {
  prompts: PromptItem[];
  workflowStages: WorkflowStage[];
}

const CATEGORY_OPTIONS: Array<{
  value: 'all' | 'mini' | 'medium' | 'photo' | 'polish-naming';
  label: string;
}> = [
  { value: 'all', label: 'Все' },
  { value: 'mini', label: 'Mini' },
  { value: 'medium', label: 'Medium' },
  { value: 'polish-naming', label: 'Куратор и публикация' },
  { value: 'photo', label: 'Фото (5)' },
];

export function PromptsView({ prompts, workflowStages }: PromptsViewProps) {
  const [section, setSection] = useState<'prompts' | 'stages'>('prompts');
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
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#e6e4de] pb-5">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#1c1b19]">
            Промпты и 7 этапов
          </h1>
          <p className="text-sm text-[#5c5a54] mt-1">
            Исходники всех промптов из <span className="font-mono text-xs text-[#1c1b19]">prompts/</span> и регламент цикла разработки.
          </p>
        </div>

        <div
          className="inline-flex p-1 bg-[#f0eee8] rounded-lg gap-0.5 self-start sm:self-auto"
          role="group"
          aria-label="Раздел промптов и этапов"
        >
          <button
            type="button"
            onClick={() => setSection('prompts')}
            aria-pressed={section === 'prompts'}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              section === 'prompts'
                ? 'bg-white text-[#1c1b19] shadow-2xs'
                : 'text-[#5c5a54] hover:text-[#1c1b19]'
            }`}
          >
            Промпты ({prompts.length})
          </button>
          <button
            type="button"
            onClick={() => setSection('stages')}
            aria-pressed={section === 'stages'}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              section === 'stages'
                ? 'bg-white text-[#1c1b19] shadow-2xs'
                : 'text-[#5c5a54] hover:text-[#1c1b19]'
            }`}
          >
            7 этапов цикла
          </button>
        </div>
      </div>

      {section === 'prompts' ? (
        <div className="space-y-4">
          <div
            className="inline-flex flex-wrap items-center p-1 bg-[#f0eee8] rounded-lg gap-0.5"
            role="group"
            aria-label="Категория промптов"
          >
            {CATEGORY_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setCategory(opt.value)}
                aria-pressed={category === opt.value}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  category === opt.value
                    ? 'bg-white text-[#1c1b19] shadow-2xs'
                    : 'text-[#5c5a54] hover:text-[#1c1b19]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-4 bg-white border border-[#e6e4de] rounded-xl divide-y divide-[#f0eee8]">
              {filtered.map((item) => {
                const isSelected = active?.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    aria-current={isSelected ? 'true' : undefined}
                    className={`w-full text-left px-4 py-3.5 transition-colors block cursor-pointer ${
                      isSelected ? 'bg-[#eff5f1]' : 'hover:bg-[#faf9f7]'
                    }`}
                  >
                    <div className="text-sm font-medium text-[#1c1b19]">
                      {item.name}
                    </div>
                    <div className="mt-1 text-xs text-[#6c6962]">
                      {item.stage} · <span className="font-mono">{item.filename}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {active && (
              <article className="lg:col-span-8 lg:sticky lg:top-6 bg-white border border-[#e6e4de] rounded-xl p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-[#f0eee8] pb-4">
                  <div className="space-y-1">
                    <div className="text-xs text-[#6c6962] font-mono">
                      prompts/{active.filename} · {active.stage}
                    </div>
                    <h2 className="text-xl font-semibold text-[#1c1b19]">
                      {active.name}
                    </h2>
                    {active.hint && (
                      <p className="text-sm text-[#5c5a54]">{active.hint}</p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCopy(active)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#1f4d3a] text-white rounded-lg hover:bg-[#173b2c] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {copiedId === active.id ? (
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    {copiedId === active.id ? 'Скопировано' : 'Копировать'}
                  </button>
                </div>

                <pre className="text-[13px] leading-relaxed text-[#2b2926] whitespace-pre-wrap font-sans bg-[#faf9f7] border border-[#f0eee8] rounded-lg p-5 max-h-[540px] overflow-y-auto">
                  {active.text}
                </pre>
              </article>
            )}
          </div>
        </div>
      ) : (
        <div className="bg-white border border-[#e6e4de] rounded-xl divide-y divide-[#f0eee8]">
          {workflowStages.map((stage) => (
            <div
              key={stage.step}
              className="p-5 flex flex-col sm:flex-row sm:items-baseline justify-between gap-3"
            >
              <div className="space-y-1 max-w-2xl">
                <div className="flex items-baseline gap-2.5">
                  <span className="font-mono text-xs font-semibold text-[#1f4d3a] tabular-nums">
                    {stage.step}.
                  </span>
                  <h2 className="text-sm font-semibold text-[#1c1b19]">
                    {stage.title}
                  </h2>
                </div>
                <p className="text-xs text-[#4d4b46] leading-relaxed pl-6">
                  {stage.output}
                </p>
              </div>
              <span className="font-mono text-[11px] text-[#7c7971] pl-6 sm:pl-0 shrink-0">
                {stage.ref}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
