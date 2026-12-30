import { useMemo, useState } from 'react';
import {
  FileText,
  Folder,
  FolderOpen,
  Search,
  X,
} from 'lucide-react';
import type { FileEntry, FolderSummary } from '../types/fabric';
import { formatBytes } from '../lib/fabricUtils';
import {
  QUICK_WHERE_TO_PUT,
  REPO_MAP_NODES,
  REPO_ZONES,
  getFilesForNode,
  getImmediateChildrenSummary,
  searchRepoFiles,
  type RepoMapNode,
} from '../lib/repoMapUtils';

interface RepoMapViewProps {
  files: FileEntry[];
  folders: FolderSummary[];
  repoSlug: string;
}

export function RepoMapView({ files, folders, repoSlug }: RepoMapViewProps) {
  const [selectedNodeId, setSelectedNodeId] = useState<string>('mini-drafts');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const selectedNode: RepoMapNode = useMemo(
    () =>
      REPO_MAP_NODES.find((n) => n.id === selectedNodeId) ?? REPO_MAP_NODES[0],
    [selectedNodeId]
  );

  const nodeFileCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const node of REPO_MAP_NODES) {
      counts.set(node.id, getFilesForNode(files, node).length);
    }
    return counts;
  }, [files]);

  const selectedFiles = useMemo(
    () => getFilesForNode(files, selectedNode),
    [files, selectedNode]
  );

  const selectedChildren = useMemo(() => {
    const prefix = selectedNode.id === 'medium-demos' ? '' : selectedNode.prefix;
    return getImmediateChildrenSummary(selectedFiles, prefix);
  }, [selectedFiles, selectedNode]);

  const searchResults = useMemo(
    () => searchRepoFiles(files, searchQuery, 30),
    [files, searchQuery]
  );

  const totalSizeBytes = useMemo(
    () => folders.reduce((sum, f) => sum + f.bytes, 0),
    [folders]
  );

  return (
    <div id="repo-map" className="space-y-6">
      {/* Page Header + Live File Search */}
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#E4E4E7] pb-5">
        <div>
          <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-[#111113]">
            Карта папок репозитория
          </h1>
          <p className="text-xs text-[#71717A] mt-1.5">
            <span className="font-mono text-[#111113] tabular-nums">{files.length}</span> файлов ({formatBytes(totalSizeBytes)}) в{' '}
            <span className="font-mono text-[#111113]">{repoSlug}</span> · дублируется в{' '}
            <span className="font-mono text-[#111113]">MAP.md</span>
          </p>
        </div>

        <div className="relative w-full lg:w-72">
          <label htmlFor="repo-file-search" className="sr-only">
            Найти папку или файл
          </label>
          <Search
            className="w-3.5 h-3.5 text-[#71717A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="repo-file-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Найти папку или файл..."
            className="w-full pl-8.5 pr-8 py-1.5 text-[13px] bg-white border border-[#D4D4D8] rounded-md text-[#111113] placeholder:text-[#A1A1AA] hover:border-[#A1A1AA] focus:outline-none focus:border-[#111113] transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Очистить поиск"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#71717A] hover:text-[#111113] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </header>

      {/* Live Search Results (shown only while searching) */}
      {searchQuery.trim().length > 0 && (
        <section
          aria-label="Результаты поиска по файлам"
          className="bg-[#FAFAFA] border border-[#E4E4E7] rounded-lg overflow-hidden"
        >
          <div className="flex items-baseline justify-between gap-2 px-4 py-2.5 bg-white border-b border-[#E4E4E7] text-xs">
            <span className="font-medium text-[#111113]">
              Найдено по запросу «{searchQuery.trim()}»: {searchResults.length}
              {searchResults.length === 30 ? '+' : ''}
            </span>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="text-[#52525B] hover:text-[#111113] cursor-pointer"
            >
              Закрыть
            </button>
          </div>
          {searchResults.length === 0 ? (
            <p className="text-xs text-[#52525B] px-4 py-4">
              Ничего не нашлось. Попробуй часть имени файла или папки:{' '}
              <span className="font-mono text-[#111113]">unsorted</span>,{' '}
              <span className="font-mono text-[#111113]">sdvg</span> или{' '}
              <span className="font-mono text-[#111113]">personas</span>.
            </p>
          ) : (
            <ul className="divide-y divide-[#EBEBEF] max-h-64 overflow-y-auto px-4">
              {searchResults.map((file) => (
                <li
                  key={file.path}
                  className="py-2 flex items-center justify-between gap-4 text-xs"
                >
                  <span className="font-mono text-[#111113] truncate">
                    {file.path}
                  </span>
                  <span className="font-mono text-[#71717A] tabular-nums shrink-0">
                    {formatBytes(file.size)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {/* Quick Cheat Sheet: Single Hairline-Divided Strip */}
      <section aria-label="Шпаргалка куда что класть" className="space-y-2">
        <h2 className="text-xs font-medium text-[#71717A]">
          Куда что складывать
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-px bg-[#E4E4E7] border border-[#E4E4E7] rounded-lg overflow-hidden">
          {QUICK_WHERE_TO_PUT.map((item) => {
            const isActive = selectedNodeId === item.nodeId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedNodeId(item.nodeId)}
                className={`text-left px-3.5 py-3 transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#F4F4F5]'
                    : 'bg-white hover:bg-[#FAFAFA]'
                }`}
              >
                <div className="text-[11.5px] text-[#52525B] leading-snug">
                  {item.task}
                </div>
                <div
                  className={`mt-1 font-mono text-xs truncate ${
                    isActive
                      ? 'font-semibold text-[#111113]'
                      : 'font-medium text-[#18181B]'
                  }`}
                >
                  {item.path}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main 2-Column Visual Map + Live Folder Inspector */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: 4 Clear Zones */}
        <div className="lg:col-span-7 space-y-6">
          {REPO_ZONES.map((zone) => {
            const zoneNodes = REPO_MAP_NODES.filter((n) => n.zone === zone.id);
            const isMutedZone = zone.id === 'archive';
            return (
              <div key={zone.id} className="space-y-2">
                <div className="flex items-baseline justify-between gap-2">
                  <h2
                    className={`text-[13px] font-semibold ${
                      isMutedZone ? 'text-[#71717A]' : 'text-[#111113]'
                    }`}
                  >
                    {zone.title}
                  </h2>
                  <span className="text-[11.5px] text-[#71717A]">{zone.subtitle}</span>
                </div>

                <div
                  className={`rounded-lg border border-[#E4E4E7] divide-y divide-[#EBEBEF] overflow-hidden ${
                    isMutedZone ? 'bg-[#FAFAFA]' : 'bg-white'
                  }`}
                >
                  {zoneNodes.map((node) => {
                    const isSelected = selectedNode.id === node.id;
                    const count = nodeFileCounts.get(node.id) ?? 0;
                    return (
                      <button
                        key={node.id}
                        type="button"
                        onClick={() => setSelectedNodeId(node.id)}
                        aria-current={isSelected ? 'true' : undefined}
                        className={`w-full text-left px-4 py-3 transition-colors flex items-start justify-between gap-4 cursor-pointer ${
                          isSelected
                            ? 'bg-[#F4F4F5]'
                            : 'hover:bg-[#FAFAFA]'
                        }`}
                      >
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex items-center gap-2">
                            {isSelected ? (
                              <FolderOpen
                                className="w-3.5 h-3.5 text-[#111113] shrink-0"
                                aria-hidden="true"
                              />
                            ) : (
                              <Folder
                                className={`w-3.5 h-3.5 shrink-0 ${
                                  isMutedZone ? 'text-[#A1A1AA]' : 'text-[#71717A]'
                                }`}
                                aria-hidden="true"
                              />
                            )}
                            <span
                              className={`font-mono text-xs ${
                                isSelected
                                  ? 'font-semibold text-[#111113]'
                                  : 'font-medium text-[#18181B]'
                              }`}
                            >
                              {node.pathLabel}
                            </span>
                            <span className="text-xs text-[#71717A] truncate">
                              · {node.title}
                            </span>
                          </div>
                          <p className="text-xs text-[#52525B] pl-5.5 leading-relaxed">
                            {node.shortDesc}
                          </p>
                        </div>

                        <span className="font-mono text-[11px] text-[#71717A] tabular-nums shrink-0 pt-0.5">
                          {count} ф.
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Right: Sticky Live Folder Contents Inspector */}
        <aside className="lg:col-span-5 lg:sticky lg:top-6 bg-[#FAFAFA] border border-[#E4E4E7] rounded-lg overflow-hidden">
          <div className="px-5 py-4 bg-white border-b border-[#E4E4E7] space-y-1.5">
            <div className="font-mono text-[11.5px] font-medium text-[#52525B]">
              {selectedNode.pathLabel}
            </div>
            <h3 className="text-[16px] font-semibold tracking-[-0.01em] text-[#111113]">
              {selectedNode.title}
            </h3>
            <p className="text-xs text-[#52525B] leading-relaxed">
              {selectedNode.whenToUse}
            </p>
            {selectedNode.putHere && (
              <p className="text-xs text-[#111113] pt-1.5 leading-relaxed font-medium">
                {selectedNode.putHere}
              </p>
            )}
          </div>

          <div className="px-5 py-4 space-y-2.5">
            <div className="flex items-baseline justify-between text-xs text-[#71717A]">
              <span className="font-medium text-[#111113]">
                Содержимое папки
              </span>
              <span className="font-mono text-[11px] tabular-nums">
                {selectedFiles.length} файлов
              </span>
            </div>

            {selectedChildren.length === 0 ? (
              <p className="text-xs text-[#71717A] py-3">
                Папка пока пуста — файлы появятся здесь после первого добавления.
              </p>
            ) : (
              <ul className="divide-y divide-[#EBEBEF] max-h-[380px] overflow-y-auto pr-1">
                {selectedChildren.map((child) => (
                  <li
                    key={child.name}
                    className="py-2 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      {child.isDir ? (
                        <Folder
                          className="w-3.5 h-3.5 text-[#111113] shrink-0"
                          aria-hidden="true"
                        />
                      ) : (
                        <FileText
                          className="w-3.5 h-3.5 text-[#71717A] shrink-0"
                          aria-hidden="true"
                        />
                      )}
                      <span className="font-mono text-[#18181B] truncate">
                        {child.name}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] text-[#71717A] tabular-nums shrink-0">
                      {child.isDir
                        ? `${child.fileCount} ф.`
                        : formatBytes(child.totalBytes)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </section>
    </div>
  );
}
