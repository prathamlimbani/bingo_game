'use client';
import { useState } from 'react';
import GameScreen from '@/components/GameScreen';

type Screen = 'home' | 'create' | 'join' | 'game';

export default function Home() {
  const [screen, setScreen] = useState<Screen>('home');
  const [gameData, setGameData] = useState<{
    code: string;
    playerId: string;
    isHost: boolean;
  } | null>(null);

  const [hostName, setHostName] = useState('');
  const [maxPlayers, setMaxPlayers] = useState(4);
  const [createError, setCreateError] = useState('');
  const [createLoading, setCreateLoading] = useState(false);

  const [joinName, setJoinName] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [joinError, setJoinError] = useState('');
  const [joinLoading, setJoinLoading] = useState(false);

  async function handleCreate() {
    if (!hostName.trim()) { setCreateError('Enter your name!'); return; }
    setCreateLoading(true); setCreateError('');
    try {
      const res = await fetch('/api/create-game', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ hostName: hostName.trim(), maxPlayers }),
      });
      const data = await res.json();
      if (!res.ok) { setCreateError(data.error); return; }
      setGameData({ code: data.code, playerId: data.playerId, isHost: true });
      setScreen('game');
    } catch { setCreateError('Network error. Try again.'); }
    finally { setCreateLoading(false); }
  }

  async function handleJoin() {
    if (!joinName.trim()) { setJoinError('Enter your name!'); return; }
    if (!joinCode.trim()) { setJoinError('Enter game code!'); return; }
    setJoinLoading(true); setJoinError('');
    try {
      const res = await fetch('/api/join-game', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerName: joinName.trim(), code: joinCode.trim().toUpperCase() }),
      });
      const data = await res.json();
      if (!res.ok) { setJoinError(data.error); return; }
      setGameData({ code: data.code, playerId: data.playerId, isHost: false });
      setScreen('game');
    } catch { setJoinError('Network error. Try again.'); }
    finally { setJoinLoading(false); }
  }

  if (screen === 'game' && gameData) {
    return <GameScreen code={gameData.code} playerId={gameData.playerId} isHost={gameData.isHost} onLeave={() => { setScreen('home'); setGameData(null); }} />;
  }

  return (
    <div className="gradient-bg min-h-screen flex items-center justify-center p-4">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="absolute rounded-full"
            style={{ width: `${80+i*30}px`, height: `${80+i*30}px`,
              background: `hsl(${i*45},70%,60%)`, left: `${(i*137)%100}%`,
              top: `${(i*73)%100}%`, filter: 'blur(60px)', opacity: 0.08 }} />
        ))}
      </div>
      <div className="relative z-10 w-full max-w-md">
        <div className="text-center mb-10">
          <h1 className="bingo-title text-8xl font-bold mb-2" style={{
            background: 'linear-gradient(135deg,#f093fb 0%,#f5576c 25%,#ffd700 50%,#4facfe 75%,#00f2fe 100%)',
            WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent',
            filter:'drop-shadow(0 0 30px rgba(240,147,251,0.5))',
          }}>BINGO</h1>
          <p className="text-purple-300 text-lg font-semibold tracking-widest">MULTIPLAYER</p>
        </div>

        {screen === 'home' && (
          <div className="space-y-4">
            <button onClick={() => setScreen('create')}
              className="w-full py-5 rounded-2xl font-bold text-xl text-white transition-all duration-200 hover:scale-105 active:scale-95"
              style={{ background:'linear-gradient(135deg,#f093fb,#f5576c)', boxShadow:'0 8px 32px rgba(240,147,251,0.4)' }}>
              🎮 Create Game
            </button>
            <button onClick={() => setScreen('join')}
              className="w-full py-5 rounded-2xl font-bold text-xl text-white transition-all duration-200 hover:scale-105 active:scale-95"
              style={{ background:'linear-gradient(135deg,#4facfe,#00f2fe)', boxShadow:'0 8px 32px rgba(79,172,254,0.4)' }}>
              🚀 Join Game
            </button>
            <p className="text-center text-purple-400 text-sm mt-6">Get 5 lines to win! (Rows, Cols, or Diagonals)</p>
          </div>
        )}

        {screen === 'create' && (
          <div className="glass rounded-3xl p-8">
            <button onClick={() => setScreen('home')} className="text-purple-400 hover:text-white mb-4 text-sm transition-colors">← Back</button>
            <h2 className="bingo-title text-3xl text-white mb-6">Create Game</h2>
            <div className="space-y-4">
              <div>
                <label className="text-purple-300 text-sm font-semibold mb-1 block">Your Name</label>
                <input value={hostName} onChange={e => setHostName(e.target.value)}
                  onKeyDown={e => e.key==='Enter' && handleCreate()} placeholder="Enter your name..."
                  className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-purple-400 focus:outline-none focus:border-purple-400 font-semibold" />
              </div>
              <div>
                <label className="text-purple-300 text-sm font-semibold mb-2 block">
                  Max Players: <span className="text-white text-xl ml-2">{maxPlayers}</span>
                </label>
                <input type="range" min={2} max={10} value={maxPlayers} onChange={e => setMaxPlayers(Number(e.target.value))}
                  className="w-full h-2 rounded-lg appearance-none cursor-pointer accent-purple-400" />
                <div className="flex justify-between text-purple-500 text-xs mt-1"><span>2</span><span>10</span></div>
              </div>
              {createError && <p className="text-red-400 text-sm font-semibold bg-red-400/10 rounded-xl px-4 py-2">{createError}</p>}
              <button onClick={handleCreate} disabled={createLoading}
                className="w-full py-4 rounded-2xl font-bold text-xl text-white transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
                style={{ background:'linear-gradient(135deg,#f093fb,#f5576c)' }}>
                {createLoading ? '⏳ Creating...' : '🎲 Create Game'}
              </button>
            </div>
          </div>
        )}

        {screen === 'join' && (
          <div className="glass rounded-3xl p-8">
            <button onClick={() => setScreen('home')} className="text-purple-400 hover:text-white mb-4 text-sm transition-colors">← Back</button>
            <h2 className="bingo-title text-3xl text-white mb-6">Join Game</h2>
            <div className="space-y-4">
              <div>
                <label className="text-purple-300 text-sm font-semibold mb-1 block">Your Name</label>
                <input value={joinName} onChange={e => setJoinName(e.target.value)}
                  placeholder="Enter your name..."
                  className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-purple-400 focus:outline-none focus:border-purple-400 font-semibold" />
              </div>
              <div>
                <label className="text-purple-300 text-sm font-semibold mb-1 block">Game Code</label>
                <input value={joinCode} onChange={e => setJoinCode(e.target.value.toUpperCase())}
                  onKeyDown={e => e.key==='Enter' && handleJoin()}
                  placeholder="ABC123" maxLength={6}
                  className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-purple-400 focus:outline-none focus:border-purple-400 font-bold text-2xl tracking-[0.4em] text-center uppercase" />
              </div>
              {joinError && <p className="text-red-400 text-sm font-semibold bg-red-400/10 rounded-xl px-4 py-2">{joinError}</p>}
              <button onClick={handleJoin} disabled={joinLoading}
                className="w-full py-4 rounded-2xl font-bold text-xl text-white transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
                style={{ background:'linear-gradient(135deg,#4facfe,#00f2fe)' }}>
                {joinLoading ? '⏳ Joining...' : '🚀 Join Game'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
