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
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E4E4E7] pb-5">
        <div>
          <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-[#111113]">
            Промпты и 7 этапов
          </h1>
          <p className="text-xs text-[#71717A] mt-1.5">
            Исходники всех промптов из{' '}
            <span className="font-mono text-[#111113]">prompts/</span> и регламент цикла разработки.
          </p>
        </div>

        <div
          className="inline-flex p-0.5 bg-[#F4F4F5] border border-[#E4E4E7] rounded-md gap-0.5 self-start sm:self-auto"
          role="group"
          aria-label="Раздел промптов и этапов"
        >
          <button
            type="button"
            onClick={() => setSection('prompts')}
            aria-pressed={section === 'prompts'}
            className={`px-3 py-1.5 text-xs font-medium rounded-[5px] transition-colors whitespace-nowrap cursor-pointer ${
              section === 'prompts'
                ? 'bg-white text-[#111113] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                : 'text-[#52525B] hover:text-[#111113]'
            }`}
          >
            Промпты ({prompts.length})
          </button>
          <button
            type="button"
            onClick={() => setSection('stages')}
            aria-pressed={section === 'stages'}
            className={`px-3 py-1.5 text-xs font-medium rounded-[5px] transition-colors whitespace-nowrap cursor-pointer ${
              section === 'stages'
                ? 'bg-white text-[#111113] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                : 'text-[#52525B] hover:text-[#111113]'
            }`}
          >
            7 этапов цикла
          </button>
        </div>
      </header>

      {section === 'prompts' ? (
        <div className="space-y-4">
          <div
            className="inline-flex flex-wrap items-center p-0.5 bg-[#F4F4F5] border border-[#E4E4E7] rounded-md gap-0.5"
            role="group"
            aria-label="Категория промптов"
          >
            {CATEGORY_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setCategory(opt.value)}
                aria-pressed={category === opt.value}
                className={`px-3 py-1.5 text-xs font-medium rounded-[5px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  category === opt.value
                    ? 'bg-white text-[#111113] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                    : 'text-[#52525B] hover:text-[#111113]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-4 bg-white border border-[#E4E4E7] rounded-lg divide-y divide-[#EBEBEF] overflow-hidden">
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
                    <div
                      className={`text-[13.5px] ${
                        isSelected
                          ? 'font-semibold text-[#111113]'
                          : 'font-medium text-[#18181B]'
                      }`}
                    >
                      {item.name}
                    </div>
                    <div className="mt-0.5 text-xs text-[#71717A]">
                      {item.stage} · <span className="font-mono">{item.filename}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {active && (
              <article className="lg:col-span-8 lg:sticky lg:top-6 bg-[#FAFAFA] border border-[#E4E4E7] rounded-lg overflow-hidden">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 px-5 py-4 bg-white border-b border-[#E4E4E7]">
                  <div className="space-y-1">
                    <div className="text-[11.5px] text-[#71717A] font-mono">
                      prompts/{active.filename} · {active.stage}
                    </div>
                    <h2 className="text-lg font-semibold tracking-[-0.015em] text-[#111113]">
                      {active.name}
                    </h2>
                    {active.hint && (
                      <p className="text-xs text-[#52525B]">{active.hint}</p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCopy(active)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-white rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      copiedId === active.id
                        ? 'bg-[#15803D]'
                        : 'bg-[#111113] hover:bg-[#27272A]'
                    }`}
                  >
                    {copiedId === active.id ? (
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    {copiedId === active.id ? 'Скопировано' : 'Копировать'}
                  </button>
                </div>

                <pre className="text-[12.5px] leading-[1.65] text-[#18181B] whitespace-pre-wrap font-sans px-5 py-4 max-h-[540px] overflow-y-auto">
                  {active.text}
                </pre>
              </article>
            )}
          </div>
        </div>
      ) : (
        <div className="bg-white border border-[#E4E4E7] rounded-lg divide-y divide-[#EBEBEF] overflow-hidden">
          {workflowStages.map((stage) => (
            <div
              key={stage.step}
              className="px-5 py-4 flex flex-col sm:flex-row sm:items-baseline justify-between gap-3"
            >
              <div className="space-y-1 max-w-2xl">
                <div className="flex items-baseline gap-2.5">
                  <span className="font-mono text-xs font-semibold text-[#111113] tabular-nums">
                    {stage.step}.
                  </span>
                  <h2 className="text-[13.5px] font-semibold text-[#111113]">
                    {stage.title}
                  </h2>
                </div>
                <p className="text-xs text-[#52525B] leading-relaxed pl-6">
                  {stage.output}
                </p>
              </div>
              <span className="font-mono text-[11px] text-[#71717A] pl-6 sm:pl-0 shrink-0">
                {stage.ref}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
