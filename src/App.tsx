import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, Plus } from 'lucide-react';
import { ArticleModal } from './components/ArticleModal';
import { EditorialImage } from './components/EditorialImage';
import { SecretArcade } from './components/SecretArcade';
import { SubmitStoryModal } from './components/SubmitStoryModal';
import { CORRECTIONS, INITIAL_ARTICLES } from './data/articles';
import { ArcadeScores, NewsArticle, NewsCategory } from './types/news';
import { soundEngine } from './utils/sound';

const NAV_CATEGORIES: { label: string; value: NewsCategory }[] = [
  { label: 'Front Page', value: 'All' },
  { label: 'World', value: 'World' },
  { label: 'Tech', value: 'Tech' },
  { label: 'Culture', value: 'Culture' },
  { label: 'Opinion', value: 'Opinion' },
];

const STORAGE_ARTICLES_KEY = 'metro_chronicle_custom_articles_v1';
const STORAGE_SCORES_KEY = 'metro_chronicle_arcade_scores_v1';
const STORAGE_FLAGGED_KEY = 'metro_chronicle_recommended_v1';

const DEFAULT_SCORES: ArcadeScores = {
  snake: 0,
  sweeperBestSeconds: null,
  sweeperWins: 0,
  game2048: 0,
};

function BrandEmblem() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="shrink-0 text-red-800"
    >
      <rect x="2" y="3" width="20" height="18" rx="2" stroke="currentColor" strokeWidth="1.8" />
      <path d="M6 8H18M6 12H13M6 16H11" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <rect x="15" y="12" width="3" height="4" fill="currentColor" />
    </svg>
  );
}

export default function App() {
  const [articles, setArticles] = useState<NewsArticle[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_ARTICLES_KEY);
      if (saved) {
        const custom = JSON.parse(saved) as NewsArticle[];
        return [...custom, ...INITIAL_ARTICLES];
      }
    } catch {
      // Ignore storage errors
    }
    return INITIAL_ARTICLES;
  });

  const [scores, setScores] = useState<ArcadeScores>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_SCORES_KEY);
      if (saved) return { ...DEFAULT_SCORES, ...JSON.parse(saved) };
    } catch {
      // Ignore storage errors
    }
    return DEFAULT_SCORES;
  });

  const [flaggedIds, setFlaggedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_FLAGGED_KEY);
      if (saved) return JSON.parse(saved) as string[];
    } catch {
      // Ignore storage errors
    }
    return [];
  });

  const [selectedCategory, setSelectedCategory] = useState<NewsCategory>('All');
  const [activeArticleId, setActiveArticleId] = useState<string | null>(null);
  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const [inSecretArcade, setInSecretArcade] = useState(false);

  // Rolling timestamp queue for reliable triple-click detection on the logo
  const logoClickTimesRef = useRef<number[]>([]);

  useEffect(() => {
    try {
      const customOnly = articles.filter((a) => a.isUserSubmitted);
      localStorage.setItem(STORAGE_ARTICLES_KEY, JSON.stringify(customOnly));
    } catch {
      // Ignore storage errors
    }
  }, [articles]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SCORES_KEY, JSON.stringify(scores));
    } catch {
      // Ignore storage errors
    }
  }, [scores]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_FLAGGED_KEY, JSON.stringify(flaggedIds));
    } catch {
      // Ignore storage errors
    }
  }, [flaggedIds]);

  const handleLogoClick = useCallback(() => {
    const now = performance.now();
    const recent = logoClickTimesRef.current.filter((t) => now - t < 750);
    recent.push(now);
    logoClickTimesRef.current = recent;

    if (recent.length >= 3) {
      logoClickTimesRef.current = [];
      soundEngine.playSecretUnlock();
      setActiveArticleId(null);
      setSubmitModalOpen(false);
      setInSecretArcade(true);
      return;
    }

    // Normal single-click behavior: go to Front Page and scroll to top
    setSelectedCategory('All');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleFlagPlausible = useCallback(
    (id: string) => {
      if (flaggedIds.includes(id)) return;
      setFlaggedIds((prev) => [...prev, id]);
      setArticles((prev) =>
        prev.map((a) =>
          a.id === id ? { ...a, plausibilityCount: a.plausibilityCount + 1 } : a
        )
      );
    },
    [flaggedIds]
  );

  const handlePublishStory = useCallback((newArticle: NewsArticle) => {
    setArticles((prev) => [newArticle, ...prev]);
    setSelectedCategory('All');
    setActiveArticleId(newArticle.id);
  }, []);

  if (inSecretArcade) {
    return (
      <SecretArcade
        scores={scores}
        onUpdateScores={setScores}
        onExit={() => setInSecretArcade(false)}
      />
    );
  }

  const filteredArticles =
    selectedCategory === 'All'
      ? articles
      : articles.filter((a) => a.category === selectedCategory);

  const leadArticle = filteredArticles[0] ?? null;
  const secondaryArticles = filteredArticles.slice(1, 4);
  const dispatchArticles = filteredArticles.slice(4);
  const activeArticle = articles.find((a) => a.id === activeArticleId) ?? null;

  return (
    <div className="min-h-screen bg-[#FBF9F5] text-stone-900 flex flex-col">
      {/* Strict 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-[#FBF9F5]/95 backdrop-blur border-b border-stone-200">
        <div className="max-w-6xl mx-auto px-6 py-3.5 flex items-center justify-between gap-8">
          {/* Zone 1: Triple-clickable Brand Logo */}
          <button
            type="button"
            onClick={handleLogoClick}
            className="inline-flex items-center gap-2.5 text-lg font-[family-name:var(--font-display)] font-bold tracking-tight text-stone-900 whitespace-nowrap shrink-0 cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-red-800 rounded-sm"
            aria-label="The Metro Chronicle logo"
          >
            <BrandEmblem />
            <span>The Metro Chronicle</span>
          </button>

          {/* Zone 2: 5 clean single-line navigation links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-stone-600">
            {NAV_CATEGORIES.map((cat) => (
              <button
                key={cat.value}
                type="button"
                onClick={() => setSelectedCategory(cat.value)}
                className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors ${
                  selectedCategory === cat.value
                    ? 'text-stone-900 border-b border-red-800 font-semibold'
                    : 'hover:text-stone-900'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setSubmitModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-stone-900 hover:bg-stone-800 text-white transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Submit Story</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-6 pb-16">
        {/* Classic Broadsheet Masthead */}
        <section className="pt-8 pb-5 border-b-2 border-stone-900 text-center">
          <button
            type="button"
            onClick={handleLogoClick}
            className="font-[family-name:var(--font-display)] text-4xl sm:text-6xl font-extrabold tracking-tight text-stone-900 cursor-pointer select-none hover:opacity-90 transition-opacity"
          >
            The Metro Chronicle
          </button>

          <div className="mt-4 pt-3 border-t border-stone-300 flex flex-wrap items-center justify-center sm:justify-between gap-4 text-xs text-stone-600">
            <span>Tuesday, December 8, 2026</span>
            <span className="hidden sm:inline text-stone-400" aria-hidden="true">·</span>
            <span>Vol. CXIV, No. 342 · Morning Edition</span>
            <span className="hidden sm:inline text-stone-400" aria-hidden="true">·</span>
            <span>Weather: 58°F, Clear Skies</span>
          </div>
        </section>

        {/* Mobile Category Tabs */}
        <div className="flex md:hidden items-center gap-2 overflow-x-auto py-3 border-b border-stone-200">
          {NAV_CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              type="button"
              onClick={() => setSelectedCategory(cat.value)}
              className={`px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                selectedCategory === cat.value
                  ? 'bg-stone-900 text-white'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Tier 1: Lead Story */}
        {leadArticle && (
          <section className="py-8 sm:py-10 border-b border-stone-300">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              <div className="lg:col-span-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-xs text-stone-500">
                    <span className="font-semibold text-red-800">{leadArticle.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{leadArticle.readTime}</span>
                    <span aria-hidden="true">·</span>
                    <span>{leadArticle.verdict}</span>
                  </div>

                  <h1 className="mt-3 font-[family-name:var(--font-display)] text-3xl sm:text-4xl lg:text-[42px] font-bold leading-[1.12] tracking-tight text-stone-900 headline-balance">
                    <button
                      type="button"
                      onClick={() => setActiveArticleId(leadArticle.id)}
                      className="text-left hover:text-red-800 transition-colors cursor-pointer"
                    >
                      {leadArticle.title}
                    </button>
                  </h1>

                  <p className="mt-4 font-[family-name:var(--font-serif)] text-base sm:text-lg leading-relaxed text-stone-600">
                    {leadArticle.deck}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-stone-200 flex items-center justify-between gap-4">
                  <span className="text-xs font-medium text-stone-700">
                    By {leadArticle.author}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveArticleId(leadArticle.id)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-800 hover:text-red-900 whitespace-nowrap shrink-0"
                  >
                    <span>Read Full Story</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="lg:col-span-7">
                <button
                  type="button"
                  onClick={() => setActiveArticleId(leadArticle.id)}
                  className="block w-full text-left group cursor-pointer"
                >
                  <EditorialImage
                    src={leadArticle.imageUrl}
                    alt={leadArticle.title}
                    aspectClass="aspect-[16/9] lg:h-full"
                    title={leadArticle.title}
                  />
                </button>
                {leadArticle.imageCaption && (
                  <p className="mt-2 text-xs font-[family-name:var(--font-serif)] italic text-stone-500">
                    {leadArticle.imageCaption}
                  </p>
                )}
              </div>
            </div>
          </section>
        )}

        {/* Tier 2: Secondary Features */}
        {secondaryArticles.length > 0 && (
          <section className="py-10 border-b border-stone-300">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {secondaryArticles.map((article) => (
                <article
                  key={article.id}
                  className="flex flex-col justify-between group"
                >
                  <div>
                    <button
                      type="button"
                      onClick={() => setActiveArticleId(article.id)}
                      className="block w-full text-left cursor-pointer mb-4"
                    >
                      <EditorialImage
                        src={article.imageUrl}
                        alt={article.title}
                        aspectClass="aspect-[4/3]"
                        title={article.title}
                      />
                    </button>

                    <div className="flex items-center gap-2 text-xs text-stone-500">
                      <span className="font-semibold text-red-800">{article.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{article.readTime}</span>
                    </div>

                    <h2 className="mt-2 font-[family-name:var(--font-display)] text-xl sm:text-2xl font-bold leading-snug text-stone-900 headline-balance">
                      <button
                        type="button"
                        onClick={() => setActiveArticleId(article.id)}
                        className="text-left group-hover:text-red-800 transition-colors cursor-pointer"
                      >
                        {article.title}
                      </button>
                    </h2>

                    <p className="mt-2.5 font-[family-name:var(--font-serif)] text-sm leading-relaxed text-stone-600 line-clamp-3">
                      {article.deck}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-stone-200 flex items-center justify-between text-xs text-stone-500">
                    <span>By {article.author}</span>
                    <span className="font-mono tabular-nums">{article.plausibilityCount} recommendations</span>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* Tier 3: Dispatches & Corrections Asymmetric Split */}
        <section className="pt-10 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-8">
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-stone-900 pb-3 border-b border-stone-300">
              {selectedCategory === 'All' ? 'More From the Wire' : `${selectedCategory} Dispatches`}
            </h2>

            {dispatchArticles.length === 0 ? (
              <p className="py-8 text-sm text-stone-500 font-[family-name:var(--font-serif)] italic">
                No additional dispatches in this section today. Submit a fabricated headline above to fill the column.
              </p>
            ) : (
              <div className="divide-y divide-stone-200">
                {dispatchArticles.map((article) => (
                  <article
                    key={article.id}
                    className="py-6 grid grid-cols-1 sm:grid-cols-12 gap-5 items-start"
                  >
                    <div className={article.imageUrl ? 'sm:col-span-8' : 'sm:col-span-12'}>
                      <div className="flex items-center gap-2 text-xs text-stone-500">
                        <span className="font-semibold text-red-800">{article.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{article.publishedAt}</span>
                        <span aria-hidden="true">·</span>
                        <span>{article.readTime}</span>
                      </div>

                      <h3 className="mt-1.5 font-[family-name:var(--font-display)] text-xl font-bold text-stone-900 leading-snug headline-balance">
                        <button
                          type="button"
                          onClick={() => setActiveArticleId(article.id)}
                          className="text-left hover:text-red-800 transition-colors cursor-pointer"
                        >
                          {article.title}
                        </button>
                      </h3>

                      <p className="mt-2 font-[family-name:var(--font-serif)] text-sm text-stone-600 leading-relaxed">
                        {article.deck}
                      </p>

                      <p className="mt-2.5 text-xs text-stone-500">
                        By {article.author} · {article.verdict}
                      </p>
                    </div>

                    {article.imageUrl && (
                      <div className="sm:col-span-4">
                        <button
                          type="button"
                          onClick={() => setActiveArticleId(article.id)}
                          className="block w-full cursor-pointer"
                        >
                          <EditorialImage
                            src={article.imageUrl}
                            alt={article.title}
                            aspectClass="aspect-[4/3]"
                            title={article.title}
                          />
                        </button>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )}
          </div>

          <aside className="lg:col-span-4 space-y-8">
            <div className="bg-stone-100/80 border border-stone-200 p-6">
              <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-stone-900 pb-3 border-b border-stone-300">
                Corrections &amp; Retractions
              </h2>
              <div className="divide-y divide-stone-200 mt-1">
                {CORRECTIONS.map((item) => (
                  <div key={item.id} className="py-3.5 text-sm">
                    <span className="text-xs font-semibold text-red-800">{item.date}</span>
                    <p className="mt-1 font-[family-name:var(--font-serif)] text-stone-700 leading-relaxed">
                      {item.text}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="border border-stone-200 p-6">
              <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-stone-900 pb-3 border-b border-stone-200">
                Most Read Today
              </h2>
              <ol className="mt-3 space-y-3.5">
                {[...articles]
                  .sort((a, b) => b.plausibilityCount - a.plausibilityCount)
                  .slice(0, 4)
                  .map((item, idx) => (
                    <li key={item.id} className="flex items-start gap-3">
                      <span className="font-mono tabular-nums text-xs font-semibold text-stone-400 pt-0.5">
                        0{idx + 1}
                      </span>
                      <div>
                        <button
                          type="button"
                          onClick={() => setActiveArticleId(item.id)}
                          className="text-left text-sm font-medium text-stone-800 hover:text-red-800 transition-colors leading-snug cursor-pointer"
                        >
                          {item.title}
                        </button>
                        <p className="text-xs text-stone-500 mt-0.5 font-mono tabular-nums">
                          {item.plausibilityCount} readers recommended
                        </p>
                      </div>
                    </li>
                  ))}
              </ol>
            </div>
          </aside>
        </section>
      </main>

      <footer className="border-t border-stone-300 bg-[#F4F0E8]">
        <div className="max-w-6xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-600">
          <span>© 2026 The Metro Chronicle · Independent Metropolitan Journalism</span>
          <span>Newsroom &amp; Reader Services · Corrections · Masthead</span>
        </div>
      </footer>

      <ArticleModal
        article={activeArticle}
        hasFlagged={activeArticle ? flaggedIds.includes(activeArticle.id) : false}
        onClose={() => setActiveArticleId(null)}
        onFlagPlausible={handleFlagPlausible}
      />

      <SubmitStoryModal
        isOpen={submitModalOpen}
        onClose={() => setSubmitModalOpen(false)}
        onPublish={handlePublishStory}
      />
    </div>
  );
}
