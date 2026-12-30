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
  published: 'text-[#15803D] font-medium',
  sold: 'text-[#B45309] font-medium',
  ready: 'text-[#0369A1] font-medium',
  draft: 'text-[#52525B]',
  idea: 'text-[#71717A]',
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
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E4E4E7] pb-5">
        <div>
          <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-[#111113]">
            Реестр и прогресс
          </h1>
          <p className="text-xs text-[#71717A] mt-1.5">
            Учёт готовых, рабочих и проданных концептов, а также заметки по отладке промптов.
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div
            className="inline-flex p-0.5 bg-[#F4F4F5] border border-[#E4E4E7] rounded-md gap-0.5"
            role="group"
            aria-label="Раздел реестра"
          >
            <button
              type="button"
              onClick={() => setSection('concepts')}
              aria-pressed={section === 'concepts'}
              className={`px-3 py-1.5 text-xs font-medium rounded-[5px] transition-colors whitespace-nowrap cursor-pointer ${
                section === 'concepts'
                  ? 'bg-white text-[#111113] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                  : 'text-[#52525B] hover:text-[#111113]'
              }`}
            >
              Концепты ({registry.length})
            </button>
            <button
              type="button"
              onClick={() => setSection('retro')}
              aria-pressed={section === 'retro'}
              className={`px-3 py-1.5 text-xs font-medium rounded-[5px] transition-colors whitespace-nowrap cursor-pointer ${
                section === 'retro'
                  ? 'bg-white text-[#111113] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                  : 'text-[#52525B] hover:text-[#111113]'
              }`}
            >
              Журнал отладки ({retrospective.length})
            </button>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('map')}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#52525B] hover:text-[#111113] transition-colors whitespace-nowrap cursor-pointer"
          >
            Карта папок
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </header>

      {section === 'concepts' ? (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <div
                className="inline-flex p-0.5 bg-[#F4F4F5] border border-[#E4E4E7] rounded-md gap-0.5"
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
                    className={`px-3 py-1.5 text-xs font-medium rounded-[5px] transition-colors cursor-pointer whitespace-nowrap ${
                      statusFilter === val
                        ? 'bg-white text-[#111113] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                        : 'text-[#52525B] hover:text-[#111113]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div
                className="inline-flex p-0.5 bg-[#F4F4F5] border border-[#E4E4E7] rounded-md gap-0.5"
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
                    className={`px-3 py-1.5 text-xs font-medium rounded-[5px] transition-colors cursor-pointer whitespace-nowrap ${
                      tierFilter === val
                        ? 'bg-white text-[#111113] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                        : 'text-[#52525B] hover:text-[#111113]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <span className="font-mono text-xs text-[#71717A] tabular-nums">
              Показано: {filtered.length} из {registry.length}
            </span>
          </div>

          <div className="bg-white border border-[#E4E4E7] rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-[13px]">
                <thead>
                  <tr className="border-b border-[#E4E4E7] bg-[#FAFAFA] text-[11.5px] font-medium text-[#71717A]">
                    <th className="py-2.5 px-4 font-medium">Концепт и слаг</th>
                    <th className="py-2.5 px-4 font-medium">Тариф</th>
                    <th className="py-2.5 px-4 font-medium">Статус и этап</th>
                    <th className="py-2.5 px-4 font-medium">Типаж · Персонаж</th>
                    <th className="py-2.5 px-4 font-medium">Папка и заметка</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EBEBEF]">
                  {filtered.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="py-8 px-4 text-center text-xs text-[#71717A]"
                      >
                        В этой категории пока нет концептов.
                      </td>
                    </tr>
                  ) : (
                    filtered.map((item) => (
                      <tr
                        key={item.id}
                        className="hover:bg-[#FAFAFA] transition-colors align-top"
                      >
                        <td className="py-3 px-4">
                          <div className="font-medium text-[#111113]">
                            {item.title}
                          </div>
                          <div className="font-mono text-[11.5px] text-[#71717A] mt-0.5">
                            {item.slug}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-[11.5px] font-mono uppercase text-[#52525B] whitespace-nowrap">
                          {item.tier}
                        </td>
                        <td className="py-3 px-4 text-xs whitespace-nowrap">
                          <div className={STATUS_COLORS[item.status]}>
                            {STATUS_LABELS[item.status]}
                          </div>
                          <div className="text-[#71717A] mt-0.5">{item.stage}</div>
                        </td>
                        <td className="py-3 px-4 text-xs">
                          <div className="font-mono text-[#111113]">
                            {item.archetypeId}
                          </div>
                          <div className="text-[#52525B] mt-0.5">
                            {item.personaName}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-xs text-[#52525B] max-w-xs leading-relaxed">
                          <div>{item.notes}</div>
                          <div className="font-mono text-[11px] text-[#71717A] mt-1">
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
        <section className="border border-[#E4E4E7] rounded-lg divide-y divide-[#EBEBEF] bg-white overflow-hidden">
          {retrospective.map((entry) => (
            <article key={entry.id} className="p-5 space-y-3">
              <div className="flex items-baseline justify-between gap-2 flex-wrap">
                <h2 className="text-[13.5px] font-semibold text-[#111113]">
                  {entry.concept} · {entry.stage}
                </h2>
                <span className="font-mono text-xs text-[#71717A] tabular-nums">
                  {entry.date}
                </span>
              </div>
              <dl className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs leading-relaxed">
                <div>
                  <dt className="font-semibold text-[#15803D] mb-1">
                    Что сработало
                  </dt>
                  <dd className="text-[#3F3F46]">{entry.worked}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-[#B45309] mb-1">
                    Что мешало / дало сбой
                  </dt>
                  <dd className="text-[#3F3F46]">{entry.issue}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-[#111113] mb-1">
                    Правка в конвейере
                  </dt>
                  <dd className="text-[#3F3F46]">{entry.action}</dd>
                </div>
              </dl>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
