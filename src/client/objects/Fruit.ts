import Phaser from 'phaser';
import { FruitType } from '@shared/types';
import { TILE_SIZE, GRID_WIDTH, GRID_HEIGHT, FRUIT_COLORS } from '@shared/constants';
import appleUrl from '../../../public/assets/sprites/fruits/apple.png';
import bananaUrl from '../../../public/assets/sprites/fruits/banana.png';
import cherryUrl from '../../../public/assets/sprites/fruits/cherry.png';
import lemonUrl from '../../../public/assets/sprites/fruits/lemon.png';
import orangeUrl from '../../../public/assets/sprites/fruits/orange.png';
import peachUrl from '../../../public/assets/sprites/fruits/peach.png';
import pearUrl from '../../../public/assets/sprites/fruits/pear.png';
import purpleGrapeUrl from '../../../public/assets/sprites/fruits/purple-grape.png';
import redGrapeUrl from '../../../public/assets/sprites/fruits/red-grape.png';
import strawberryUrl from '../../../public/assets/sprites/fruits/strawberry.png';
import watermelonUrl from '../../../public/assets/sprites/fruits/watermelon.png';
import yellowLemonUrl from '../../../public/assets/sprites/fruits/yellow-lemon.png';

interface GridPosition {
  x: number;
  y: number;
}

export const FRUIT_ASSETS: Record<string, string> = {
  apple: appleUrl,
  banana: bananaUrl,
  cherry: cherryUrl,
  lemon: lemonUrl,
  orange: orangeUrl,
  peach: peachUrl,
  pear: pearUrl,
  purpleGrape: purpleGrapeUrl,
  redGrape: redGrapeUrl,
  strawberry: strawberryUrl,
  watermelon: watermelonUrl,
  yellowLemon: yellowLemonUrl,
};

const NORMAL_FRUIT_KEYS = [
  'fruit-apple',
  'fruit-banana',
  'fruit-cherry',
  'fruit-lemon',
  'fruit-orange',
  'fruit-peach',
  'fruit-pear',
  'fruit-purple-grape',
  'fruit-red-grape',
  'fruit-strawberry',
  'fruit-watermelon',
];

const GOLDEN_FRUIT_KEYS = ['fruit-yellow-lemon', 'fruit-banana', 'fruit-orange'];

// Shared by every golden fruit, so it is drawn only once.
const HALO_KEY = 'golden-halo';
// Half widths of a 16x16 pixel art disc, from its top row to the middle one.
const DISC_ROWS = [3, 5, 6, 7, 7, 8, 8, 8];
const HALO_INK = 0x4f2a20;
const HALO_LIGHT = 0xfff4dc;

export class Fruit {
  readonly x: number;
  readonly y: number;
  readonly type: FruitType;
  private sprite: Phaser.GameObjects.Image;
  private halo?: Phaser.GameObjects.Image;

  // Reservoir sampling: O(n) time, O(1) extra space, uniform distribution.
  static findFreePosition(occupied: GridPosition[]): GridPosition | null {
    const occupiedSet = new Set(occupied.map((pos) => `${pos.x},${pos.y}`));
    let chosen: GridPosition | null = null;
    let count = 0;

    for (let x = 0; x < GRID_WIDTH; x++) {
      for (let y = 0; y < GRID_HEIGHT; y++) {
        if (!occupiedSet.has(`${x},${y}`)) {
          count++;
          if (Math.random() < 1 / count) {
            chosen = { x, y };
          }
        }
      }
    }

    return chosen;
  }

  constructor(scene: Phaser.Scene, pos: GridPosition, type: FruitType = FruitType.APPLE) {
    this.type = type;
    this.x = pos.x;
    this.y = pos.y;
    const centerX = this.x * TILE_SIZE + TILE_SIZE / 2;
    const centerY = this.y * TILE_SIZE + TILE_SIZE / 2;
    const isGolden = type === FruitType.GOLDEN;
    if (isGolden) {
      this.createHaloTexture(scene);
      this.halo = scene.add.image(centerX, centerY, HALO_KEY);
    }
    const size = TILE_SIZE - (isGolden ? 10 : 4);
    this.sprite = scene.add
      .image(centerX, centerY, this.pickSpriteKey(type))
      .setDisplaySize(size, size)
      .setOrigin(0.5);
  }

  destroy(): void {
    this.sprite.destroy();
    this.halo?.destroy();
  }

  /** A coin behind the fruit: dark rim, gold ring and light center, readable on any floor. */
  private createHaloTexture(scene: Phaser.Scene): void {
    if (scene.textures.exists(HALO_KEY)) return;
    const pixel = TILE_SIZE / 16;
    const graphics = scene.make.graphics({}, false);
    [HALO_INK, FRUIT_COLORS[FruitType.GOLDEN], HALO_LIGHT].forEach((color, ring) => {
      graphics.fillStyle(color);
      // Each ring is the same disc, one or two pixels smaller.
      const inset = [0, 1, 3][ring];
      DISC_ROWS.slice(0, 8 - inset).forEach((halfWidth, row) => {
        const half = Math.min(halfWidth, 8 - inset);
        const y = row + inset;
        graphics.fillRect((8 - half) * pixel, y * pixel, half * 2 * pixel, pixel);
        graphics.fillRect((8 - half) * pixel, (15 - y) * pixel, half * 2 * pixel, pixel);
      });
    });
    graphics.generateTexture(HALO_KEY, TILE_SIZE, TILE_SIZE);
    graphics.destroy();
  }

  private pickSpriteKey(type: FruitType): string {
    const keys = type === FruitType.GOLDEN ? GOLDEN_FRUIT_KEYS : NORMAL_FRUIT_KEYS;
    return Phaser.Utils.Array.GetRandom(keys);
  }
}
