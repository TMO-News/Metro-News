import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Pause, Play, RotateCcw } from 'lucide-react';
import { soundEngine } from '../../utils/sound';

type Point = { x: number; y: number };
type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';
type GameStatus = 'IDLE' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';
type SpeedTier = 'Normal' | 'Fast' | 'Deadline';

const GRID_SIZE = 18;
const SPEED_MS: Record<SpeedTier, number> = {
  Normal: 135,
  Fast: 95,
  Deadline: 68,
};

interface PressroomSnakeProps {
  bestScore: number;
  onNewBest: (score: number) => void;
}

const OPPOSITE: Record<Direction, Direction> = {
  UP: 'DOWN',
  DOWN: 'UP',
  LEFT: 'RIGHT',
  RIGHT: 'LEFT',
};

function randomFood(occupied: Point[]): Point {
  const free: Point[] = [];
  for (let y = 0; y < GRID_SIZE; y++) {
    for (let x = 0; x < GRID_SIZE; x++) {
      if (!occupied.some((p) => p.x === x && p.y === y)) {
        free.push({ x, y });
      }
    }
  }
  if (free.length === 0) return { x: 0, y: 0 };
  return free[Math.floor(Math.random() * free.length)];
}

export function PressroomSnake({ bestScore, onNewBest }: PressroomSnakeProps) {
  const [status, setStatus] = useState<GameStatus>('IDLE');
  const [speedTier, setSpeedTier] = useState<SpeedTier>('Normal');
  const [score, setScore] = useState(0);

  const initialSnake: Point[] = [
    { x: 9, y: 9 },
    { x: 8, y: 9 },
    { x: 7, y: 9 },
  ];

  const [snake, setSnake] = useState<Point[]>(initialSnake);
  const [food, setFood] = useState<Point>({ x: 13, y: 9 });

  const dirRef = useRef<Direction>('RIGHT');
  const nextDirRef = useRef<Direction>('RIGHT');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const resetGame = useCallback((startImmediately = true) => {
    const startSnake: Point[] = [
      { x: 9, y: 9 },
      { x: 8, y: 9 },
      { x: 7, y: 9 },
    ];
    dirRef.current = 'RIGHT';
    nextDirRef.current = 'RIGHT';
    setSnake(startSnake);
    setFood(randomFood(startSnake));
    setScore(0);
    setStatus(startImmediately ? 'PLAYING' : 'IDLE');
  }, []);

  const changeDirection = useCallback((dir: Direction) => {
    if (OPPOSITE[dirRef.current] !== dir) {
      nextDirRef.current = dir;
    }
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        if (status === 'PLAYING') {
          e.preventDefault();
        }
      }
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') changeDirection('UP');
      else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') changeDirection('DOWN');
      else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') changeDirection('LEFT');
      else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') changeDirection('RIGHT');
      else if (e.key === ' ') {
        if (status === 'PLAYING') setStatus('PAUSED');
        else if (status === 'PAUSED') setStatus('PLAYING');
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [changeDirection, status]);

  useEffect(() => {
    if (status !== 'PLAYING') return;

    const timer = window.setInterval(() => {
      setSnake((prev) => {
        const dir = nextDirRef.current;
        dirRef.current = dir;
        const head = prev[0];
        const nextHead: Point = {
          x: head.x + (dir === 'RIGHT' ? 1 : dir === 'LEFT' ? -1 : 0),
          y: head.y + (dir === 'DOWN' ? 1 : dir === 'UP' ? -1 : 0),
        };

        const hitWall =
          nextHead.x < 0 || nextHead.x >= GRID_SIZE || nextHead.y < 0 || nextHead.y >= GRID_SIZE;
        const willEat = nextHead.x === food.x && nextHead.y === food.y;
        const bodyToCheck = willEat ? prev : prev.slice(0, -1);
        const hitSelf = bodyToCheck.some((p) => p.x === nextHead.x && p.y === nextHead.y);

        if (hitWall || hitSelf) {
          soundEngine.playCrash();
          setStatus('GAME_OVER');
          return prev;
        }

        const updated = [nextHead, ...prev];
        if (!willEat) {
          updated.pop();
        } else {
          soundEngine.playEat();
          setScore((s) => {
            const nextScore = s + 10;
            if (nextScore > bestScore) onNewBest(nextScore);
            return nextScore;
          });
          setFood(randomFood(updated));
        }

        return updated;
      });
    }, SPEED_MS[speedTier]);

    return () => window.clearInterval(timer);
  }, [status, food, speedTier, bestScore, onNewBest]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = canvas.width;
    const cell = size / GRID_SIZE;

    // Classic card-table felt surface
    ctx.fillStyle = '#0D281D';
    ctx.fillRect(0, 0, size, size);

    // Subtle grid lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    for (let i = 1; i < GRID_SIZE; i++) {
      const pos = i * cell;
      ctx.beginPath();
      ctx.moveTo(pos, 0);
      ctx.lineTo(pos, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, pos);
      ctx.lineTo(size, pos);
      ctx.stroke();
    }

    // Hot lead (food)
    const fx = food.x * cell + cell / 2;
    const fy = food.y * cell + cell / 2;
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.arc(fx, fy, cell * 0.34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FEF3C7';
    ctx.beginPath();
    ctx.arc(fx - cell * 0.08, fy - cell * 0.08, cell * 0.1, 0, Math.PI * 2);
    ctx.fill();

    // Snake body
    snake.forEach((segment, idx) => {
      const pad = idx === 0 ? 1.5 : 2.5;
      const x = segment.x * cell + pad;
      const y = segment.y * cell + pad;
      const w = cell - pad * 2;

      ctx.fillStyle = idx === 0 ? '#34D399' : idx % 2 === 0 ? '#10B981' : '#059669';
      ctx.beginPath();
      ctx.roundRect(x, y, w, w, idx === 0 ? 6 : 4);
      ctx.fill();
    });
  }, [snake, food]);

  return (
    <div className="flex flex-col lg:flex-row items-center lg:items-start gap-8 justify-center">
      <div className="relative bg-slate-900 border border-slate-700 p-3 rounded-xl shadow-xl">
        <canvas
          ref={canvasRef}
          width={396}
          height={396}
          className="block rounded-lg w-[306px] h-[306px] sm:w-[396px] sm:h-[396px]"
        />

        {status === 'IDLE' && (
          <div className="absolute inset-3 bg-slate-950/85 rounded-lg flex flex-col items-center justify-center p-6 text-center">
            <h3 className="font-[family-name:var(--font-display)] text-2xl font-bold text-white">
              Scoop Hunter
            </h3>
            <p className="text-sm text-slate-300 mt-2 max-w-xs">
              Collect amber leads across the pressroom floor without hitting the walls or your own rumor trail.
            </p>
            <button
              type="button"
              onClick={() => resetGame(true)}
              className="mt-6 px-6 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm rounded-lg transition-colors whitespace-nowrap"
            >
              Start Game
            </button>
          </div>
        )}

        {status === 'PAUSED' && (
          <div className="absolute inset-3 bg-slate-950/80 rounded-lg flex flex-col items-center justify-center p-6 text-center">
            <h3 className="font-[family-name:var(--font-display)] text-2xl font-bold text-white">
              Paused
            </h3>
            <button
              type="button"
              onClick={() => setStatus('PLAYING')}
              className="mt-5 px-6 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm rounded-lg transition-colors"
            >
              Resume
            </button>
          </div>
        )}

        {status === 'GAME_OVER' && (
          <div className="absolute inset-3 bg-slate-950/88 rounded-lg flex flex-col items-center justify-center p-6 text-center">
            <p className="text-xs font-medium text-amber-400">Edition Closed</p>
            <h3 className="font-[family-name:var(--font-display)] text-2xl font-bold text-white mt-1">
              Final Score: <span className="tabular-nums font-mono">{score}</span>
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Personal Best: <span className="tabular-nums font-mono text-slate-200">{bestScore}</span>
            </p>
            <button
              type="button"
              onClick={() => resetGame(true)}
              className="mt-6 inline-flex items-center gap-2 px-6 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm rounded-lg transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Play Again</span>
            </button>
          </div>
        )}
      </div>

      <div className="w-full max-w-xs space-y-6">
        <div className="bg-slate-800/70 border border-slate-700 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400">Current Score</span>
            <span className="font-mono tabular-nums text-2xl font-bold text-emerald-400">
              {score}
            </span>
          </div>
          <div className="flex items-center justify-between pt-3 border-t border-slate-700">
            <span className="text-xs text-slate-400">Best Score</span>
            <span className="font-mono tabular-nums text-lg font-semibold text-white">
              {bestScore}
            </span>
          </div>
          <div className="flex items-center justify-between pt-3 border-t border-slate-700">
            <span className="text-xs text-slate-400">Status</span>
            <span className="text-xs font-medium text-slate-200">
              {status === 'PLAYING'
                ? 'Active'
                : status === 'PAUSED'
                  ? 'Paused'
                  : status === 'GAME_OVER'
                    ? 'Game Over'
                    : 'Ready'}
            </span>
          </div>
        </div>

        <div className="bg-slate-800/70 border border-slate-700 rounded-xl p-5 space-y-4">
          <div>
            <p className="text-xs text-slate-400 mb-2">Press Speed</p>
            <div className="grid grid-cols-3 gap-1.5 bg-slate-900 p-1 rounded-lg">
              {(['Normal', 'Fast', 'Deadline'] as SpeedTier[]).map((tier) => (
                <button
                  key={tier}
                  type="button"
                  onClick={() => setSpeedTier(tier)}
                  className={`px-2 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    speedTier === tier
                      ? 'bg-emerald-500 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {tier}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-2">
            {status === 'PLAYING' || status === 'PAUSED' ? (
              <button
                type="button"
                onClick={() => setStatus(status === 'PLAYING' ? 'PAUSED' : 'PLAYING')}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
              >
                {status === 'PLAYING' ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{status === 'PLAYING' ? 'Pause' : 'Resume'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => resetGame(true)}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-lg transition-colors"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Start</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => resetGame(true)}
              className="px-3.5 py-2 text-xs font-semibold bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
              aria-label="Restart game"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Touch & Mouse D-Pad */}
        <div className="bg-slate-800/70 border border-slate-700 rounded-xl p-4">
          <p className="text-xs text-slate-400 text-center mb-3">
            Use Arrow Keys, WASD, or D-Pad
          </p>
          <div className="grid grid-cols-3 gap-2 max-w-[168px] mx-auto">
            <div />
            <button
              type="button"
              onClick={() => changeDirection('UP')}
              aria-label="Move Up"
              className="h-11 bg-slate-700 hover:bg-slate-600 active:bg-emerald-500 active:text-slate-950 text-white rounded-lg flex items-center justify-center transition-colors"
            >
              <ArrowUp className="w-5 h-5" />
            </button>
            <div />
            <button
              type="button"
              onClick={() => changeDirection('LEFT')}
              aria-label="Move Left"
              className="h-11 bg-slate-700 hover:bg-slate-600 active:bg-emerald-500 active:text-slate-950 text-white rounded-lg flex items-center justify-center transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => changeDirection('DOWN')}
              aria-label="Move Down"
              className="h-11 bg-slate-700 hover:bg-slate-600 active:bg-emerald-500 active:text-slate-950 text-white rounded-lg flex items-center justify-center transition-colors"
            >
              <ArrowDown className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => changeDirection('RIGHT')}
              aria-label="Move Right"
              className="h-11 bg-slate-700 hover:bg-slate-600 active:bg-emerald-500 active:text-slate-950 text-white rounded-lg flex items-center justify-center transition-colors"
            >
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
