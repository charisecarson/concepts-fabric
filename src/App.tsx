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
    const cls = `w-[15px] h-[15px] shrink-0 transition-colors ${
      isActive ? 'text-[#111113]' : 'text-[#71717A]'
    }`;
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
        {/* Brand Wordmark */}
        <div className="px-2.5 pt-1">
          <button
            type="button"
            onClick={() => handleSelectTab('curator')}
            className="text-left block cursor-pointer group"
          >
            <div className="text-[15px] font-semibold tracking-[-0.02em] text-[#111113]">
              Concepts Fabric
            </div>
            <div className="text-[11.5px] text-[#71717A] mt-0.5">
              Greendiz Psy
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
            <div key={groupKey} className="space-y-0.5">
              <div className="px-2.5 pb-1.5 text-[11px] font-medium text-[#71717A]">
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
                      className={`w-full flex items-center justify-between gap-2 px-2.5 py-[7px] rounded-md text-[13px] transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-white text-[#111113] font-semibold border border-[#E4E4E7] shadow-[0_1px_2px_rgba(0,0,0,0.03)]'
                          : 'text-[#52525B] hover:text-[#111113] hover:bg-[#ECECEF] border border-transparent'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        {renderIcon(item.id, isActive)}
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.meta && (
                        <span
                          className={`font-mono text-[11px] tabular-nums shrink-0 ${
                            isActive ? 'text-[#52525B]' : 'text-[#8E8E96]'
                          }`}
                        >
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
      <div className="pt-4 border-t border-[#E4E4E7] px-2.5 space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-[#71717A]">
            Репозиторий
          </span>
          <button
            type="button"
            onClick={() => setEditingRepo((v) => !v)}
            className="text-[11px] font-medium text-[#111113] hover:underline cursor-pointer"
          >
            {editingRepo ? 'Готово' : 'Изменить'}
          </button>
        </div>

        {editingRepo ? (
          <div className="space-y-1.5 pt-0.5">
            <label htmlFor="repo-slug-input" className="sr-only">
              GitHub-репозиторий
            </label>
            <input
              id="repo-slug-input"
              type="text"
              value={repoSlug}
              onChange={(e) => setRepoSlug(e.target.value)}
              placeholder="charisecarson/concepts-fabric"
              className="w-full px-2.5 py-1.5 text-xs font-mono bg-white border border-[#D4D4D8] rounded-md text-[#111113] focus:outline-none focus:border-[#111113]"
            />
            <p className="text-[11px] text-[#71717A] leading-snug">
              Имя синхронизированного репо.
            </p>
          </div>
        ) : (
          <div
            className="font-mono text-[11px] text-[#52525B] truncate"
            title={repoSlug}
          >
            {repoSlug}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-white text-[#111113] flex flex-col lg:flex-row">
      {/* Mobile Compact Top Header */}
      <header className="lg:hidden sticky top-0 z-30 h-13 bg-white/95 backdrop-blur-sm border-b border-[#E4E4E7] px-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Открыть меню разделов"
            className="p-2 -ml-1 text-[#111113] hover:bg-[#F4F4F5] rounded-md cursor-pointer"
          >
            <Menu className="w-4 h-4" aria-hidden="true" />
          </button>
          <span className="text-sm font-semibold text-[#111113] truncate">
            {activeNavLabel}
          </span>
        </div>

        <button
          type="button"
          onClick={() => handleSelectTab(activeTab === 'map' ? 'curator' : 'map')}
          className="text-xs font-medium text-[#111113] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
        >
          {activeTab === 'map' ? 'Генератор' : 'Карта папок'}
        </button>
      </header>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div
            className="fixed inset-0 bg-black/25"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-[260px] max-w-[82vw] bg-[#F7F7F8] border-r border-[#E4E4E7] p-4 flex flex-col h-full">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Закрыть меню"
              className="absolute top-3.5 right-3 p-1.5 text-[#71717A] hover:text-[#111113] rounded-md cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
            {renderSidebarNav()}
          </div>
        </div>
      )}

      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:block w-[244px] shrink-0 bg-[#F7F7F8] border-r border-[#E4E4E7] sticky top-0 h-screen px-3.5 py-5 overflow-y-auto">
        {renderSidebarNav()}
      </aside>

      {/* Focused Main Workspace Viewport */}
      <main className="flex-1 min-w-0 bg-white">
        <div className="max-w-[1140px] mx-auto px-5 sm:px-8 lg:px-10 py-6 sm:py-8">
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
