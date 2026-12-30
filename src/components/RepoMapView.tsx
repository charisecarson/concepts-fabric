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
    <div id="repo-map" className="space-y-8">
      {/* Page Header + Live File Search */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#e6e4de] pb-5">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#1c1b19]">
            Карта папок репозитория
          </h1>
          <p className="text-sm text-[#5c5a54] mt-1">
            {files.length} файлов ({formatBytes(totalSizeBytes)}) в{' '}
            <span className="font-mono text-xs text-[#1c1b19]">{repoSlug}</span> · дублируется в{' '}
            <span className="font-mono text-xs text-[#1c1b19]">MAP.md</span>
          </p>
        </div>

        <div className="relative w-full lg:w-72">
          <label htmlFor="repo-file-search" className="sr-only">
            Найти папку или файл
          </label>
          <Search
            className="w-4 h-4 text-[#7c7971] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="repo-file-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Найти папку или файл..."
            className="w-full pl-9 pr-8 py-2 text-sm bg-white border border-[#dad7cf] rounded-lg text-[#1c1b19] placeholder:text-[#8c8981] focus:outline-none focus:border-[#1f4d3a]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Очистить поиск"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#7c7971] hover:text-[#1c1b19] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Live Search Results (shown only while searching) */}
      {searchQuery.trim().length > 0 && (
        <section
          aria-label="Результаты поиска по файлам"
          className="bg-white border border-[#e6e4de] rounded-xl p-5 space-y-3"
        >
          <div className="flex items-baseline justify-between gap-2 text-xs text-[#5c5a54]">
            <span className="font-medium text-[#1c1b19]">
              Найдено по запросу «{searchQuery.trim()}»: {searchResults.length}
              {searchResults.length === 30 ? '+' : ''}
            </span>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="text-[#1f4d3a] hover:underline cursor-pointer"
            >
              Закрыть поиск
            </button>
          </div>
          {searchResults.length === 0 ? (
            <p className="text-sm text-[#5c5a54] py-2">
              Ничего не нашлось. Попробуй часть имени файла или папки: например,{' '}
              <span className="font-mono text-xs text-[#1c1b19]">unsorted</span>,{' '}
              <span className="font-mono text-xs text-[#1c1b19]">sdvg</span> или{' '}
              <span className="font-mono text-xs text-[#1c1b19]">personas</span>.
            </p>
          ) : (
            <ul className="divide-y divide-[#f0eee8] max-h-64 overflow-y-auto">
              {searchResults.map((file) => (
                <li
                  key={file.path}
                  className="py-2 flex items-center justify-between gap-4 text-xs"
                >
                  <span className="font-mono text-[#1c1b19] truncate">
                    {file.path}
                  </span>
                  <span className="font-mono text-[#7c7971] tabular-nums shrink-0">
                    {formatBytes(file.size)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {/* Quick Cheat Sheet: Where to Put Things */}
      <section aria-label="Шпаргалка куда что класть" className="space-y-3">
        <h2 className="text-sm font-semibold text-[#1c1b19]">
          Шпаргалка: куда что складывать
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
          {QUICK_WHERE_TO_PUT.map((item) => {
            const isActive = selectedNodeId === item.nodeId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedNodeId(item.nodeId)}
                className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#eff5f1] border-[#1f4d3a]/40'
                    : 'bg-white border-[#e6e4de] hover:border-[#c9c5bb]'
                }`}
              >
                <div className="text-xs text-[#5c5a54] leading-snug">
                  {item.task}
                </div>
                <div className="mt-1.5 font-mono text-xs font-medium text-[#1f4d3a] truncate">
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
              <div key={zone.id} className="space-y-2.5">
                <div className="flex items-baseline justify-between gap-2 px-1">
                  <h2
                    className={`text-sm font-semibold ${
                      zone.id === 'active'
                        ? 'text-[#1f4d3a]'
                        : isMutedZone
                          ? 'text-[#6c6962]'
                          : 'text-[#1c1b19]'
                    }`}
                  >
                    {zone.title}
                  </h2>
                  <span className="text-xs text-[#7c7971]">{zone.subtitle}</span>
                </div>

                <div
                  className={`rounded-xl border divide-y overflow-hidden ${
                    isMutedZone
                      ? 'bg-[#f5f4f0] border-[#e6e4de] divide-[#e6e4de]'
                      : 'bg-white border-[#e6e4de] divide-[#f0eee8]'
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
                        className={`w-full text-left px-4 py-3.5 transition-colors flex items-start justify-between gap-4 cursor-pointer ${
                          isSelected
                            ? 'bg-[#eff5f1]'
                            : isMutedZone
                              ? 'hover:bg-[#efede7]'
                              : 'hover:bg-[#faf9f7]'
                        }`}
                      >
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex items-center gap-2">
                            {isSelected ? (
                              <FolderOpen
                                className="w-4 h-4 text-[#1f4d3a] shrink-0"
                                aria-hidden="true"
                              />
                            ) : (
                              <Folder
                                className={`w-4 h-4 shrink-0 ${
                                  isMutedZone ? 'text-[#8c8981]' : 'text-[#6c6962]'
                                }`}
                                aria-hidden="true"
                              />
                            )}
                            <span className="font-mono text-xs font-medium text-[#1c1b19]">
                              {node.pathLabel}
                            </span>
                            <span className="text-xs text-[#6c6962] truncate">
                              · {node.title}
                            </span>
                          </div>
                          <p className="text-xs text-[#5c5a54] pl-6 leading-relaxed">
                            {node.shortDesc}
                          </p>
                        </div>

                        <span className="font-mono text-[11px] text-[#7c7971] tabular-nums shrink-0 pt-0.5">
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
        <aside className="lg:col-span-5 lg:sticky lg:top-6 bg-white border border-[#e6e4de] rounded-xl p-5 space-y-5">
          <div className="space-y-1.5 border-b border-[#f0eee8] pb-4">
            <div className="font-mono text-xs font-medium text-[#1f4d3a]">
              {selectedNode.pathLabel}
            </div>
            <h3 className="text-lg font-semibold text-[#1c1b19]">
              {selectedNode.title}
            </h3>
            <p className="text-xs text-[#4d4b46] leading-relaxed">
              {selectedNode.whenToUse}
            </p>
            {selectedNode.putHere && (
              <p className="text-xs text-[#1f4d3a] bg-[#eff5f1] rounded-lg px-3 py-2 mt-2 leading-relaxed">
                {selectedNode.putHere}
              </p>
            )}
          </div>

          <div className="space-y-2.5">
            <div className="flex items-baseline justify-between text-xs text-[#5c5a54]">
              <span className="font-medium text-[#1c1b19]">
                Что сейчас лежит внутри
              </span>
              <span className="font-mono tabular-nums">
                {selectedFiles.length} файлов
              </span>
            </div>

            {selectedChildren.length === 0 ? (
              <p className="text-xs text-[#7c7971] py-3">
                Папка пока пуста — файлы появятся здесь после первого добавления.
              </p>
            ) : (
              <ul className="divide-y divide-[#f0eee8] max-h-[380px] overflow-y-auto pr-1">
                {selectedChildren.map((child) => (
                  <li
                    key={child.name}
                    className="py-2 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      {child.isDir ? (
                        <Folder
                          className="w-3.5 h-3.5 text-[#1f4d3a] shrink-0"
                          aria-hidden="true"
                        />
                      ) : (
                        <FileText
                          className="w-3.5 h-3.5 text-[#7c7971] shrink-0"
                          aria-hidden="true"
                        />
                      )}
                      <span className="font-mono text-[#1c1b19] truncate">
                        {child.name}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] text-[#7c7971] tabular-nums shrink-0">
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
