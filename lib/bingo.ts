export interface Player {
  id: string;
  name: string;
  board: number[]; // 25 numbers, 5x5
  marked: number[]; // indices that are marked
  completedLines: number;
  winner: boolean;
}

export interface GameState {
  code: string;
  hostId: string;
  maxPlayers: number;
  players: Player[];
  calledNumbers: number[];
  currentCall: number | null;
  status: 'waiting' | 'playing' | 'finished';
  winner: string | null;
  createdAt: number;
}

export function generateCode(): string {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

export function generateBoard(): number[] {
  const nums = Array.from({ length: 75 }, (_, i) => i + 1);
  // Shuffle
  for (let i = nums.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [nums[i], nums[j]] = [nums[j], nums[i]];
  }
  return nums.slice(0, 25);
}

export function checkWin(marked: number[]): { won: boolean; lines: number } {
  const grid = Array(25).fill(false);
  marked.forEach(i => (grid[i] = true));

  let completedLines = 0;

  // 5 rows
  for (let r = 0; r < 5; r++) {
    if ([0,1,2,3,4].every(c => grid[r * 5 + c])) completedLines++;
  }
  // 5 cols
  for (let c = 0; c < 5; c++) {
    if ([0,1,2,3,4].every(r => grid[r * 5 + c])) completedLines++;
  }
  // 2 diagonals
  if ([0,6,12,18,24].every(i => grid[i])) completedLines++;
  if ([4,8,12,16,20].every(i => grid[i])) completedLines++;

  return { won: completedLines >= 5, lines: completedLines };
}

export function getLineIndices(): number[][] {
  const lines: number[][] = [];
  // rows
  for (let r = 0; r < 5; r++) lines.push([0,1,2,3,4].map(c => r * 5 + c));
  // cols
  for (let c = 0; c < 5; c++) lines.push([0,1,2,3,4].map(r => r * 5 + c));
  // diagonals
  lines.push([0,6,12,18,24]);
  lines.push([4,8,12,16,20]);
  return lines;
}

export function getCompletedLineIndices(marked: number[]): Set<number> {
  const grid = Array(25).fill(false);
  marked.forEach(i => (grid[i] = true));
  const completed = new Set<number>();

  const lines = getLineIndices();
  lines.forEach(line => {
    if (line.every(i => grid[i])) {
      line.forEach(i => completed.add(i));
    }
  });
  return completed;
}
