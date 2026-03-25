import { NextRequest, NextResponse } from 'next/server';
import { kvGet } from '@/lib/kv';
import { GameState } from '@/lib/bingo';

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get('code');
  if (!code) return NextResponse.json({ error: 'No code' }, { status: 400 });

  const game: GameState | null = await kvGet(`game:${code}`);
  if (!game) return NextResponse.json({ error: 'Game not found' }, { status: 404 });

  return NextResponse.json({ game });
}
