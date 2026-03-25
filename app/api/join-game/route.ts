import { NextRequest, NextResponse } from 'next/server';
import { kvGet, kvSet } from '@/lib/kv';
import { generateBoard, GameState, Player } from '@/lib/bingo';

export async function POST(req: NextRequest) {
  const { code, playerName } = await req.json();

  if (!code || !playerName) {
    return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
  }

  const game: GameState | null = await kvGet(`game:${code.toUpperCase()}`);

  if (!game) {
    return NextResponse.json({ error: 'Game not found. Check your code!' }, { status: 404 });
  }

  if (game.status !== 'waiting') {
    return NextResponse.json({ error: 'Game already started!' }, { status: 400 });
  }

  if (game.players.length >= game.maxPlayers) {
    return NextResponse.json({ error: 'Game is full!' }, { status: 400 });
  }

  if (game.players.find(p => p.name.toLowerCase() === playerName.toLowerCase())) {
    return NextResponse.json({ error: 'Name already taken in this game!' }, { status: 400 });
  }

  const playerId = Math.random().toString(36).substring(2, 10);
  const player: Player = {
    id: playerId,
    name: playerName,
    board: generateBoard(),
    marked: [],
    completedLines: 0,
    winner: false,
  };

  game.players.push(player);
  await kvSet(`game:${code.toUpperCase()}`, game, 7200);

  return NextResponse.json({ code: game.code, playerId, game });
}
