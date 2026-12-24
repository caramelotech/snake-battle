import Phaser from 'phaser';
import { Direction } from '@shared/types';
import { TILE_SIZE, GRID_WIDTH, GRID_HEIGHT, OPPOSITE_DIRECTION } from '@shared/constants';
import { SnakePalette } from '@client/scenarios/types';

interface SegmentPosition {
  x: number;
  y: number;
}

// Scenarios are painted with 16 px tiles, so one art pixel is 2 px on the board.
const ART_PIXEL = TILE_SIZE / 16;

const STEP: Record<Direction, SegmentPosition> = {
  [Direction.UP]: { x: 0, y: -1 },
  [Direction.DOWN]: { x: 0, y: 1 },
  [Direction.LEFT]: { x: -1, y: 0 },
  [Direction.RIGHT]: { x: 1, y: 0 },
};

export class Snake {
  private segments: SegmentPosition[];
  private direction: Direction;
  // Two-slot FIFO buffer: lets players pre-queue one turn ahead without
  // allowing unbounded growth from rapid key presses.
  private directionQueue: Direction[] = [];
  private readonly palette: SnakePalette;
  private readonly graphics: Phaser.GameObjects.Graphics;
  private growPending = 0;
  isAlive = true;

  constructor(
    scene: Phaser.Scene,
    startX: number,
    startY: number,
    length: number,
    palette: SnakePalette,
    initialDirection: Direction = Direction.RIGHT
  ) {
    this.palette = palette;
    this.graphics = scene.add.graphics();
    this.direction = initialDirection;
    this.segments = [];
    for (let i = 0; i < length; i++) {
      this.segments.push(this.getInitialSegment(startX, startY, i));
    }
    this.draw();
  }

  setDirection(direction: Direction): void {
    const lastQueued = this.directionQueue[this.directionQueue.length - 1] ?? this.direction;
    if (
      direction !== OPPOSITE_DIRECTION[lastQueued] &&
      direction !== lastQueued &&
      this.directionQueue.length < 2
    ) {
      this.directionQueue.push(direction);
    }
  }

  move(): void {
    if (this.directionQueue.length > 0) {
      const next = this.directionQueue.shift()!;
      // Re-validate: current direction may differ if a previous move changed it
      if (next !== OPPOSITE_DIRECTION[this.direction]) {
        this.direction = next;
      }
    }

    const head = this.segments[0];
    const step = STEP[this.direction];
    this.segments.unshift({ x: head.x + step.x, y: head.y + step.y });
    if (this.growPending > 0) {
      this.growPending--;
    } else {
      this.segments.pop();
    }
    this.draw();
  }

  /** Fades the snake so players can see who crashed. */
  die(): void {
    this.isAlive = false;
    this.graphics.setAlpha(0.45);
  }

  grow(amount = 1): void {
    this.growPending += amount;
  }

  getHead(): SegmentPosition {
    return this.segments[0];
  }

  getSegments(): SegmentPosition[] {
    return [...this.segments];
  }

  checkWallCollision(): boolean {
    const { x, y } = this.segments[0];
    return x < 0 || x >= GRID_WIDTH || y < 0 || y >= GRID_HEIGHT;
  }

  checkSelfCollision(): boolean {
    const head = this.segments[0];
    return this.segments.slice(1).some((seg) => seg.x === head.x && seg.y === head.y);
  }

  checkBodyCollision(otherSegments: { x: number; y: number }[]): boolean {
    const head = this.segments[0];
    return otherSegments.some((seg) => seg.x === head.x && seg.y === head.y);
  }

  destroy(): void {
    this.graphics.destroy();
  }

  private draw(): void {
    const { head, body, bodyAlt, outline } = this.palette;
    this.graphics.clear();
    // The outline goes first so that joined segments have no line between them.
    this.segments.forEach((_, i) => this.drawSegment(i, 1, outline));
    this.segments.forEach((segment, i) => {
      this.drawSegment(i, 2, i === 0 ? head : body);
      if (i % 2 === 1) this.fill(segment, 5, 5, 6, 6, bodyAlt);
    });
    this.drawEyes();
  }

  /** Fills a segment up to the tile edge where it joins a neighbour, inset elsewhere. */
  private drawSegment(index: number, inset: number, color: number): void {
    const segment = this.segments[index];
    const joins = (dx: number, dy: number): boolean =>
      [this.segments[index - 1], this.segments[index + 1]].some(
        (other) => other && other.x === segment.x + dx && other.y === segment.y + dy
      );
    // Two crossed bars: a corner is cut only when both of its sides are free.
    const bar = (cutX: number, cutY: number): void => {
      const left = joins(-1, 0) ? 0 : inset + cutX;
      const top = joins(0, -1) ? 0 : inset + cutY;
      const right = joins(1, 0) ? 16 : 16 - inset - cutX;
      const bottom = joins(0, 1) ? 16 : 16 - inset - cutY;
      this.fill(segment, left, top, right - left, bottom - top, color);
    };
    bar(0, 1);
    bar(1, 0);
  }

  private drawEyes(): void {
    const { x, y } = STEP[this.direction];
    const { eye, eyeSocket, outline } = this.palette;
    [-1, 1].forEach((side) => {
      const eyeX = 6 + x * 2 + y * side * 3;
      const eyeY = 6 + y * 2 + x * side * 3;
      if (eyeSocket !== undefined) {
        this.fill(this.segments[0], eyeX - 1, eyeY - 1, 6, 6, eyeSocket);
      }
      this.fill(this.segments[0], eyeX, eyeY, 4, 4, eye);
      this.fill(this.segments[0], eyeX + 1 + x, eyeY + 1 + y, 2, 2, outline);
    });
  }

  private fill(
    segment: SegmentPosition,
    x: number,
    y: number,
    width: number,
    height: number,
    color: number
  ): void {
    this.graphics
      .fillStyle(color)
      .fillRect(
        segment.x * TILE_SIZE + x * ART_PIXEL,
        segment.y * TILE_SIZE + y * ART_PIXEL,
        width * ART_PIXEL,
        height * ART_PIXEL
      );
  }

  private getInitialSegment(startX: number, startY: number, index: number): SegmentPosition {
    const step = STEP[this.direction];
    return { x: startX - step.x * index, y: startY - step.y * index };
  }
}
