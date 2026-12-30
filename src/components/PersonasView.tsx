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
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#E4E4E7] pb-5">
        <div>
          <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-[#111113]">
            ФИО и фото персонажей
          </h1>
          <p className="text-xs text-[#71717A] mt-1.5">
            Учёт имён и портретов, чтобы они не повторялись в демо. Имя «Вера» закрыто для новых концептов.
          </p>
        </div>

        <div className="flex flex-wrap lg:flex-nowrap items-center gap-2">
          <div
            className="inline-flex items-center p-0.5 bg-[#F4F4F5] border border-[#E4E4E7] rounded-md gap-0.5"
            role="group"
            aria-label="Фильтр по статусу персонажа"
          >
            {STATUS_FILTER_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setStatusFilter(opt.value)}
                aria-pressed={statusFilter === opt.value}
                className={`px-3 py-1.5 text-xs font-medium rounded-[5px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  statusFilter === opt.value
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
                className={`px-3 py-1.5 text-xs font-medium rounded-[5px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  genderFilter === opt.value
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
        Показано: {filtered.length} · Свободных в пуле: {freeCount} · Заняты на сайте: {liveCount}
      </div>

      <div className="bg-white border border-[#E4E4E7] rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[13px]">
            <thead>
              <tr className="border-b border-[#E4E4E7] bg-[#FAFAFA] text-[11.5px] font-medium text-[#71717A]">
                <th className="py-2.5 px-4 font-medium">ID</th>
                <th className="py-2.5 px-4 font-medium">ФИО психолога</th>
                <th className="py-2.5 px-4 font-medium">Статус</th>
                <th className="py-2.5 px-4 font-medium">Папка фото</th>
                <th className="py-2.5 px-4 font-medium">Примечание / концепт</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EBEBEF]">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-[#FAFAFA] transition-colors">
                  <td className="py-2.5 px-4 font-mono text-xs text-[#71717A] whitespace-nowrap">
                    {p.id}
                  </td>
                  <td className="py-2.5 px-4 font-medium text-[#111113] whitespace-nowrap">
                    {p.name}{' '}
                    <span className="text-xs font-normal text-[#71717A]">
                      ({p.gender === 'f' ? 'Ж' : 'М'})
                    </span>
                  </td>
                  <td
                    className={`py-2.5 px-4 text-xs font-medium whitespace-nowrap ${
                      p.status === 'free'
                        ? 'text-[#15803D]'
                        : p.status === 'used_live'
                          ? 'text-[#B45309]'
                          : 'text-[#52525B]'
                    }`}
                  >
                    {STATUS_LABEL[p.status]}
                  </td>
                  <td className="py-2.5 px-4 font-mono text-xs text-[#52525B] whitespace-nowrap">
                    {p.photo}
                  </td>
                  <td className="py-2.5 px-4 text-xs text-[#52525B]">
                    {p.concept ? (
                      <>
                        <span className="font-mono text-[#111113]">{p.concept}</span> · {p.note}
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
