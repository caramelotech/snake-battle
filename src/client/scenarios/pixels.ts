import { GRID_WIDTH } from '@shared/constants';

export const TILE = 16;
export const SCENARIO_PIXELS = (GRID_WIDTH + 2) * TILE;

// Colors shared by every scenario: they are what makes the four look like one family.
export const INK = '#241a26';
export const CREAM = '#fbf6ec';

export type Brush = (x: number, y: number, w: number, h: number, color: string) => void;
export type Side = 'top' | 'right' | 'bottom' | 'left';

export function brush(ctx: CanvasRenderingContext2D): Brush {
  return (x, y, w, h, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  };
}

// Draws on one side of the wall as if it were the top one: x runs along the wall,
// y goes from the outer edge (0) to the floor (15).
export function sideBrush(put: Brush, side: Side): Brush {
  switch (side) {
    case 'top':
      return put;
    case 'bottom':
      return (x, y, w, h, color) => put(x, SCENARIO_PIXELS - y - h, w, h, color);
    case 'left':
      return (x, y, w, h, color) => put(y, x, h, w, color);
    case 'right':
      return (x, y, w, h, color) => put(SCENARIO_PIXELS - y - h, x, h, w, color);
  }
}

// One character per pixel; characters missing from the palette are transparent.
export function sprite(
  put: Brush,
  rows: readonly string[],
  palette: Record<string, string>,
  x: number,
  y: number
): void {
  rows.forEach((row, dy) => {
    let start = 0;
    for (let dx = 1; dx <= row.length; dx++) {
      if (row[dx] === row[start]) continue;
      const color = palette[row[start]];
      if (color) put(x + start, y + dy, dx - start, 1, color);
      start = dx;
    }
  });
}

// Deterministic replacement for Math.random(): same input, same picture.
export function hash(x: number, y: number, seed = 0): number {
  let h =
    Math.imul(x + 1, 374761393) ^ Math.imul(y + 1, 668265263) ^ Math.imul(seed + 1, 2147483647);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

// 4x4 ordered dithering: the retro way to blend two tones without adding a third.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

export type Tones = readonly [string, string];

// Runs `draw` once per floor cell with its top-left pixel.
export function eachCell(draw: (px: number, py: number, col: number, row: number) => void): void {
  for (let row = 0; row < GRID_WIDTH; row++) {
    for (let col = 0; col < GRID_WIDTH; col++) {
      draw((col + 1) * TILE, (row + 1) * TILE, col, row);
    }
  }
}

// Checkerboard floor, so that every cell stays countable.
export function floor(put: Brush, tones: Tones): void {
  eachCell((px, py, col, row) => put(px, py, TILE, TILE, tones[(col + row) % 2]));
}

// Blends a second pair of tones into the floor. `amount` (0 to 1) says how much of it shows
// at a floor pixel. Equal neighbors become one rectangle: a pixel at a time takes too long.
export function shadeFloor(
  put: Brush,
  tones: Tones,
  amount: (x: number, y: number) => number
): void {
  const size = GRID_WIDTH * TILE;
  for (let y = 0; y < size; y++) {
    let start = -1;
    for (let x = 0; x <= size; x++) {
      const isShaded = x < size && amount(x, y) * 16 > BAYER[(y % 4) * 4 + (x % 4)] + 0.5;
      if (start >= 0 && (!isShaded || x % TILE === 0)) {
        const parity = ((start >> 4) + (y >> 4)) % 2;
        put(TILE + start, TILE + y, x - start, 1, tones[parity]);
        start = -1;
      }
      if (isShaded && start < 0) start = x;
    }
  }
}

// Distance in pixels from a floor pixel to the nearest wall.
export function wallDistance(x: number, y: number): number {
  const last = GRID_WIDTH * TILE - 1;
  return Math.min(x, y, last - x, last - y);
}

// The community mascot, 16x16, copied from the brand manual (mascote/caramelo-pixel.svg).
// He watches the match from the top wall of every scenario.
const CARAMELO = [
  '.....aaaaa......',
  '...aaaaaaaaa....',
  '...akkkkkkkaa...',
  '..akcccccccka...',
  '..akccccccccka..',
  '.aaakcckcckckkk.',
  'aannacckccppkkk.',
  'aannaccppppppk..',
  'aaaaacpppppppp..',
  'caaaccppkpppkp..',
  '.ccccccppkkkp...',
  '..ccccccpppp....',
  '..cccccccppp....',
  '.ccccccccpp.....',
  '.ccccccccppp....',
  '.ccccccccppp....',
];

export function caramelo(put: Brush, x: number, y: number): void {
  const colors = { a: '#1b7f94', k: '#2b1a10', c: '#f2a71b', n: CREAM, p: '#ffdfaa' };
  sprite(put, CARAMELO, colors, x, y);
}
