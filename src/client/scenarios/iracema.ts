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

const SAND = '#ecdab2';
const SAND_ALT = '#e5cfa3';
const DAMP = '#dcc497';
const DAMP_ALT = '#d5bb8b';
const RIPPLE = '#d9c093';
const WET_SAND = '#b98f63';
const DEEP = '#0f5c6e';
const SEA = '#1d8291';
const SHALLOW = '#6fc3d4';
const WOOD = '#a8663f';
const WOOD_LIGHT = '#d09a62';
const WOOD_DARK = '#663a30';
const CORAL = '#d9604c';
const ROCK = '#6b6470';
const ROCK_LIGHT = '#9c93a0';

const JANGADA = [
  '.........k......',
  '........knk.....',
  '.......knnk.....',
  '......knnnk.....',
  '.....knnnnsk....',
  '.....knnnnsk....',
  '....krrrrrrk....',
  '...knnnnnssk....',
  '...knnnnnsssk...',
  '..knnnnnnsssk...',
  '..kkkkkkkkkkk...',
  '........k.......',
  '.kllllllllllllk.',
  '..kwwwwwwwwwwk..',
  '...ffffffffff...',
];

const ROCKS = [
  '.....kkkk.......',
  '....kllllk.kk...',
  '...kllggggkllk..',
  '..kllgggggklggk.',
  '..klgggggdkggdk.',
  '.fkggggdddkgddkf',
  '.ffkkddddkkkkkff',
  '..fffffffffffff.',
];

// Low tide leaves a sandbank: the sea around it is the wall.
function paintSea(put: Brush): void {
  const shore = [0, 0, 0, 1, 1, 2, 2, 2, 2, 2, 1, 1, 0, 0, 0, 0];
  for (const side of ['bottom', 'left', 'right', 'top'] as const) {
    const wall = sideBrush(put, side);
    for (let x = 0; x < SCENARIO_PIXELS; x++) {
      const wave = shore[(x >> 1) % shore.length];
      const swell = shore[((x + 14) >> 1) % shore.length];
      // Stops at the diagonal so that the corners meet like a frame.
      const reach = Math.min(16, x + 1, SCENARIO_PIXELS - x);
      const bands: [number, string][] = [
        [4 + swell, DEEP],
        [9 + wave, SEA],
        [11 + wave, SHALLOW],
        [13 + wave, CREAM],
        [16, WET_SAND],
      ];
      let from = 0;
      for (const [end, color] of bands) {
        const to = Math.min(end, reach);
        if (to > from) wall(x, from, 1, to - from, color);
        from = Math.max(from, to);
      }
    }
    for (let x = 20; x < SCENARIO_PIXELS - 24; x += 12) {
      if (hash(x, 0, side.length) > 0.45) wall(x, 2, 5, 1, SEA);
      if (hash(x, 1, side.length) > 0.55) wall(x + 5, 7, 4, 1, SHALLOW);
    }
  }
}

// The pier on the horizon side, after Ponte dos Ingleses.
function paintPier(put: Brush): void {
  for (let x = 8; x < SCENARIO_PIXELS; x += 24) {
    put(x, 10, 4, 5, INK);
    put(x + 1, 10, 2, 4, WOOD_DARK);
    put(x - 1, 14, 6, 1, CREAM);
  }
  put(0, 1, SCENARIO_PIXELS, 1, WOOD_LIGHT);
  put(0, 4, SCENARIO_PIXELS, 6, WOOD);
  put(0, 4, SCENARIO_PIXELS, 1, WOOD_LIGHT);
  put(0, 9, SCENARIO_PIXELS, 1, WOOD_DARK);
  put(0, 10, SCENARIO_PIXELS, 1, INK);
  for (let x = 5; x < SCENARIO_PIXELS; x += 6) put(x, 5, 1, 4, WOOD_DARK);
  for (let x = 2; x < SCENARIO_PIXELS; x += 12) put(x, 0, 2, 5, WOOD_DARK);
}

export const iracema: Scenario = {
  id: 'iracema',
  name: { en: 'Iracema Beach', 'pt-BR': 'Praia de Iracema' },
  snakes: {
    P1: { head: 0x1c5a9c, body: 0x2a68ab, bodyAlt: 0x1c5a9c, outline: 0x102f5c, eye: 0xfbf6ec },
    P2: { head: 0x2a130f, body: 0x3a1d18, bodyAlt: 0x2a130f, outline: 0x140807, eye: 0xfbf6ec },
  },
  paint(ctx) {
    const put = brush(ctx);
    floor(put, [SAND, SAND_ALT]);
    // Damp sand where the last wave reached, in slow curves.
    shadeFloor(put, [DAMP, DAMP_ALT], (x, y) => {
      const reach = 17 + 7 * Math.sin((x + y) / 23) + 4 * Math.sin((x - y) / 11);
      return (reach - wallDistance(x, y)) / 8;
    });
    eachCell((px, py, col, row) => {
      const chance = hash(col, row);
      if (chance > 0.16) return;
      const y = py + 4 + Math.floor(chance * 40);
      put(px + 3, y, 4, 1, RIPPLE);
      put(px + 7, y + 1, 4, 1, RIPPLE);
    });
    paintSea(put);
    paintPier(put);

    const boat = { k: INK, n: CREAM, s: '#e3d3bd', l: WOOD_LIGHT, w: WOOD, f: SHALLOW };
    sprite(put, JANGADA, { ...boat, r: CORAL }, 0, 64);
    sprite(put, JANGADA, { ...boat, r: DEEP }, 336, 112);
    sprite(put, JANGADA, { ...boat, r: '#f2a71b' }, 0, 240);
    sprite(put, JANGADA, { ...boat, r: CORAL }, 208, 337);
    sprite(put, JANGADA, { ...boat, r: DEEP }, 80, 337);
    const rock = { k: INK, l: ROCK_LIGHT, g: ROCK, d: '#4a4350', f: CREAM };
    sprite(put, ROCKS, rock, 0, 160);
    sprite(put, ROCKS, rock, 336, 224);
    sprite(put, ROCKS, rock, 144, 341);
    sprite(put, ROCKS, rock, 288, 341);
    sprite(put, ROCKS, rock, 302, 343);
    caramelo(put, 256, 0);
  },
};
