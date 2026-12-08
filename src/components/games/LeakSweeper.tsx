import { useCallback, useEffect, useState } from 'react';
import { Bomb, Flag, RotateCcw } from 'lucide-react';
import { soundEngine } from '../../utils/sound';

const SIZE = 9;
const MINES = 10;

interface Cell {
  row: number;
  col: number;
  isMine: boolean;
  isRevealed: boolean;
  isFlagged: boolean;
  adjacent: number;
}

type SweeperStatus = 'IDLE' | 'PLAYING' | 'WON' | 'LOST';

interface LeakSweeperProps {
  bestSeconds: number | null;
  wins: number;
  onWin: (seconds: number) => void;
}

function createEmptyBoard(): Cell[][] {
  return Array.from({ length: SIZE }, (_, row) =>
    Array.from({ length: SIZE }, (_, col) => ({
      row,
      col,
      isMine: false,
      isRevealed: false,
      isFlagged: false,
      adjacent: 0,
    }))
  );
}

function populateMines(board: Cell[][], safeRow: number, safeCol: number): Cell[][] {
  const next = board.map((r) => r.map((c) => ({ ...c })));
  let placed = 0;

  while (placed < MINES) {
    const r = Math.floor(Math.random() * SIZE);
    const c = Math.floor(Math.random() * SIZE);
    const isSafeZone = Math.abs(r - safeRow) <= 1 && Math.abs(c - safeCol) <= 1;
    if (!next[r][c].isMine && !isSafeZone) {
      next[r][c].isMine = true;
      placed++;
    }
  }

  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (next[r][c].isMine) continue;
      let count = 0;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE && next[nr][nc].isMine) {
            count++;
          }
        }
      }
      next[r][c].adjacent = count;
    }
  }

  return next;
}

function floodReveal(board: Cell[][], startRow: number, startCol: number): Cell[][] {
  const next = board.map((r) => r.map((c) => ({ ...c })));
  const queue: [number, number][] = [[startRow, startCol]];

  while (queue.length > 0) {
    const [r, c] = queue.shift()!;
    const cell = next[r][c];
    if (cell.isRevealed || cell.isFlagged) continue;
    cell.isRevealed = true;

    if (cell.adjacent === 0 && !cell.isMine) {
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE && !next[nr][nc].isRevealed) {
            queue.push([nr, nc]);
          }
        }
      }
    }
  }
  return next;
}

const NUMBER_COLORS: Record<number, string> = {
  1: 'text-sky-400',
  2: 'text-emerald-400',
  3: 'text-rose-400',
  4: 'text-amber-300',
  5: 'text-orange-400',
  6: 'text-teal-300',
  7: 'text-slate-200',
  8: 'text-slate-400',
};

export function LeakSweeper({ bestSeconds, wins, onWin }: LeakSweeperProps) {
  const [board, setBoard] = useState<Cell[][]>(() => createEmptyBoard());
  const [status, setStatus] = useState<SweeperStatus>('IDLE');
  const [flagMode, setFlagMode] = useState(false);
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (status !== 'PLAYING') return;
    const id = window.setInterval(() => {
      setSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [status]);

  const resetGame = useCallback(() => {
    setBoard(createEmptyBoard());
    setStatus('IDLE');
    setSeconds(0);
    setFlagMode(false);
  }, []);

  const flagsUsed = board.flat().filter((c) => c.isFlagged).length;
  const minesRemaining = MINES - flagsUsed;

  const toggleFlag = (row: number, col: number) => {
    if (status === 'WON' || status === 'LOST') return;
    setBoard((prev) => {
      const target = prev[row][col];
      if (target.isRevealed) return prev;
      const next = prev.map((r) => r.map((c) => ({ ...c })));
      next[row][col].isFlagged = !next[row][col].isFlagged;
      soundEngine.playStep();
      return next;
    });
  };

  const handleCellClick = (row: number, col: number) => {
    if (status === 'WON' || status === 'LOST') return;
    if (flagMode) {
      toggleFlag(row, col);
      return;
    }

    let currentBoard = board;
    if (status === 'IDLE') {
      currentBoard = populateMines(board, row, col);
      setStatus('PLAYING');
    }

    const clicked = currentBoard[row][col];
    if (clicked.isRevealed || clicked.isFlagged) return;

    if (clicked.isMine) {
      soundEngine.playCrash();
      const revealedAll = currentBoard.map((r) =>
        r.map((c) => (c.isMine ? { ...c, isRevealed: true } : c))
      );
      setBoard(revealedAll);
      setStatus('LOST');
      return;
    }

    const nextBoard = floodReveal(currentBoard, row, col);
    soundEngine.playStep();

    const safeRevealed = nextBoard.flat().filter((c) => c.isRevealed && !c.isMine).length;
    if (safeRevealed === SIZE * SIZE - MINES) {
      soundEngine.playWin();
      setBoard(nextBoard);
      setStatus('WON');
      onWin(seconds);
    } else {
      setBoard(nextBoard);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row items-center lg:items-start gap-8 justify-center">
      <div className="bg-slate-900 border border-slate-700 p-4 rounded-xl shadow-xl">
        <div
          className="grid gap-1.5"
          style={{ gridTemplateColumns: `repeat(${SIZE}, minmax(0, 1fr))` }}
        >
          {board.map((row) =>
            row.map((cell) => {
              const isExploded = status === 'LOST' && cell.isMine && cell.isRevealed;
              return (
                <button
                  key={`${cell.row}-${cell.col}`}
                  type="button"
                  onClick={() => handleCellClick(cell.row, cell.col)}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    toggleFlag(cell.row, cell.col);
                  }}
                  aria-label={`Row ${cell.row + 1} Column ${cell.col + 1}`}
                  className={`w-9 h-9 sm:w-10 sm:h-10 rounded-md font-mono font-bold text-sm flex items-center justify-center transition-colors select-none ${
                    cell.isRevealed
                      ? isExploded
                        ? 'bg-rose-600 text-white'
                        : 'bg-slate-800/80 border border-slate-700/70'
                      : 'bg-slate-700 hover:bg-slate-600 border border-slate-600 text-slate-100'
                  }`}
                >
                  {cell.isRevealed ? (
                    cell.isMine ? (
                      <Bomb className="w-4 h-4" />
                    ) : cell.adjacent > 0 ? (
                      <span className={NUMBER_COLORS[cell.adjacent]}>{cell.adjacent}</span>
                    ) : null
                  ) : cell.isFlagged ? (
                    <Flag className="w-4 h-4 text-amber-400" />
                  ) : null}
                </button>
              );
            })
          )}
        </div>
      </div>

      <div className="w-full max-w-xs space-y-5">
        <div className="bg-slate-800/70 border border-slate-700 rounded-xl p-5 space-y-4">
          <div>
            <h3 className="font-[family-name:var(--font-display)] text-xl font-bold text-white">
              Leak Sweeper
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Uncover all 71 safe tiles without tripping a classified leak. Right-click or use Flag Mode to mark suspected tiles.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-700">
            <div>
              <p className="text-xs text-slate-400">Leaks Left</p>
              <p className="font-mono tabular-nums text-xl font-bold text-amber-400 mt-0.5">
                {minesRemaining}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Elapsed</p>
              <p className="font-mono tabular-nums text-xl font-bold text-white mt-0.5">
                {seconds}s
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-700">
            <div>
              <p className="text-xs text-slate-400">Cleared Games</p>
              <p className="font-mono tabular-nums text-base font-semibold text-emerald-400 mt-0.5">
                {wins}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Fastest Time</p>
              <p className="font-mono tabular-nums text-base font-semibold text-slate-200 mt-0.5">
                {bestSeconds !== null ? `${bestSeconds}s` : '—'}
              </p>
            </div>
          </div>
        </div>

        {(status === 'WON' || status === 'LOST') && (
          <div
            className={`p-4 rounded-xl border ${
              status === 'WON'
                ? 'bg-emerald-950/60 border-emerald-700 text-emerald-100'
                : 'bg-rose-950/60 border-rose-700 text-rose-100'
            }`}
          >
            <p className="text-sm font-semibold">
              {status === 'WON'
                ? `All leaks contained in ${seconds} seconds.`
                : 'A classified leak hit the front page.'}
            </p>
          </div>
        )}

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setFlagMode((f) => !f)}
            className={`flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg border transition-colors ${
              flagMode
                ? 'bg-amber-500 border-amber-400 text-slate-950'
                : 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
            }`}
          >
            <Flag className="w-3.5 h-3.5" />
            <span>{flagMode ? 'Flag Mode: On' : 'Flag Mode: Off'}</span>
          </button>

          <button
            type="button"
            onClick={resetGame}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-lg transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>New Grid</span>
          </button>
        </div>
      </div>
    </div>
  );
}
