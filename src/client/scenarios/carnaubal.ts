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
  sprite,
} from './pixels';
import { Scenario } from './types';

const GRASS = '#2c4d39';
const GRASS_ALT = '#274635';
const GRASS_SUN = '#3b5535';
const GRASS_SUN_ALT = '#354e31';
const BLADE = '#31523d';
const SHADE = '#142a2c';
const FROND_DARK = '#1f4a42';
const FROND = '#3d7a56';
const FROND_LIGHT = '#8bb05c';
const FROND_SUN = '#e2cf72';
const SKY = '#f2b066';
const SKY_LOW = '#f7d38c';
const SKY_HIGH = '#d9776a';
const TRUNK = '#6d4a45';
const WATER = '#2b6f78';
const WATER_DARK = '#1b4d5a';
const WATER_LIGHT = '#79b9b0';

const PALM = [
  '....l..l..l.....',
  '..l.gl.gl.g.l...',
  '...gllgglgglg...',
  '.lgggdgllgdggl..',
  '...gddggggddg...',
  '..gddgdggdgddg..',
  '.g..dgdttdgd..g.',
  '....d..tt..d....',
  '.......tt.......',
  '.......tk.......',
  '.......tt.......',
  '.......tk.......',
  '.......tt.......',
];

const HERON = [
  '..nnk.....',
  '.nkoo.....',
  '.nn.......',
  '..nn......',
  '...nnnnn..',
  '...nnnnsn.',
  '....nnsss.',
  '.....o.o..',
  '.....o.o..',
  '.....o.o..',
  '....lllll.',
];

const LILY = ['..gggg..', '.gllgdg.', 'gllg.dgg', '.ggggdd.', '..dddd..'];

// Fan palm seen from above, lit from the top left.
function paintCrown(put: Brush, cx: number, cy: number, seed: number): void {
  const rays = 11;
  for (let dy = -8; dy <= 7; dy++) {
    for (let dx = -8; dx <= 7; dx++) {
      const x = dx + 0.5;
      const y = dy + 0.5;
      const radius = Math.hypot(x, y);
      const turn = (Math.atan2(y, x) / (2 * Math.PI) + 1 + seed) * rays;
      const spread = Math.abs((turn % 1) - 0.5) * 2;
      if (radius > 8.2 - spread * 4) continue;
      const light = (-x - y) / 11;
      let color = FROND;
      if (spread > 0.62 || radius < 1.2) color = FROND_DARK;
      else if (light > 0.45 && spread < 0.35) color = FROND_SUN;
      else if (light > 0.05 && spread < 0.4) color = FROND_LIGHT;
      put(cx + dx, cy + dy, 1, 1, color);
    }
  }
}

function paintHorizon(put: Brush): void {
  put(0, 0, SCENARIO_PIXELS, 4, SKY_HIGH);
  put(0, 4, SCENARIO_PIXELS, 5, SKY);
  put(0, 9, SCENARIO_PIXELS, 4, SKY_LOW);
  for (let x = 0; x < SCENARIO_PIXELS; x += 2) {
    put(x, 4, 1, 1, SKY_HIGH);
    put(x + 1, 9, 1, 1, SKY);
  }
  const colors = { l: FROND_LIGHT, g: FROND, d: FROND_DARK, t: TRUNK, k: INK };
  for (let x = 16; x < SCENARIO_PIXELS - 16; x += 16) {
    if (x !== 80) sprite(put, PALM, colors, x, Math.floor(hash(x, 3) * 3));
  }
  for (let x = 0; x < SCENARIO_PIXELS; x++) {
    const height = 3 + Math.floor(hash(x >> 1, 9) * 3);
    put(x, 15 - height, 1, height, FROND_DARK);
  }
  put(0, 14, SCENARIO_PIXELS, 2, SHADE);
}

function paintPond(put: Brush): void {
  const top = SCENARIO_PIXELS - 16;
  put(0, top, SCENARIO_PIXELS, 16, WATER);
  put(0, top, SCENARIO_PIXELS, 2, SHADE);
  put(0, top + 2, SCENARIO_PIXELS, 2, WATER_DARK);
  for (let x = 18; x < SCENARIO_PIXELS - 20; x += 11) {
    const y = top + 5 + Math.floor(hash(x, 5) * 10);
    put(x, y, 6, 1, hash(x, 6) > 0.5 ? WATER_LIGHT : WATER_DARK);
  }
  const lily = { g: FROND, l: FROND_LIGHT, d: FROND_DARK };
  for (const x of [40, 52, 118, 190, 201, 262, 300]) {
    sprite(put, LILY, lily, x, top + 5 + (x % 6));
  }
  const heron = { n: CREAM, s: '#c9d3cf', k: INK, o: '#e39a4a', l: WATER_LIGHT };
  sprite(put, HERON, heron, 84, top + 4);
  sprite(put, HERON, heron, 232, top + 4);
}

export const carnaubal: Scenario = {
  id: 'carnaubal',
  name: { en: 'Carnauba Grove', 'pt-BR': 'Carnaubal' },
  snakes: {
    P1: {
      head: 0x68b4e6,
      body: 0x5ba7de,
      bodyAlt: 0x68b4e6,
      outline: 0x12304f,
      eye: 0xfbf6ec,
      eyeSocket: 0x12304f,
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
    floor(put, [GRASS, GRASS_ALT]);
    // The last sunlight comes in through the palms at the top.
    shadeFloor(put, [GRASS_SUN, GRASS_SUN_ALT], (x, y) => {
      const reach = 74 + 26 * Math.sin(x / 41) + 12 * Math.sin(x / 13);
      return (reach - y) / 48;
    });
    eachCell((px, py, col, row) => {
      const chance = hash(col, row, 4);
      if (chance > 0.22) return;
      const x = px + 3 + Math.floor(chance * 36);
      const y = py + 5 + (col % 5);
      put(x, y, 1, 2, BLADE);
      put(x + 1, y + 2, 1, 1, BLADE);
      put(x + 2, y + 1, 1, 2, BLADE);
    });
    put(0, 0, 16, SCENARIO_PIXELS, SHADE);
    put(SCENARIO_PIXELS - 16, 0, 16, SCENARIO_PIXELS, SHADE);
    paintHorizon(put);
    paintPond(put);
    for (let i = 0; i < 24; i++) {
      const y = 8 + i * 14 + 7;
      paintCrown(put, 7 + (i % 2), y, hash(i, 1));
      paintCrown(put, SCENARIO_PIXELS - 8 + (i % 2), y, hash(i, 2));
    }
    caramelo(put, 80, 0);
  },
};
