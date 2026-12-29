import { useMemo, useState } from 'react';
import type {
  ConceptStatus,
  FolderSummary,
  RegistryConcept,
  RetrospectiveEntry,
} from '../types/fabric';
import { formatBytes } from '../lib/fabricUtils';

interface RegistryViewProps {
  registry: RegistryConcept[];
  retrospective: RetrospectiveEntry[];
  folders: FolderSummary[];
}

const STATUS_LABELS: Record<ConceptStatus, string> = {
  published: 'Опубликован',
  sold: 'Продан',
  ready: 'Готов в publish/',
  draft: 'В работе / черновик',
  idea: 'Идея',
};

const STATUS_COLORS: Record<ConceptStatus, string> = {
  published: 'text-[#254b3b] font-medium',
  sold: 'text-[#7c4a12] font-medium',
  ready: 'text-[#1d4f6b] font-medium',
  draft: 'text-[#5e5c56]',
  idea: 'text-[#7a7770]',
};

export function RegistryView({
  registry,
  retrospective,
  folders,
}: RegistryViewProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | ConceptStatus>('all');
  const [tierFilter, setTierFilter] = useState<'all' | 'mini' | 'medium'>('all');

  const filtered = useMemo(() => {
    return registry.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (tierFilter !== 'all' && item.tier !== tierFilter) return false;
      return true;
    });
  }, [registry, statusFilter, tierFilter]);

  return (
    <div className="space-y-12">
      {/* Concept Registry */}
      <section className="space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#e4e2dc] pb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#191918]">
              Реестр концептов
            </h1>
            <p className="text-sm text-[#5e5c56] mt-1">
              Учёт в <span className="font-mono text-xs text-[#191918]">catalog/registry.md</span> —
              сделанные, опубликованные на <span className="font-mono text-xs">psy.greendiz.ru</span> и
              проданные клиентам.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div
              className="inline-flex p-1 bg-[#eceae4] rounded-lg gap-0.5"
              role="group"
              aria-label="Фильтр по статусу"
            >
              {(
                [
                  ['all', 'Все'],
                  ['published', 'Опубликованы'],
                  ['draft', 'В работе'],
                  ['ready', 'Готовы'],
                  ['sold', 'Проданы'],
                ] as const
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setStatusFilter(val)}
                  aria-pressed={statusFilter === val}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    statusFilter === val
                      ? 'bg-white text-[#191918] shadow-xs'
                      : 'text-[#5e5c56] hover:text-[#191918]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div
              className="inline-flex p-1 bg-[#eceae4] rounded-lg gap-0.5"
              role="group"
              aria-label="Фильтр по тарифу"
            >
              {(
                [
                  ['all', 'Все тарифы'],
                  ['mini', 'Mini'],
                  ['medium', 'Medium'],
                ] as const
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setTierFilter(val)}
                  aria-pressed={tierFilter === val}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    tierFilter === val
                      ? 'bg-white text-[#191918] shadow-xs'
                      : 'text-[#5e5c56] hover:text-[#191918]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-white border border-[#e4e2dc] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#e4e2dc] bg-[#faf9f7] text-xs font-medium text-[#5e5c56]">
                  <th className="py-3 px-4">Концепт и слаг</th>
                  <th className="py-3 px-4">Тариф</th>
                  <th className="py-3 px-4">Статус и этап</th>
                  <th className="py-3 px-4">Типаж · Персонаж</th>
                  <th className="py-3 px-4">Заметки</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eeece7]">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 px-4 text-center text-xs text-[#5e5c56]">
                      В этой категории пока нет концептов.
                    </td>
                  </tr>
                ) : (
                  filtered.map((item) => (
                    <tr key={item.id} className="hover:bg-[#faf9f7] transition-colors align-top">
                      <td className="py-3.5 px-4">
                        <div className="font-medium text-[#191918]">{item.title}</div>
                        <div className="font-mono text-xs text-[#5e5c56] mt-0.5">{item.slug}</div>
                      </td>
                      <td className="py-3.5 px-4 text-xs font-mono uppercase text-[#4b4944] whitespace-nowrap">
                        {item.tier}
                      </td>
                      <td className="py-3.5 px-4 text-xs whitespace-nowrap">
                        <div className={STATUS_COLORS[item.status]}>
                          {STATUS_LABELS[item.status]}
                        </div>
                        <div className="text-[#5e5c56] mt-0.5">{item.stage}</div>
                      </td>
                      <td className="py-3.5 px-4 text-xs">
                        <div className="font-mono text-[#191918]">{item.archetypeId}</div>
                        <div className="text-[#5e5c56] mt-0.5">{item.personaName}</div>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#5e5c56] max-w-xs leading-relaxed">
                        <div>{item.notes}</div>
                        <div className="font-mono text-[11px] text-[#7a7770] mt-1">
                          {item.location}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Debug & Retrospective Log */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-semibold text-[#191918]">
            Журнал отладки конвейера
          </h2>
          <p className="text-sm text-[#5e5c56] mt-1">
            Хранится в <span className="font-mono text-xs text-[#191918]">docs/retrospective.md</span> —
            фиксируем, что сработало в GPT, что нет и какие правки внесли в промпты.
          </p>
        </div>

        <div className="space-y-3">
          {retrospective.map((entry) => (
            <article
              key={entry.id}
              className="bg-white border border-[#e4e2dc] rounded-xl p-5 space-y-3"
            >
              <div className="flex items-baseline justify-between gap-2 flex-wrap border-b border-[#eeece7] pb-2.5">
                <h3 className="text-sm font-semibold text-[#191918]">
                  {entry.concept} · {entry.stage}
                </h3>
                <span className="font-mono text-xs text-[#5e5c56] tabular-nums">
                  {entry.date}
                </span>
              </div>
              <dl className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs leading-relaxed">
                <div>
                  <dt className="font-semibold text-[#254b3b] mb-1">Что сработало</dt>
                  <dd className="text-[#3b3935]">{entry.worked}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-[#7c4a12] mb-1">Что дало сбой / мешало</dt>
                  <dd className="text-[#3b3935]">{entry.issue}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-[#191918] mb-1">Правка в конвейере</dt>
                  <dd className="text-[#3b3935]">{entry.action}</dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
      </section>

      {/* Repository Structure Summary */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-[#191918]">
          Структура папок репозитория
        </h2>
        <div className="bg-white border border-[#e4e2dc] rounded-xl divide-y divide-[#eeece7]">
          {folders.map((folder) => (
            <div
              key={folder.folder}
              className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <div className="font-mono text-sm font-medium text-[#191918]">
                  {folder.folder === '(корень)' ? '/ (корень)' : `${folder.folder}/`}
                </div>
                <p className="text-xs text-[#5e5c56] mt-0.5 leading-relaxed">
                  {folder.description}
                </p>
              </div>
              <div className="text-xs font-mono text-[#5e5c56] tabular-nums whitespace-nowrap shrink-0">
                {folder.files} ф. · {formatBytes(folder.bytes)}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
