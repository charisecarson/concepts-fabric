import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import rawData from './data/fabricData.json';
import type { ActiveTab, FabricData } from './types/fabric';
import { CuratorHomeView } from './components/CuratorHomeView';
import { RegistryView } from './components/RegistryView';
import { ArchetypesView } from './components/ArchetypesView';
import { PersonasView } from './components/PersonasView';
import { PromptsView } from './components/PromptsView';

const data = rawData as FabricData;
const REPO_SLUG_STORAGE_KEY = 'concepts_fabric_repo_slug';

const NAV_ITEMS: Array<{ id: ActiveTab; label: string }> = [
  { id: 'curator', label: 'Куратор' },
  { id: 'registry', label: 'Реестр' },
  { id: 'archetypes', label: 'Типажи' },
  { id: 'personas', label: 'Персоны' },
  { id: 'prompts', label: 'Промпты' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('curator');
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

  const miniPrompt = data.prompts.find((p) => p.filename === '01-mini-vizitka.md');

  const jumpToPromptBuilder = () => {
    setActiveTab('curator');
    window.setTimeout(() => {
      document
        .getElementById('gpt-prompt-builder')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  return (
    <div className="min-h-screen bg-[#f6f5f2] text-[#191918] flex flex-col">
      {/* Clean 3-zone top navigation bar */}
      <header className="sticky top-0 z-30 bg-[#f6f5f2]/95 backdrop-blur-sm border-b border-[#e4e2dc]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setActiveTab('curator')}
            className="text-base font-semibold tracking-tight text-[#191918] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Concepts Fabric
          </button>

          <nav
            aria-label="Разделы кураторского центра"
            className="flex items-center gap-1 sm:gap-2 overflow-x-auto"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`px-3 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 border-b-2 cursor-pointer ${
                    isActive
                      ? 'border-[#254b3b] text-[#191918]'
                      : 'border-transparent text-[#5e5c56] hover:text-[#191918]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={jumpToPromptBuilder}
            className="hidden sm:inline-flex items-center gap-2 bg-[#254b3b] text-white text-xs font-medium px-4 py-2 rounded-lg hover:bg-[#1d3c2f] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            Промпт для GPT
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-5 sm:px-8 py-8 sm:py-10">
        {activeTab === 'curator' && (
          <CuratorHomeView
            data={data}
            repoSlug={repoSlug}
            onRepoSlugChange={setRepoSlug}
            onNavigate={setActiveTab}
          />
        )}
        {activeTab === 'registry' && (
          <RegistryView
            registry={data.registry}
            retrospective={data.retrospective}
            folders={data.folders}
          />
        )}
        {activeTab === 'archetypes' && (
          <ArchetypesView
            archetypes={data.archetypes}
            miniPromptText={miniPrompt?.text ?? ''}
          />
        )}
        {activeTab === 'personas' && <PersonasView personas={data.personas} />}
        {activeTab === 'prompts' && <PromptsView prompts={data.prompts} />}
      </main>

      <footer className="border-t border-[#e4e2dc] mt-12">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-[#5e5c56]">
          <span>
            Greendiz Psy · Кураторский репозиторий{' '}
            <span className="font-mono text-[#191918]">{repoSlug}</span>
          </span>
          <button
            type="button"
            onClick={() => setActiveTab('registry')}
            className="text-[#254b3b] font-medium hover:underline cursor-pointer"
          >
            Реестр концептов и журнал отладки
          </button>
        </div>
      </footer>
    </div>
  );
}
