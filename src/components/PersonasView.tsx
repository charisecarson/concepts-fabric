import { useMemo, useState } from 'react';
import type { Persona } from '../types/fabric';

interface PersonasViewProps {
  personas: Persona[];
}

const STATUS_LABEL: Record<Persona['status'], string> = {
  free: 'Свободен',
  reserved: 'В резерве',
  used_draft: 'В черновике',
  used_live: 'На сайте',
};

const STATUS_FILTER_OPTIONS: Array<{
  value: 'all' | 'free' | 'used_live' | 'used_draft';
  label: string;
}> = [
  { value: 'all', label: 'Все' },
  { value: 'free', label: 'Свободные' },
  { value: 'used_live', label: 'На сайте' },
  { value: 'used_draft', label: 'В работе' },
];

export function PersonasView({ personas }: PersonasViewProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | 'free' | 'used_live' | 'used_draft'>('all');
  const [genderFilter, setGenderFilter] = useState<'all' | 'f' | 'm'>('all');

  const filtered = useMemo(() => {
    return personas.filter((p) => {
      if (statusFilter === 'used_draft') {
        if (p.status !== 'used_draft' && p.status !== 'reserved') return false;
      } else if (statusFilter !== 'all' && p.status !== statusFilter) {
        return false;
      }
      if (genderFilter !== 'all' && p.gender !== genderFilter) return false;
      return true;
    });
  }, [personas, statusFilter, genderFilter]);

  const freeCount = personas.filter((p) => p.status === 'free').length;
  const liveCount = personas.filter((p) => p.status === 'used_live').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#e4e2dc] pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#191918]">
            Реестр ФИО и фото персонажей
          </h1>
          <p className="text-sm text-[#5e5c56] mt-1">
            Учёт в <span className="font-mono text-xs text-[#191918]">catalog/personas.md</span> и{' '}
            <span className="font-mono text-xs text-[#191918]">shared/photos/</span> — чтобы имена и лица не повторялись в каталоге. Имя «Вера» уже занято в 3 из 4 проектов на сайте и исключено из нового пула.
          </p>
        </div>

        <div className="flex flex-wrap lg:flex-nowrap items-center gap-2.5">
          <div
            className="inline-flex items-center p-1 bg-[#eceae4] rounded-lg"
            role="group"
            aria-label="Фильтр по статусу персонажа"
          >
            {STATUS_FILTER_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setStatusFilter(opt.value)}
                aria-pressed={statusFilter === opt.value}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  statusFilter === opt.value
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
            aria-label="Фильтр по полу персонажа"
          >
            {[
              { value: 'all' as const, label: 'Все' },
              { value: 'f' as const, label: 'Ж' },
              { value: 'm' as const, label: 'М' },
            ].map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setGenderFilter(opt.value)}
                aria-pressed={genderFilter === opt.value}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  genderFilter === opt.value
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
        Показано: {filtered.length} · Свободных в пуле: {freeCount} · Заняты на сайте: {liveCount}
      </div>

      <div className="bg-white border border-[#e4e2dc] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#e4e2dc] bg-[#faf9f7] text-xs font-medium text-[#5e5c56]">
                <th className="py-3 px-4">ID</th>
                <th className="py-3 px-4">ФИО психолога</th>
                <th className="py-3 px-4">Статус</th>
                <th className="py-3 px-4">Папка фото</th>
                <th className="py-3 px-4">Примечание / концепт</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eeece7]">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-[#faf9f7] transition-colors">
                  <td className="py-3 px-4 font-mono text-xs text-[#5e5c56] whitespace-nowrap">
                    {p.id}
                  </td>
                  <td className="py-3 px-4 font-medium text-[#191918] whitespace-nowrap">
                    {p.name}{' '}
                    <span className="text-xs font-normal text-[#7a7770]">
                      ({p.gender === 'f' ? 'Ж' : 'М'})
                    </span>
                  </td>
                  <td
                    className={`py-3 px-4 text-xs font-medium whitespace-nowrap ${
                      p.status === 'free'
                        ? 'text-[#254b3b]'
                        : p.status === 'used_live'
                          ? 'text-[#9a4b1f]'
                          : 'text-[#5e5c56]'
                    }`}
                  >
                    {STATUS_LABEL[p.status]}
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-[#5e5c56] whitespace-nowrap">
                    {p.photo}
                  </td>
                  <td className="py-3 px-4 text-xs text-[#4b4944]">
                    {p.concept ? (
                      <>
                        <span className="font-mono text-[#191918]">{p.concept}</span> · {p.note}
                      </>
                    ) : (
                      p.note
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
