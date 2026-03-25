import { NextRequest, NextResponse } from 'next/server';
import { kvSet } from '@/lib/kv';
import { generateCode, generateBoard, GameState, Player } from '@/lib/bingo';

export async function POST(req: NextRequest) {
  const { hostName, maxPlayers } = await req.json();

  if (!hostName || !maxPlayers) {
    return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
  }

  const code = generateCode();
  const hostId = Math.random().toString(36).substring(2, 10);

  const host: Player = {
    id: hostId,
    name: hostName,
    board: generateBoard(),
    marked: [],
    completedLines: 0,
    winner: false,
  };

  const game: GameState = {
    code,
    hostId,
    maxPlayers: Number(maxPlayers),
    players: [host],
    calledNumbers: [],
    currentCall: null,
    status: 'waiting',
    winner: null,
    createdAt: Date.now(),
  };

  await kvSet(`game:${code}`, game, 7200); // 2 hour TTL

  return NextResponse.json({ code, playerId: hostId, game });
}
