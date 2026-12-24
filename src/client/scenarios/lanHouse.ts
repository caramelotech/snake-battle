import {
  brush,
  Brush,
  caramelo,
  CREAM,
  eachCell,
  floor,
  hash,
  INK,
  SCENARIO_PIXELS,
  shadeFloor,
  sideBrush,
  sprite,
  wallDistance,
} from './pixels';
import { Scenario } from './types';

const VINYL = '#2c2947';
const VINYL_ALT = '#272440';
const GLOW = '#3b3462';
const GLOW_ALT = '#352e59';
const SPECK = '#34304f';
const WALL = '#5a3f70';
const WALL_DARK = '#432e58';
const DESK = '#9a5f4c';
const DESK_LIGHT = '#c98a5e';
const DESK_DARK = '#643a40';
const CASE = '#d8c9a8';
const CASE_LIGHT = CREAM;
const CASE_DARK = '#9d8a7c';
const MINT = '#8fe0c0';
const AMBER = '#f2b84b';
const ROSE = '#f08a9c';
const SKY = '#7cc4ee';

const MONITOR = [
  '.llllllllllllll.',
  '.lccccccccccccd.',
  '.lckkkkkkkkkkcd.',
  '.lcksssssssskcd.',
  '.lcksssssssskcd.',
  '.lcksssssssskcd.',
  '.lcksssssssskcd.',
  '.lckkkkkkkkkkcd.',
  '.lcccccccccmccd.',
  '.dddddddddddddd.',
  '....dddddddd....',
];

// Seen from above: the tube at the back, the lit screen facing the room.
const MONITOR_ABOVE = [
  '................',
  '.....dddddd.....',
  '....dccccccd....',
  '....dckckckd....',
  '....dckckckd....',
  '...dccccccccd...',
  '..dccccccccccd..',
  '..dlllllllllld..',
  '..kssssssssssk..',
  '................',
  '..lllllllllll.ll',
  '..cdcdcdcdcdc.cc',
  '..ccddddddccc...',
];

const TOWER = [
  '...llllll...',
  '...lccccd...',
  '...lckkcd...',
  '...lccccd...',
  '...lckkcd...',
  '...lccccd...',
  '...lcmccd...',
  '...lccccd...',
  '...dddddd...',
];

function paintBackWall(put: Brush): void {
  put(0, 0, SCENARIO_PIXELS, 12, WALL);
  put(0, 0, SCENARIO_PIXELS, 1, WALL_DARK);
  put(0, 11, SCENARIO_PIXELS, 1, DESK_LIGHT);
  put(0, 12, SCENARIO_PIXELS, 2, DESK);
  put(0, 14, SCENARIO_PIXELS, 1, DESK_DARK);
  put(0, 15, SCENARIO_PIXELS, 1, INK);
  const screens = [MINT, AMBER, SKY, ROSE];
  for (let tile = 1; tile < 21; tile++) {
    const x = tile * 16;
    if (tile === 10) continue;
    const screen = screens[tile % 4];
    const colors = { l: CASE_LIGHT, c: CASE, d: CASE_DARK, k: INK, s: screen, m: MINT };
    if (tile % 5 === 0) {
      sprite(put, TOWER, colors, x + 2, 2);
      continue;
    }
    sprite(put, MONITOR, colors, x, 0);
    if (tile % 2 === 0) {
      put(x + 5, 4, 4, 1, INK);
      put(x + 8, 5, 1, 1, INK);
      put(x + 8, 5, 3, 1, INK);
    } else {
      put(x + 5, 3, 5, 1, INK);
      put(x + 5, 5, 3, 1, INK);
    }
  }
}

function paintDesks(put: Brush): void {
  const screens = [SKY, MINT, ROSE, MINT, AMBER];
  (['left', 'right', 'bottom'] as const).forEach((side, sideIndex) => {
    const wall = sideBrush(put, side);
    const start = side === 'bottom' ? 0 : 16;
    const length = SCENARIO_PIXELS - start;
    wall(start, 0, length, 13, DESK);
    wall(start, 0, length, 1, DESK_DARK);
    wall(start, 13, length, 1, DESK_LIGHT);
    wall(start, 14, length, 1, DESK_DARK);
    wall(start, 15, length, 1, INK);
    for (let x = start + 16; x < SCENARIO_PIXELS - 16; x += 16) {
      const tile = x / 16;
      if (tile % 5 === 0) {
        // A partition between groups of seats.
        wall(x + 6, 0, 3, 14, DESK_DARK);
        wall(x + 6, 0, 1, 14, DESK_LIGHT);
        continue;
      }
      const screen = screens[Math.floor(hash(tile, sideIndex) * screens.length)];
      const colors = { l: CASE_LIGHT, c: CASE, d: CASE_DARK, k: INK, s: screen };
      sprite(wall, MONITOR_ABOVE, colors, x, 0);
    }
  });
}

export const lanHouse: Scenario = {
  id: 'lan-house',
  name: { en: 'LAN House', 'pt-BR': 'Lan house' },
  snakes: {
    P1: {
      head: 0x5aa9e6,
      body: 0x4794d4,
      bodyAlt: 0x5aa9e6,
      outline: 0x0d1430,
      eye: 0xfbf6ec,
      eyeSocket: 0x0d1430,
    },
    P2: {
      head: 0xfff4dc,
      body: 0xf7e6c4,
      bodyAlt: 0xfff4dc,
      outline: 0x4f2a20,
      eye: 0xfbf6ec,
      eyeSocket: 0x4f2a20,
    },
  },
  paint(ctx) {
    const put = brush(ctx);
    floor(put, [VINYL, VINYL_ALT]);
    // Light from the screens spills onto the floor.
    shadeFloor(put, [GLOW, GLOW_ALT], (x, y) => (30 - wallDistance(x, y)) / 28);
    eachCell((px, py, col, row) => {
      for (let i = 0; i < 3; i++) {
        const x = Math.floor(hash(col, row, i) * 14);
        const y = Math.floor(hash(row, col, i + 5) * 14);
        put(px + 1 + x, py + 1 + y, 1, 1, SPECK);
      }
    });
    paintDesks(put);
    paintBackWall(put);
    caramelo(put, 160, 0);
  },
};
