import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  FolderTree,
  LayoutList,
  Menu,
  PenLine,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import rawData from './data/fabricData.json';
import type { ActiveTab, FabricData } from './types/fabric';
import { CuratorHomeView } from './components/CuratorHomeView';
import { RepoMapView } from './components/RepoMapView';
import { RegistryView } from './components/RegistryView';
import { ArchetypesView } from './components/ArchetypesView';
import { PersonasView } from './components/PersonasView';
import { PromptsView } from './components/PromptsView';

const data = rawData as FabricData;
const REPO_SLUG_STORAGE_KEY = 'concepts_fabric_repo_slug';

interface NavItem {
  id: ActiveTab;
  label: string;
  group: 'work' | 'reference';
  meta?: string;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('curator');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [editingRepo, setEditingRepo] = useState(false);
  const [repoSlug, setRepoSlug] = useState<string>(() => {
    try {
      const saved = window.localStorage.getItem(REPO_SLUG_STORAGE_KEY);
      if (!saved || saved === 'reshetovan-sing2/concepts-fabric') {
        return data.repoName;
      }
      return saved;
    } catch {
      return data.repoName;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(REPO_SLUG_STORAGE_KEY, repoSlug);
    } catch {
      // Ignore storage errors in restricted iframes
    }
  }, [repoSlug]);

  const freePersonasCount = useMemo(
    () => data.personas.filter((p) => p.status === 'free').length,
    []
  );

  const navItems: NavItem[] = useMemo(
    () => [
      { id: 'curator', label: 'Генератор промпта', group: 'work' },
      { id: 'map', label: 'Карта папок', group: 'work' },
      {
        id: 'registry',
        label: 'Реестр и прогресс',
        group: 'work',
        meta: String(data.registry.length),
      },
      {
        id: 'archetypes',
        label: 'Типажи',
        group: 'reference',
        meta: String(data.archetypes.length),
      },
      {
        id: 'personas',
        label: 'ФИО и фото',
        group: 'reference',
        meta: `${freePersonasCount} своб.`,
      },
      {
        id: 'prompts',
        label: 'Промпты и этапы',
        group: 'reference',
        meta: String(data.prompts.length),
      },
    ],
    [freePersonasCount]
  );

  const miniPrompt = data.prompts.find((p) => p.filename === '01-mini-vizitka.md');
  const activeNavLabel =
    navItems.find((n) => n.id === activeTab)?.label ?? 'Генератор промпта';

  const handleSelectTab = (tab: ActiveTab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const renderIcon = (id: ActiveTab, isActive: boolean) => {
    const cls = `w-4 h-4 shrink-0 ${isActive ? 'text-[#1f4d3a]' : 'text-[#7c7971]'}`;
    switch (id) {
      case 'curator':
        return <PenLine className={cls} aria-hidden="true" />;
      case 'map':
        return <FolderTree className={cls} aria-hidden="true" />;
      case 'registry':
        return <LayoutList className={cls} aria-hidden="true" />;
      case 'archetypes':
        return <Users className={cls} aria-hidden="true" />;
      case 'personas':
        return <UserCheck className={cls} aria-hidden="true" />;
      case 'prompts':
        return <BookOpen className={cls} aria-hidden="true" />;
    }
  };

  const renderSidebarNav = () => (
    <div className="flex flex-col h-full justify-between">
      <div className="space-y-7">
        {/* Brand */}
        <div className="px-2.5 pt-1">
          <button
            type="button"
            onClick={() => handleSelectTab('curator')}
            className="text-left block cursor-pointer"
          >
            <div className="text-[15px] font-bold tracking-tight text-[#1c1b19]">
              Concepts Fabric
            </div>
            <div className="text-xs text-[#7c7971] mt-0.5">
              Куратор · Greendiz Psy
            </div>
          </button>
        </div>

        {/* Navigation Groups */}
        <nav aria-label="Разделы кураторского центра" className="space-y-6">
          {(
            [
              ['work', 'Работа'],
              ['reference', 'Справочники'],
            ] as const
          ).map(([groupKey, groupTitle]) => (
            <div key={groupKey} className="space-y-1">
              <div className="px-2.5 pb-1 text-[11px] font-semibold text-[#8c8981] tracking-wide">
                {groupTitle}
              </div>
              {navItems
                .filter((item) => item.group === groupKey)
                .map((item) => {
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectTab(item.id)}
                      aria-current={isActive ? 'page' : undefined}
                      className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-[13.5px] transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-white text-[#1c1b19] font-semibold shadow-2xs border border-[#e6e4de]'
                          : 'text-[#4d4b46] hover:text-[#1c1b19] hover:bg-[#ebe9e2] border border-transparent'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        {renderIcon(item.id, isActive)}
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.meta && (
                        <span className="font-mono text-[11px] text-[#7c7971] tabular-nums shrink-0">
                          {item.meta}
                        </span>
                      )}
                    </button>
                  );
                })}
            </div>
          ))}
        </nav>
      </div>

      {/* Quiet Repo Settings Footer inside Sidebar */}
      <div className="pt-4 border-t border-[#e5e3dc] px-2 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-[#7c7971]">
            Репозиторий GitHub
          </span>
          <button
            type="button"
            onClick={() => setEditingRepo((v) => !v)}
            className="text-[11px] font-medium text-[#1f4d3a] hover:underline cursor-pointer"
          >
            {editingRepo ? 'Готово' : 'Изменить'}
          </button>
        </div>

        {editingRepo ? (
          <div className="space-y-1.5">
            <label htmlFor="repo-slug-input" className="sr-only">
              GitHub-репозиторий для raw-ссылок
            </label>
            <input
              id="repo-slug-input"
              type="text"
              value={repoSlug}
              onChange={(e) => setRepoSlug(e.target.value)}
              placeholder="charisecarson/concepts-fabric"
              className="w-full px-2.5 py-1.5 text-xs font-mono bg-white border border-[#dad7cf] rounded-md text-[#1c1b19] focus:outline-none focus:border-[#1f4d3a]"
            />
            <p className="text-[11px] text-[#7c7971] leading-snug">
              Обновляет raw-ссылки в промптах.
            </p>
          </div>
        ) : (
          <div
            className="font-mono text-[11.5px] text-[#3b3935] truncate"
            title={repoSlug}
          >
            {repoSlug}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#faf9f7] text-[#1c1b19] flex flex-col lg:flex-row">
      {/* Mobile Compact Top Header */}
      <header className="lg:hidden sticky top-0 z-30 h-14 bg-[#f3f2ee]/95 backdrop-blur-sm border-b border-[#e5e3dc] px-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Открыть меню разделов"
            className="p-2 -ml-1 text-[#1c1b19] hover:bg-[#e8e6df] rounded-lg cursor-pointer"
          >
            <Menu className="w-5 h-5" aria-hidden="true" />
          </button>
          <span className="text-sm font-semibold text-[#1c1b19] truncate">
            {activeNavLabel}
          </span>
        </div>

        <button
          type="button"
          onClick={() => handleSelectTab(activeTab === 'map' ? 'curator' : 'map')}
          className="text-xs font-medium text-[#1f4d3a] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
        >
          {activeTab === 'map' ? 'Генератор' : 'Карта папок'}
        </button>
      </header>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div
            className="fixed inset-0 bg-[#1c1b19]/30"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-[272px] max-w-[82vw] bg-[#f3f2ee] border-r border-[#e5e3dc] p-4 flex flex-col h-full">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Закрыть меню"
              className="absolute top-3.5 right-3 p-1.5 text-[#5c5a54] hover:text-[#1c1b19] rounded-md cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
            {renderSidebarNav()}
          </div>
        </div>
      )}

      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:block w-[252px] shrink-0 bg-[#f3f2ee] border-r border-[#e5e3dc] sticky top-0 h-screen p-4 overflow-y-auto">
        {renderSidebarNav()}
      </aside>

      {/* Focused Main Workspace Viewport */}
      <main className="flex-1 min-w-0">
        <div className="max-w-[1120px] mx-auto px-5 sm:px-8 lg:px-10 py-7 sm:py-9">
          {activeTab === 'curator' && (
            <CuratorHomeView
              data={data}
              repoSlug={repoSlug}
              onNavigate={handleSelectTab}
            />
          )}
          {activeTab === 'map' && (
            <RepoMapView
              files={data.files}
              folders={data.folders}
              repoSlug={repoSlug}
            />
          )}
          {activeTab === 'registry' && (
            <RegistryView
              registry={data.registry}
              retrospective={data.retrospective}
              onNavigate={handleSelectTab}
            />
          )}
          {activeTab === 'archetypes' && (
            <ArchetypesView
              archetypes={data.archetypes}
              miniPromptText={miniPrompt?.text ?? ''}
            />
          )}
          {activeTab === 'personas' && <PersonasView personas={data.personas} />}
          {activeTab === 'prompts' && (
            <PromptsView
              prompts={data.prompts}
              workflowStages={data.workflowStages}
            />
          )}
        </div>
      </main>
    </div>
  );
}
