import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, RotateCcw } from 'lucide-react';
import { soundEngine } from '../../utils/sound';

type Board = number[][];
type MoveDir = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

interface Editorial2048Props {
  bestScore: number;
  onNewBest: (score: number) => void;
}

function emptyBoard(): Board {
  return Array.from({ length: 4 }, () => [0, 0, 0, 0]);
}

function addRandomTile(board: Board): Board {
  const empty: [number, number][] = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (board[r][c] === 0) empty.push([r, c]);
    }
  }
  if (empty.length === 0) return board;
  const [r, c] = empty[Math.floor(Math.random() * empty.length)];
  const next = board.map((row) => [...row]);
  next[r][c] = Math.random() < 0.9 ? 2 : 4;
  return next;
}

function initBoard(): Board {
  return addRandomTile(addRandomTile(emptyBoard()));
}

function slideRowLeft(row: number[]): { row: number[]; gained: number; merged: boolean } {
  const nonZero = row.filter((v) => v !== 0);
  const result: number[] = [];
  let gained = 0;
  let merged = false;

  for (let i = 0; i < nonZero.length; i++) {
    if (i + 1 < nonZero.length && nonZero[i] === nonZero[i + 1]) {
      const val = nonZero[i] * 2;
      result.push(val);
      gained += val;
      merged = true;
      i++;
    } else {
      result.push(nonZero[i]);
    }
  }

  while (result.length < 4) result.push(0);
  return { row: result, gained, merged };
}

function rotateClockwise(board: Board): Board {
  const next = emptyBoard();
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      next[c][3 - r] = board[r][c];
    }
  }
  return next;
}

function canMove(board: Board): boolean {
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (board[r][c] === 0) return true;
      if (c < 3 && board[r][c] === board[r][c + 1]) return true;
      if (r < 3 && board[r][c] === board[r + 1][c]) return true;
    }
  }
  return false;
}

function tileStyle(val: number): string {
  switch (val) {
    case 0:
      return 'bg-slate-800/70 text-transparent';
    case 2:
      return 'bg-stone-100 text-stone-900';
    case 4:
      return 'bg-stone-200 text-stone-900';
    case 8:
      return 'bg-amber-200 text-amber-950';
    case 16:
      return 'bg-amber-400 text-slate-950';
    case 32:
      return 'bg-orange-400 text-slate-950';
    case 64:
      return 'bg-rose-500 text-white';
    case 128:
      return 'bg-emerald-400 text-slate-950';
    case 256:
      return 'bg-emerald-500 text-slate-950';
    case 512:
      return 'bg-sky-400 text-slate-950';
    case 1024:
      return 'bg-indigo-400 text-white';
    default:
      return 'bg-yellow-300 text-slate-950';
  }
}

export function Editorial2048({ bestScore, onNewBest }: Editorial2048Props) {
  const [board, setBoard] = useState<Board>(() => initBoard());
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [won2048, setWon2048] = useState(false);

  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const resetGame = useCallback(() => {
    setBoard(initBoard());
    setScore(0);
    setGameOver(false);
    setWon2048(false);
  }, []);

  const move = useCallback(
    (dir: MoveDir) => {
      if (gameOver) return;

      const rotations: Record<MoveDir, number> = {
        LEFT: 0,
        DOWN: 1,
        RIGHT: 2,
        UP: 3,
      };

      let working = board.map((r) => [...r]);
      for (let i = 0; i < rotations[dir]; i++) {
        working = rotateClockwise(working);
      }

      let totalGained = 0;
      let anyMerged = false;
      let changed = false;

      const slid = working.map((row) => {
        const res = slideRowLeft(row);
        if (res.row.some((v, idx) => v !== row[idx])) changed = true;
        totalGained += res.gained;
        if (res.merged) anyMerged = true;
        return res.row;
      });

      if (!changed) return;

      let restored = slid;
      const undoRotations = (4 - rotations[dir]) % 4;
      for (let i = 0; i < undoRotations; i++) {
        restored = rotateClockwise(restored);
      }

      const withTile = addRandomTile(restored);
      setBoard(withTile);

      if (anyMerged) soundEngine.playMerge();
      else soundEngine.playStep();

      setScore((prev) => {
        const nextScore = prev + totalGained;
        if (nextScore > bestScore) onNewBest(nextScore);
        return nextScore;
      });

      if (!won2048 && withTile.some((r) => r.some((v) => v >= 2048))) {
        setWon2048(true);
        soundEngine.playWin();
      }

      if (!canMove(withTile)) {
        setGameOver(true);
        soundEngine.playCrash();
      }
    },
    [board, gameOver, bestScore, onNewBest, won2048]
  );

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
      }
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') move('LEFT');
      else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') move('RIGHT');
      else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') move('UP');
      else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') move('DOWN');
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [move]);

  return (
    <div className="flex flex-col lg:flex-row items-center lg:items-start gap-8 justify-center">
      <div
        className="relative bg-slate-900 border border-slate-700 p-4 rounded-xl shadow-xl select-none touch-none"
        onTouchStart={(e) => {
          const t = e.touches[0];
          touchStartRef.current = { x: t.clientX, y: t.clientY };
        }}
        onTouchEnd={(e) => {
          if (!touchStartRef.current) return;
          const t = e.changedTouches[0];
          const dx = t.clientX - touchStartRef.current.x;
          const dy = t.clientY - touchStartRef.current.y;
          touchStartRef.current = null;
          if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
          if (Math.abs(dx) > Math.abs(dy)) {
            move(dx > 0 ? 'RIGHT' : 'LEFT');
          } else {
            move(dy > 0 ? 'DOWN' : 'UP');
          }
        }}
      >
        <div className="grid grid-cols-4 gap-2.5 w-[290px] h-[290px] sm:w-[360px] sm:h-[360px]">
          {board.flat().map((val, idx) => (
            <div
              key={idx}
              className={`rounded-lg flex items-center justify-center font-mono tabular-nums font-bold transition-transform duration-150 ${
                val >= 1024 ? 'text-xl sm:text-2xl' : val >= 128 ? 'text-2xl sm:text-3xl' : 'text-2xl sm:text-3xl'
              } ${tileStyle(val)}`}
            >
              {val > 0 ? val : ''}
            </div>
          ))}
        </div>

        {gameOver && (
          <div className="absolute inset-4 bg-slate-950/88 rounded-lg flex flex-col items-center justify-center p-6 text-center">
            <p className="text-xs font-medium text-amber-400">No Moves Remaining</p>
            <h3 className="font-[family-name:var(--font-display)] text-2xl font-bold text-white mt-1">
              Score: <span className="tabular-nums font-mono">{score}</span>
            </h3>
            <button
              type="button"
              onClick={resetGame}
              className="mt-5 inline-flex items-center gap-2 px-6 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm rounded-lg transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Play Again</span>
            </button>
          </div>
        )}
      </div>

      <div className="w-full max-w-xs space-y-5">
        <div className="bg-slate-800/70 border border-slate-700 rounded-xl p-5 space-y-4">
          <div>
            <h3 className="font-[family-name:var(--font-display)] text-xl font-bold text-white">
              Edition 2048
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Merge matching circulation numbers to reach the legendary 2048 print run.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-700">
            <div>
              <p className="text-xs text-slate-400">Score</p>
              <p className="font-mono tabular-nums text-2xl font-bold text-emerald-400 mt-0.5">
                {score}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Best</p>
              <p className="font-mono tabular-nums text-2xl font-bold text-white mt-0.5">
                {bestScore}
              </p>
            </div>
          </div>

          {won2048 && (
            <p className="text-xs font-semibold text-amber-400 pt-2 border-t border-slate-700">
              2048 reached — keep merging for a record run.
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={resetGame}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-lg transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>New Board</span>
        </button>

        <div className="bg-slate-800/70 border border-slate-700 rounded-xl p-4">
          <p className="text-xs text-slate-400 text-center mb-3">
            Arrow Keys, WASD, Swipe, or Tap
          </p>
          <div className="grid grid-cols-3 gap-2 max-w-[168px] mx-auto">
            <div />
            <button
              type="button"
              onClick={() => move('UP')}
              aria-label="Slide Up"
              className="h-11 bg-slate-700 hover:bg-slate-600 text-white rounded-lg flex items-center justify-center transition-colors"
            >
              <ArrowUp className="w-5 h-5" />
            </button>
            <div />
            <button
              type="button"
              onClick={() => move('LEFT')}
              aria-label="Slide Left"
              className="h-11 bg-slate-700 hover:bg-slate-600 text-white rounded-lg flex items-center justify-center transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => move('DOWN')}
              aria-label="Slide Down"
              className="h-11 bg-slate-700 hover:bg-slate-600 text-white rounded-lg flex items-center justify-center transition-colors"
            >
              <ArrowDown className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => move('RIGHT')}
              aria-label="Slide Right"
              className="h-11 bg-slate-700 hover:bg-slate-600 text-white rounded-lg flex items-center justify-center transition-colors"
            >
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
