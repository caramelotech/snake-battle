import {
  brush,
  Brush,
  caramelo,
  CREAM,
  eachCell,
  floor,
  INK,
  SCENARIO_PIXELS,
  sideBrush,
  sprite,
} from './pixels';
import { Scenario } from './types';

const TILE_TONE = '#5f8280';
const TILE_TONE_ALT = '#587a7a';
const TILE_MOTIF = '#668a86';
const ROOF = '#b9583a';
const ROOF_LIGHT = '#dd8250';
const ROOF_DARK = '#873a34';
const ROOF_SHADE = '#592735';
const PLASTER = '#f3d9a4';
const PLASTER_SHADE = '#d9ad78';
const SHUTTER = '#2f6f9a';
const SHUTTER_LIGHT = '#5b9cc0';
const PETAL = '#d4517f';
const PETAL_LIGHT = '#f08aa0';
const LEAF = '#3f7350';
const LEAF_DARK = '#25493f';

const WINDOW = [
  '...nnnnnn...',
  '..nbbkkbbn..',
  '..nbskksbn..',
  '..nbskksbn..',
  '..nbbkkbbn..',
  '..nbskksbn..',
  '..nbbkkbbn..',
  '.nnnnnnnnnn.',
];

const DOOR = [
  '..nnnnnnnn..',
  '.nkkkkkkkkn.',
  '.nbbbkkbbbn.',
  '.nbssbbssbn.',
  '.nbssbbssbn.',
  '.nbbbbbbbbn.',
  '.nbssblssbn.',
  '.nbssbbssbn.',
  '.nbssbbssbn.',
  '.nbbbbbbbbn.',
];

const BOUGAINVILLEA = [
  '.....dgp........',
  '...dgpPpgd.pg...',
  '..dgppPPppgpPpd.',
  '.dgpPppgppPPppg.',
  '.gppppgdgpppPpgd',
  'dgpPPpggppgppggd',
  '.dgpppPPpgdgppg.',
  '..dggppPppgpPgd.',
  '....dgdgppgdgd..',
  '......d.dgd.....',
];

// Clay roof sloping down to the courtyard on three sides.
function paintRoof(put: Brush): void {
  const lanes = [ROOF_SHADE, ROOF, ROOF_LIGHT, ROOF_LIGHT, ROOF, ROOF, ROOF_DARK, ROOF_DARK];
  // Each clay piece ends in a rounded lip.
  const lip = [0, 1, 2, 2, 2, 1, 0, 0];
  for (const side of ['left', 'right', 'bottom'] as const) {
    const wall = sideBrush(put, side);
    for (let x = 0; x < SCENARIO_PIXELS; x++) {
      const reach = Math.min(16, x + 1, SCENARIO_PIXELS - x);
      const lane = x % 8;
      for (let y = 0; y < reach; y++) {
        let color = lanes[lane];
        if (lane > 0 && (y === 6 + lip[lane] || y === 11 + lip[lane])) color = ROOF_DARK;
        if (y < 3) color = x % 16 === 0 ? ROOF_SHADE : [ROOF, ROOF_LIGHT, ROOF_DARK][y];
        if (y === 14) color = ROOF_SHADE;
        if (y === 15) color = INK;
        wall(x, y, 1, 1, color);
      }
    }
  }
  // Hip tiles where the slopes meet.
  for (let i = 0; i < 14; i++) {
    const y = SCENARIO_PIXELS - 1 - i;
    const color = i % 5 === 4 ? ROOF_SHADE : ROOF_LIGHT;
    put(i, y, 1, 1, color);
    put(i + 1, y, 1, 1, ROOF_SHADE);
    put(SCENARIO_PIXELS - 1 - i, y, 1, 1, color);
    put(SCENARIO_PIXELS - 2 - i, y, 1, 1, ROOF_SHADE);
  }
}

function paintFacade(put: Brush): void {
  put(0, 0, SCENARIO_PIXELS, 16, PLASTER);
  for (let x = 0; x < SCENARIO_PIXELS; x += 4) {
    put(x, 0, 1, 3, ROOF_DARK);
    put(x + 1, 0, 3, 3, ROOF);
    put(x + 2, 0, 1, 3, ROOF_LIGHT);
    put(x + 1, 3, 2, 1, ROOF_DARK);
  }
  put(0, 4, SCENARIO_PIXELS, 1, PLASTER_SHADE);
  put(0, 13, SCENARIO_PIXELS, 2, SHUTTER);
  put(0, 13, SCENARIO_PIXELS, 1, SHUTTER_LIGHT);
  put(0, 15, SCENARIO_PIXELS, 1, INK);
  const colors = { n: CREAM, b: SHUTTER, s: SHUTTER_LIGHT, k: INK, l: '#f2a71b' };
  for (let tile = 1; tile < 21; tile++) {
    if (tile === 14) continue;
    const isDoor = tile % 5 === 0;
    sprite(put, isDoor ? DOOR : WINDOW, colors, tile * 16 + 2, 5);
  }
}

export const casarao: Scenario = {
  id: 'casarao',
  name: { en: 'Old Manor', 'pt-BR': 'Casarão' },
  snakes: {
    P1: { head: 0x14213f, body: 0x18284a, bodyAlt: 0x14213f, outline: 0x0a1020, eye: 0xfbf6ec },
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
    floor(put, [TILE_TONE, TILE_TONE_ALT]);
    eachCell((px, py, col, row) => {
      // A plain band around the patterned center, like the rugs drawn with cement tiles.
      const ring = Math.min(col, row, 19 - col, 19 - row);
      if (ring === 1) {
        for (let i = 0; i < 8; i++) {
          put(px + 7 - i, py + i, 2 + i * 2, 1, TILE_MOTIF);
          put(px + i, py + 8 + i, 16 - i * 2, 1, TILE_MOTIF);
        }
        for (let i = 0; i < 4; i++) {
          const tone = (col + row) % 2 ? TILE_TONE_ALT : TILE_TONE;
          put(px + 7 - i, py + 4 + i, 2 + i * 2, 1, tone);
          put(px + 4 + i, py + 8 + i, 8 - i * 2, 1, tone);
        }
      }
      if (ring < 2) return;
      put(px + 7, py + 5, 2, 6, TILE_MOTIF);
      put(px + 5, py + 7, 6, 2, TILE_MOTIF);
      // Quarter diamonds: four neighbors form the pattern of a cement tile.
      for (let i = 0; i < 4; i++) {
        put(px, py + i, 4 - i, 1, TILE_MOTIF);
        put(px + 12 + i, py + i, 4 - i, 1, TILE_MOTIF);
        put(px, py + 15 - i, 4 - i, 1, TILE_MOTIF);
        put(px + 12 + i, py + 15 - i, 4 - i, 1, TILE_MOTIF);
      }
    });
    paintFacade(put);
    paintRoof(put);
    const plant = { p: PETAL, P: PETAL_LIGHT, g: LEAF, d: LEAF_DARK };
    for (const [x, y] of [
      [0, 40],
      [0, 50],
      [336, 180],
      [336, 190],
      [96, 340],
      [108, 341],
      [336, 336],
    ]) {
      sprite(put, BOUGAINVILLEA, plant, x, y);
    }
    put(14 * 16 - 1, 4, 18, 11, CREAM);
    put(14 * 16, 5, 16, 10, INK);
    caramelo(put, 14 * 16, 0);
  },
};
