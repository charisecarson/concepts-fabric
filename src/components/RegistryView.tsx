import { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import type {
  ActiveTab,
  ConceptStatus,
  RegistryConcept,
  RetrospectiveEntry,
} from '../types/fabric';

interface RegistryViewProps {
  registry: RegistryConcept[];
  retrospective: RetrospectiveEntry[];
  onNavigate: (tab: ActiveTab) => void;
}

const STATUS_LABELS: Record<ConceptStatus, string> = {
  published: 'Опубликован',
  sold: 'Продан',
  ready: 'Готов в publish/',
  draft: 'В работе',
  idea: 'Идея',
};

const STATUS_COLORS: Record<ConceptStatus, string> = {
  published: 'text-[#1f4d3a] font-medium',
  sold: 'text-[#7c4a12] font-medium',
  ready: 'text-[#1d4f6b] font-medium',
  draft: 'text-[#5c5a54]',
  idea: 'text-[#7c7971]',
};

export function RegistryView({
  registry,
  retrospective,
  onNavigate,
}: RegistryViewProps) {
  const [section, setSection] = useState<'concepts' | 'retro'>('concepts');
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
    <div className="space-y-6">
      {/* Clean Page Header with Sub-View Switch */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#e6e4de] pb-5">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#1c1b19]">
            Реестр и прогресс
          </h1>
          <p className="text-sm text-[#5c5a54] mt-1">
            Учёт готовых, рабочих и проданных концептов, а также заметки по отладке промптов.
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div
            className="inline-flex p-1 bg-[#f0eee8] rounded-lg gap-0.5"
            role="group"
            aria-label="Раздел реестра"
          >
            <button
              type="button"
              onClick={() => setSection('concepts')}
              aria-pressed={section === 'concepts'}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                section === 'concepts'
                  ? 'bg-white text-[#1c1b19] shadow-2xs'
                  : 'text-[#5c5a54] hover:text-[#1c1b19]'
              }`}
            >
              Концепты ({registry.length})
            </button>
            <button
              type="button"
              onClick={() => setSection('retro')}
              aria-pressed={section === 'retro'}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                section === 'retro'
                  ? 'bg-white text-[#1c1b19] shadow-2xs'
                  : 'text-[#5c5a54] hover:text-[#1c1b19]'
              }`}
            >
              Журнал отладки ({retrospective.length})
            </button>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('map')}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#1f4d3a] hover:underline whitespace-nowrap cursor-pointer"
          >
            Карта папок
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {section === 'concepts' ? (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <div
                className="inline-flex p-1 bg-[#f0eee8] rounded-lg gap-0.5"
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
                        ? 'bg-white text-[#1c1b19] shadow-2xs'
                        : 'text-[#5c5a54] hover:text-[#1c1b19]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div
                className="inline-flex p-1 bg-[#f0eee8] rounded-lg gap-0.5"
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
                        ? 'bg-white text-[#1c1b19] shadow-2xs'
                        : 'text-[#5c5a54] hover:text-[#1c1b19]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <span className="font-mono text-xs text-[#7c7971] tabular-nums">
              Показано: {filtered.length} из {registry.length}
            </span>
          </div>

          <div className="bg-white border border-[#e6e4de] rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#e6e4de] bg-[#faf9f7] text-xs font-medium text-[#5c5a54]">
                    <th className="py-3 px-4">Концепт и слаг</th>
                    <th className="py-3 px-4">Тариф</th>
                    <th className="py-3 px-4">Статус и этап</th>
                    <th className="py-3 px-4">Типаж · Персонаж</th>
                    <th className="py-3 px-4">Папка и заметка</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f0eee8]">
                  {filtered.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="py-8 px-4 text-center text-xs text-[#5c5a54]"
                      >
                        В этой категории пока нет концептов.
                      </td>
                    </tr>
                  ) : (
                    filtered.map((item) => (
                      <tr
                        key={item.id}
                        className="hover:bg-[#faf9f7] transition-colors align-top"
                      >
                        <td className="py-3.5 px-4">
                          <div className="font-medium text-[#1c1b19]">
                            {item.title}
                          </div>
                          <div className="font-mono text-xs text-[#6c6962] mt-0.5">
                            {item.slug}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-xs font-mono uppercase text-[#4d4b46] whitespace-nowrap">
                          {item.tier}
                        </td>
                        <td className="py-3.5 px-4 text-xs whitespace-nowrap">
                          <div className={STATUS_COLORS[item.status]}>
                            {STATUS_LABELS[item.status]}
                          </div>
                          <div className="text-[#6c6962] mt-0.5">{item.stage}</div>
                        </td>
                        <td className="py-3.5 px-4 text-xs">
                          <div className="font-mono text-[#1c1b19]">
                            {item.archetypeId}
                          </div>
                          <div className="text-[#5c5a54] mt-0.5">
                            {item.personaName}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-[#5c5a54] max-w-xs leading-relaxed">
                          <div>{item.notes}</div>
                          <div className="font-mono text-[11px] text-[#7c7971] mt-1">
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
      ) : (
        <section className="space-y-3">
          {retrospective.map((entry) => (
            <article
              key={entry.id}
              className="bg-white border border-[#e6e4de] rounded-xl p-5 space-y-3"
            >
              <div className="flex items-baseline justify-between gap-2 flex-wrap border-b border-[#f0eee8] pb-2.5">
                <h2 className="text-sm font-semibold text-[#1c1b19]">
                  {entry.concept} · {entry.stage}
                </h2>
                <span className="font-mono text-xs text-[#7c7971] tabular-nums">
                  {entry.date}
                </span>
              </div>
              <dl className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs leading-relaxed">
                <div>
                  <dt className="font-semibold text-[#1f4d3a] mb-1">
                    Что сработало
                  </dt>
                  <dd className="text-[#3b3935]">{entry.worked}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-[#7c4a12] mb-1">
                    Что мешало / дало сбой
                  </dt>
                  <dd className="text-[#3b3935]">{entry.issue}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-[#1c1b19] mb-1">
                    Правка в конвейере
                  </dt>
                  <dd className="text-[#3b3935]">{entry.action}</dd>
                </div>
              </dl>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
