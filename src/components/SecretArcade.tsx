import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bomb,
  Car,
  Flame,
  Gamepad2,
  Ghost,
  Grid2X2,
  Joystick,
  Loader2,
  Maximize2,
  Minimize2,
  RotateCcw,
  Trophy,
  Utensils,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ArcadeScores, GameId } from '../types/news';
import { soundEngine } from '../utils/sound';
import { Editorial2048 } from './games/Editorial2048';
import { LeakSweeper } from './games/LeakSweeper';
import { PressroomSnake } from './games/PressroomSnake';

interface SecretArcadeProps {
  scores: ArcadeScores;
  onUpdateScores: (updater: (prev: ArcadeScores) => ArcadeScores) => void;
  onExit: () => void;
}

type ExtendedGameId =
  | GameId
  | 'basket-random'
  | 'demolition-derby'
  | 'drive-mad'
  | 'fnaf'
  | 'football-bros'
  | 'getaway-shootout'
  | 'papas-pizzeria'
  | 'polytrack'
  | 'retro-bowl-college'
  | 'retro-bowl'
  | 'super-liquid-soccer'
  | 'tag';

type ArcadeCategory = 'All' | 'Sports' | 'Racing' | 'Action' | 'Arcade';

interface GameItem {
  id: ExtendedGameId;
  title: string;
  subtitle: string;
  icon: typeof Joystick;
  iframeSrc?: string;
  category: Exclude<ArcadeCategory, 'All'>;
}

const GAMES: GameItem[] = [
  {
    id: 'retro-bowl',
    title: 'Retro Bowl',
    subtitle: 'Manage your franchise and call plays on the 8-bit gridiron.',
    icon: Trophy,
    iframeSrc: '/games/retro-bowl.html',
    category: 'Sports',
  },
  {
    id: 'retro-bowl-college',
    title: 'Retro Bowl College',
    subtitle: 'Build a campus dynasty and chase the national championship.',
    icon: Flame,
    iframeSrc: '/games/retro-bowl-college.html',
    category: 'Sports',
  },
  {
    id: 'football-bros',
    title: 'Football Bros',
    subtitle: 'Fast-paced arcade football with quick passes and big hits.',
    icon: Trophy,
    iframeSrc: '/games/football-bros.html',
    category: 'Sports',
  },
  {
    id: 'basket-random',
    title: 'Basket Random',
    subtitle: 'Ragdoll physics basketball with wild courts and unpredictable shots.',
    icon: Gamepad2,
    iframeSrc: '/games/basket-random.html',
    category: 'Sports',
  },
  {
    id: 'super-liquid-soccer',
    title: 'Super Liquid Soccer',
    subtitle: 'Fluid arcade soccer matches with slick passes and curved strikes.',
    icon: Trophy,
    iframeSrc: '/games/super-liquid-soccer.html',
    category: 'Sports',
  },
  {
    id: 'polytrack',
    title: 'Polytrack',
    subtitle: 'High-speed low-poly time trials, loops, and custom stunt tracks.',
    icon: Car,
    iframeSrc: '/games/polytrack.html',
    category: 'Racing',
  },
  {
    id: 'drive-mad',
    title: 'Drive Mad',
    subtitle: 'Balance monster trucks across collapsing bridges and wild obstacles.',
    icon: Car,
    iframeSrc: '/games/drive-mad.html',
    category: 'Racing',
  },
  {
    id: 'demolition-derby',
    title: 'Demolition Derby',
    subtitle: 'Smash rivals in the arena and survive the crash racing chaos.',
    icon: Car,
    iframeSrc: '/games/demolition-derby-crash-racing.html',
    category: 'Racing',
  },
  {
    id: 'getaway-shootout',
    title: 'Getaway Shootout',
    subtitle: 'Race to the extraction chopper in frantic two-button physics.',
    icon: Gamepad2,
    iframeSrc: '/games/getaway-shootout.html',
    category: 'Action',
  },
  {
    id: 'tag',
    title: 'Tag',
    subtitle: 'Dash, jump, and teleport across arenas in local multiplayer tag.',
    icon: Gamepad2,
    iframeSrc: '/games/tag.html',
    category: 'Action',
  },
  {
    id: 'fnaf',
    title: "Five Nights at Freddy's",
    subtitle: 'Watch the security cameras and conserve power until 6:00 a.m.',
    icon: Ghost,
    iframeSrc: '/games/fnaf.html',
    category: 'Action',
  },
  {
    id: 'papas-pizzeria',
    title: "Papa's Pizzeria",
    subtitle: 'Take orders, top pies, bake to perfection, and slice for tips.',
    icon: Utensils,
    iframeSrc: '/games/papas-pizzeria.html',
    category: 'Arcade',
  },
  {
    id: 'snake',
    title: 'Scoop Hunter',
    subtitle: 'Steer the pressroom snake and collect hot leads.',
    icon: Joystick,
    category: 'Arcade',
  },
  {
    id: 'sweeper',
    title: 'Leak Sweeper',
    subtitle: 'Flag classified leaks across a 9×9 newsroom grid.',
    icon: Bomb,
    category: 'Arcade',
  },
  {
    id: '2048',
    title: 'Edition 2048',
    subtitle: 'Merge print-run tiles to reach the 2048 circulation.',
    icon: Grid2X2,
    category: 'Arcade',
  },
];

const CATEGORIES: ArcadeCategory[] = ['All', 'Sports', 'Racing', 'Action', 'Arcade'];

export function SecretArcade({ scores, onUpdateScores, onExit }: SecretArcadeProps) {
  const [activeGame, setActiveGame] = useState<ExtendedGameId | null>(null);
  const [muted, setMuted] = useState(() => soundEngine.isMuted());
  const [filterCategory, setFilterCategory] = useState<ArcadeCategory>('All');
  const [reloadNonce, setReloadNonce] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [iframeLoading, setIframeLoading] = useState(false);

  const playerFrameRef = useRef<HTMLDivElement | null>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [activeGame]);

  useEffect(() => {
    const game = GAMES.find((g) => g.id === activeGame);
    setIframeLoading(Boolean(game?.iframeSrc));
  }, [activeGame, reloadNonce]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  useEffect(() => {
    const handleGlobalKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && e.shiftKey) {
        e.preventDefault();
        if (document.fullscreenElement) {
          document.exitFullscreen().catch(() => {});
        }
        onExit();
      }
    };
    window.addEventListener('keydown', handleGlobalKey, true);
    return () => window.removeEventListener('keydown', handleGlobalKey, true);
  }, [onExit]);

  const attachIframeReturnShortcut = () => {
    setIframeLoading(false);
    iframeRef.current?.focus();
    try {
      const win = iframeRef.current?.contentWindow;
      if (!win) return;
      win.addEventListener(
        'keydown',
        (e: KeyboardEvent) => {
          if (e.key === 'Escape' && e.shiftKey) {
            e.preventDefault();
            if (document.fullscreenElement) {
              document.exitFullscreen().catch(() => {});
            }
            onExit();
          }
        },
        true
      );
    } catch {
      // Ignore cross-origin restrictions if any
    }
  };

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    soundEngine.setMuted(next);
  };

  const toggleFullscreen = async () => {
    const el = playerFrameRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
      iframeRef.current?.focus();
    } catch {
      // Ignore if fullscreen is blocked
    }
  };

  const currentGame = GAMES.find((g) => g.id === activeGame) ?? null;

  const filteredGames =
    filterCategory === 'All'
      ? GAMES
      : GAMES.filter((g) => g.category === filterCategory);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Strict 3-zone Top Bar */}
      <header className="sticky top-0 z-30 bg-slate-950/95 backdrop-blur border-b border-slate-800">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setActiveGame(null)}
            className="text-lg font-[family-name:var(--font-display)] font-bold tracking-tight text-white whitespace-nowrap shrink-0 hover:text-emerald-400 transition-colors cursor-pointer"
          >
            Press Room Arcade
          </button>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setActiveGame(null);
                  setFilterCategory(cat);
                }}
                className={`whitespace-nowrap shrink-0 transition-colors pb-0.5 cursor-pointer ${
                  activeGame === null && filterCategory === cat
                    ? 'text-emerald-400 border-b border-emerald-400'
                    : 'hover:text-white'
                }`}
              >
                {cat === 'All' ? `All Games (${GAMES.length})` : cat}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to Paper</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-8 sm:py-10">
        {/* Workspace Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 border-b border-slate-800">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span>Secret After-Hours Lounge</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{GAMES.length} Playable Games</span>
            <span aria-hidden="true">·</span>
            <span>Press Shift + Esc to return to paper</span>
          </div>

          <div className="flex items-center gap-3">
            {activeGame !== null && (
              <button
                type="button"
                onClick={() => setActiveGame(null)}
                className="px-3.5 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                Back to Games
              </button>
            )}
            <button
              type="button"
              onClick={toggleMute}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              {muted ? (
                <VolumeX className="w-3.5 h-3.5 text-slate-400" />
              ) : (
                <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
              )}
              <span>{muted ? 'Sound Off' : 'Sound On'}</span>
            </button>
          </div>
        </div>

        {activeGame === null ? (
          <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="max-w-2xl">
                <h1 className="font-[family-name:var(--font-display)] text-3xl sm:text-5xl font-bold text-white tracking-tight headline-balance">
                  The After-Hours Press Room
                </h1>
                <p className="mt-3 text-base text-slate-300 leading-relaxed">
                  Pick any game below to play right inside the secret arcade while tomorrow’s front-page edition goes to print.
                </p>
              </div>

              <div className="flex md:hidden items-center gap-1 bg-slate-900 p-1 rounded-lg border border-slate-800 overflow-x-auto">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setFilterCategory(cat)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      filterCategory === cat
                        ? 'bg-emerald-500 text-slate-950 font-semibold'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredGames.map((game) => {
                const Icon = game.icon;
                const statLabel =
                  game.id === 'snake'
                    ? `Best Score: ${scores.snake}`
                    : game.id === 'sweeper'
                      ? `Cleared: ${scores.sweeperWins}`
                      : game.id === '2048'
                        ? `Best Score: ${scores.game2048}`
                        : game.category;

                return (
                  <div
                    key={game.id}
                    className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col justify-between hover:border-emerald-500/60 transition-colors"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3 mb-4">
                        <div className="w-10 h-10 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-emerald-400">
                          <Icon className="w-5 h-5" />
                        </div>
                        <span className="text-xs font-medium text-slate-400">
                          {game.category}
                        </span>
                      </div>

                      <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-white">
                        {game.title}
                      </h2>
                      <p className="mt-2 text-sm text-slate-400 leading-relaxed">
                        {game.subtitle}
                      </p>
                    </div>

                    <div className="mt-7 pt-4 border-t border-slate-800 flex items-center justify-between gap-4">
                      <span className="text-xs font-mono tabular-nums text-slate-400">
                        {statLabel}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playStep();
                          setActiveGame(game.id);
                        }}
                        className="px-4 py-2 text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Play Now
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-white">
                  {currentGame?.title}
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">{currentGame?.subtitle}</p>
              </div>

              {currentGame?.iframeSrc && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setReloadNonce((n) => n + 1)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Restart</span>
                  </button>
                  <button
                    type="button"
                    onClick={toggleFullscreen}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {isFullscreen ? (
                      <Minimize2 className="w-3.5 h-3.5" />
                    ) : (
                      <Maximize2 className="w-3.5 h-3.5" />
                    )}
                    <span>{isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}</span>
                  </button>
                </div>
              )}
            </div>

            {currentGame?.iframeSrc ? (
              <div
                ref={playerFrameRef}
                className="relative w-full bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-2xl"
              >
                {iframeLoading && (
                  <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-slate-950/95 text-slate-200 pointer-events-none">
                    <Loader2 className="w-7 h-7 animate-spin text-emerald-400" />
                    <div className="text-center">
                      <p className="text-sm font-semibold text-white">
                        Loading {currentGame.title}…
                      </p>
                      <p className="text-xs text-slate-400 mt-1">
                        Unpacking game assets in your browser
                      </p>
                    </div>
                  </div>
                )}
                <iframe
                  ref={iframeRef}
                  key={`${currentGame.id}-${reloadNonce}`}
                  src={currentGame.iframeSrc}
                  title={currentGame.title}
                  onLoad={attachIframeReturnShortcut}
                  className={`w-full border-0 bg-black ${
                    isFullscreen ? 'h-screen' : 'h-[75vh] min-h-[560px]'
                  }`}
                  allow="autoplay; fullscreen; gamepad; accelerometer; gyroscope; clipboard-write"
                  allowFullScreen
                />
              </div>
            ) : (
              <div>
                {activeGame === 'snake' && (
                  <PressroomSnake
                    bestScore={scores.snake}
                    onNewBest={(score) =>
                      onUpdateScores((prev) => ({
                        ...prev,
                        snake: Math.max(prev.snake, score),
                      }))
                    }
                  />
                )}

                {activeGame === 'sweeper' && (
                  <LeakSweeper
                    bestSeconds={scores.sweeperBestSeconds}
                    wins={scores.sweeperWins}
                    onWin={(seconds) =>
                      onUpdateScores((prev) => ({
                        ...prev,
                        sweeperWins: prev.sweeperWins + 1,
                        sweeperBestSeconds:
                          prev.sweeperBestSeconds === null
                            ? seconds
                            : Math.min(prev.sweeperBestSeconds, seconds),
                      }))
                    }
                  />
                )}

                {activeGame === '2048' && (
                  <Editorial2048
                    bestScore={scores.game2048}
                    onNewBest={(score) =>
                      onUpdateScores((prev) => ({
                        ...prev,
                        game2048: Math.max(prev.game2048, score),
                      }))
                    }
                  />
                )}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
