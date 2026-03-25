import { NextRequest, NextResponse } from 'next/server';
import { kvGet, kvSet } from '@/lib/kv';
import { GameState, checkWin } from '@/lib/bingo';

export async function POST(req: NextRequest) {
  const { code, playerId, cellIndex } = await req.json();

  const game: GameState | null = await kvGet(`game:${code}`);
  if (!game) return NextResponse.json({ error: 'Game not found' }, { status: 404 });
  if (game.status !== 'playing') return NextResponse.json({ error: 'Game not active' }, { status: 400 });

  const player = game.players.find(p => p.id === playerId);
  if (!player) return NextResponse.json({ error: 'Player not found' }, { status: 404 });

  const num = player.board[cellIndex];

  // Must be a called number
  if (!game.calledNumbers.includes(num)) {
    return NextResponse.json({ error: 'Number not called yet!' }, { status: 400 });
  }

  // Toggle mark
  if (player.marked.includes(cellIndex)) {
    player.marked = player.marked.filter(i => i !== cellIndex);
  } else {
    player.marked.push(cellIndex);
  }

  const { won, lines } = checkWin(player.marked);
  player.completedLines = lines;

  if (won && !player.winner && !game.winner) {
    player.winner = true;
    game.winner = player.name;
    game.status = 'finished';
  }

  // Save updated player
  game.players = game.players.map(p => p.id === playerId ? player : p);
  await kvSet(`game:${code}`, game, 7200);

  return NextResponse.json({ game, lines, won });
}
