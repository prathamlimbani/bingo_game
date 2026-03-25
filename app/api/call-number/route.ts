import { NextRequest, NextResponse } from 'next/server';
import { kvGet, kvSet } from '@/lib/kv';
import { GameState } from '@/lib/bingo';

export async function POST(req: NextRequest) {
  const { code, playerId } = await req.json();

  const game: GameState | null = await kvGet(`game:${code}`);
  if (!game) return NextResponse.json({ error: 'Game not found' }, { status: 404 });
  if (game.hostId !== playerId) return NextResponse.json({ error: 'Only host can call numbers' }, { status: 403 });
  if (game.status === 'finished') return NextResponse.json({ error: 'Game over' }, { status: 400 });

  // Start game if waiting
  if (game.status === 'waiting') {
    if (game.players.length < 2) {
      return NextResponse.json({ error: 'Need at least 2 players to start!' }, { status: 400 });
    }
    game.status = 'playing';
  }

  // Pick random uncalled number 1-75
  const remaining = Array.from({ length: 75 }, (_, i) => i + 1).filter(
    n => !game.calledNumbers.includes(n)
  );

  if (remaining.length === 0) {
    return NextResponse.json({ error: 'All numbers called!' }, { status: 400 });
  }

  const num = remaining[Math.floor(Math.random() * remaining.length)];
  game.calledNumbers.push(num);
  game.currentCall = num;

  await kvSet(`game:${code}`, game, 7200);
  return NextResponse.json({ game, called: num });
}
