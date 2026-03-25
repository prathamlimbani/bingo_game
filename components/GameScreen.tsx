'use client';
import { useEffect, useRef, useState, useCallback } from 'react';
import { GameState, Player, checkWin, getCompletedLineIndices } from '@/lib/bingo';
import Confetti from './Confetti';

interface Props {
  code: string;
  playerId: string;
  isHost: boolean;
  onLeave: () => void;
}

export default function GameScreen({ code, playerId, isHost, onLeave }: Props) {
  const [game, setGame] = useState<GameState | null>(null);
  const [loading, setLoading] = useState(true);
  const [callLoading, setCallLoading] = useState(false);
  const [error, setError] = useState('');
  const [lastCalled, setLastCalled] = useState<number | null>(null);
  const [showWin, setShowWin] = useState(false);
  const [copied, setCopied] = useState(false);
  const pollRef = useRef<NodeJS.Timeout | null>(null);
  const prevCallRef = useRef<number | null>(null);

  const fetchGame = useCallback(async () => {
    try {
      const res = await fetch(`/api/game-state?code=${code}`);
      if (!res.ok) return;
      const data = await res.json();
      const g: GameState = data.game;
      setGame(g);
      setLoading(false);
      if (g.currentCall && g.currentCall !== prevCallRef.current) {
        prevCallRef.current = g.currentCall;
        setLastCalled(g.currentCall);
      }
      if (g.status === 'finished') setShowWin(true);
    } catch {}
  }, [code]);

  useEffect(() => {
    fetchGame();
    pollRef.current = setInterval(fetchGame, 1500);
    return () => { if (pollRef.current) clearInterval(pollRef.current); };
  }, [fetchGame]);

  async function callNumber() {
    setCallLoading(true); setError('');
    try {
      const res = await fetch('/api/call-number', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, playerId }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error); return; }
      setGame(data.game);
      setLastCalled(data.called);
      prevCallRef.current = data.called;
      if (data.game.status === 'finished') setShowWin(true);
    } catch { setError('Failed to call number.'); }
    finally { setCallLoading(false); }
  }

  async function markCell(cellIndex: number) {
    if (!game || game.status !== 'playing') return;
    const me = game.players.find(p => p.id === playerId);
    if (!me) return;
    const num = me.board[cellIndex];
    if (!game.calledNumbers.includes(num)) return;
    try {
      const res = await fetch('/api/mark-number', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, playerId, cellIndex }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error); return; }
      setGame(data.game);
      if (data.game.status === 'finished') setShowWin(true);
    } catch {}
  }

  function copyCode() {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (loading) return (
    <div className="gradient-bg min-h-screen flex items-center justify-center">
      <div className="text-white text-center">
        <div className="bingo-title text-5xl mb-4 animate-pulse">BINGO</div>
        <p className="text-purple-300">Loading game...</p>
      </div>
    </div>
  );

  if (!game) return (
    <div className="gradient-bg min-h-screen flex items-center justify-center">
      <div className="text-white text-center glass p-8 rounded-3xl">
        <p className="text-xl mb-4">Game not found!</p>
        <button onClick={onLeave} className="px-6 py-3 rounded-xl bg-purple-600 text-white font-bold">Go Home</button>
      </div>
    </div>
  );

  const me = game.players.find(p => p.id === playerId);
  const myMarked = me?.marked ?? [];
  const completedCells = me ? getCompletedLineIndices(myMarked) : new Set<number>();
  const myLines = me ? checkWin(myMarked).lines : 0;

  return (
    <div className="gradient-bg min-h-screen p-3 md:p-6">
      {showWin && <Confetti />}

      {/* Header */}
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-4">
          <button onClick={onLeave} className="text-purple-400 hover:text-white text-sm transition-colors">← Leave</button>
          <div className="bingo-title text-3xl md:text-4xl" style={{
            background:'linear-gradient(135deg,#f093fb,#f5576c,#ffd700)',
            WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent'
          }}>BINGO</div>
          <div className="flex items-center gap-2">
            <span className="text-purple-300 text-xs font-semibold">CODE:</span>
            <button onClick={copyCode}
              className="glass px-3 py-1 rounded-lg text-white font-bold tracking-widest text-sm hover:bg-white/20 transition-all">
              {copied ? '✅ Copied!' : code}
            </button>
          </div>
        </div>

        {/* Win Banner */}
        {game.status === 'finished' && (
          <div className="glass rounded-2xl p-4 mb-4 text-center animate-bounce-in"
            style={{ border:'2px solid #ffd700', boxShadow:'0 0 30px rgba(255,215,0,0.3)' }}>
            <p className="text-4xl mb-1">🏆</p>
            <p className="bingo-title text-2xl text-yellow-400">
              {game.winner === me?.name ? 'YOU WIN! 🎉' : `${game.winner} Wins!`}
            </p>
          </div>
        )}

        {/* Last Called Number */}
        {lastCalled && (
          <div className="text-center mb-4">
            <p className="text-purple-400 text-xs font-semibold mb-1 tracking-widest">LAST CALLED</p>
            <div className="number-ball w-16 h-16 md:w-20 md:h-20 text-3xl md:text-4xl text-white mx-auto animate-bounce-in">
              {lastCalled}
            </div>
          </div>
        )}

        {/* Status */}
        {game.status === 'waiting' && (
          <div className="glass rounded-2xl p-4 mb-4 text-center">
            <p className="text-purple-300 font-semibold">
              ⏳ Waiting for players... {game.players.length}/{game.maxPlayers}
            </p>
            {isHost && game.players.length < 2 && (
              <p className="text-purple-500 text-sm mt-1">Need at least 2 players to start</p>
            )}
          </div>
        )}

        {error && (
          <div className="glass rounded-xl p-3 mb-4 text-center">
            <p className="text-red-400 text-sm font-semibold">{error}</p>
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-4">
          {/* Left: My Board */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-white font-bold text-sm">
                🎯 {me?.name ?? 'You'}&apos;s Board
              </h3>
              <div className="flex gap-1">
                {[1,2,3,4,5].map(n => (
                  <div key={n} className={`w-5 h-5 rounded-md text-xs flex items-center justify-center font-bold transition-all ${myLines >= n ? 'bg-yellow-400 text-black' : 'bg-white/10 text-purple-500'}`}>
                    {n}
                  </div>
                ))}
              </div>
            </div>

            {/* BINGO Letters */}
            <div className="grid grid-cols-5 gap-1 mb-1">
              {['B','I','N','G','O'].map(l => (
                <div key={l} className="text-center font-bold text-sm py-1 rounded-lg"
                  style={{ background:'linear-gradient(135deg,#667eea,#764ba2)', color:'white' }}>
                  {l}
                </div>
              ))}
            </div>

            {/* Board Grid */}
            {me && (
              <div className="grid grid-cols-5 gap-1">
                {me.board.map((num, idx) => {
                  const isCalled = game.calledNumbers.includes(num);
                  const isMarked = myMarked.includes(idx);
                  const isWinLine = completedCells.has(idx);
                  return (
                    <button key={idx} onClick={() => markCell(idx)}
                      disabled={!isCalled || game.status !== 'playing'}
                      className={`
                        aspect-square rounded-xl text-sm md:text-base font-bold transition-all duration-200
                        flex items-center justify-center
                        ${isWinLine ? 'cell-win-line' : isMarked ? 'cell-marked' : isCalled ? 'bg-white/20 text-white hover:bg-white/30 hover:scale-105 cursor-pointer' : 'bg-white/5 text-purple-600 cursor-default'}
                      `}>
                      {num}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Lines indicator */}
            <p className="text-center text-purple-400 text-xs mt-2 font-semibold">
              {myLines}/5 lines {myLines >= 5 ? '🏆 BINGO!' : myLines >= 3 ? '🔥 Almost!' : myLines >= 1 ? '⚡ Going!' : ''}
            </p>
          </div>

          {/* Right: Controls + Players */}
          <div className="space-y-3">
            {/* Host Controls */}
            {isHost && game.status !== 'finished' && (
              <div className="glass rounded-2xl p-4">
                <p className="text-purple-300 text-xs font-semibold mb-3 tracking-widest">HOST CONTROLS</p>
                <button onClick={callNumber} disabled={callLoading || game.status === 'finished'}
                  className="w-full py-4 rounded-xl font-bold text-white text-lg transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
                  style={{ background:'linear-gradient(135deg,#f093fb,#f5576c)', boxShadow:'0 4px 20px rgba(240,147,251,0.4)' }}>
                  {callLoading ? '⏳ Calling...' : game.status === 'waiting' ? '🎲 Start & Call First Number' : '🎲 Call Next Number'}
                </button>
                <p className="text-purple-500 text-xs text-center mt-2">
                  {game.calledNumbers.length} / 75 numbers called
                </p>
              </div>
            )}

            {/* Called Numbers */}
            {game.calledNumbers.length > 0 && (
              <div className="glass rounded-2xl p-4">
                <p className="text-purple-300 text-xs font-semibold mb-2 tracking-widest">CALLED NUMBERS ({game.calledNumbers.length})</p>
                <div className="flex flex-wrap gap-1 max-h-28 overflow-y-auto">
                  {[...game.calledNumbers].reverse().map((n, i) => (
                    <span key={n} className={`text-xs font-bold px-2 py-1 rounded-lg ${i === 0 ? 'bg-yellow-400 text-black' : 'bg-white/10 text-purple-300'}`}>
                      {n}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Players */}
            <div className="glass rounded-2xl p-4">
              <p className="text-purple-300 text-xs font-semibold mb-3 tracking-widest">
                PLAYERS ({game.players.length}/{game.maxPlayers})
              </p>
              <div className="space-y-2">
                {game.players.map(p => {
                  const pLines = checkWin(p.marked).lines;
                  return (
                    <div key={p.id} className={`flex items-center justify-between px-3 py-2 rounded-xl transition-all ${p.winner ? 'bg-yellow-400/20 border border-yellow-400/50' : p.id === playerId ? 'bg-purple-500/20 border border-purple-500/30' : 'bg-white/5'}`}>
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{p.winner ? '🏆' : p.id === game.hostId ? '👑' : '🎯'}</span>
                        <span className={`font-bold text-sm ${p.winner ? 'text-yellow-400' : p.id === playerId ? 'text-purple-300' : 'text-white'}`}>
                          {p.name} {p.id === playerId ? '(You)' : ''}
                        </span>
                      </div>
                      <div className="flex gap-1">
                        {[1,2,3,4,5].map(n => (
                          <div key={n} className={`w-3 h-3 rounded-sm ${pLines >= n ? 'bg-yellow-400' : 'bg-white/10'}`} />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
              {game.status === 'waiting' && (
                <p className="text-purple-500 text-xs text-center mt-3">
                  Share code <span className="text-white font-bold">{code}</span> with friends!
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
