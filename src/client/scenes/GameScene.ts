import Phaser from 'phaser';
import { Snake } from '@client/objects/Snake';
import { Fruit, FRUIT_ASSETS } from '@client/objects/Fruit';
import { ScoreBoard } from '@client/ui/ScoreBoard';
import { byId } from '@client/ui/dom';
import { PlayerId } from '@client/ui/PlayerCard';
import { Direction, FruitType, GameMode } from '@shared/types';
import { SnakePalette } from '@client/scenarios/types';
import { DEFAULT_SETTINGS, MatchSettings, describeMatch, drawBoard, getScenario } from './board';
import {
  INITIAL_SNAKE_P1_X,
  INITIAL_SNAKE_P1_Y,
  INITIAL_SNAKE_P2_X,
  INITIAL_SNAKE_P2_Y,
  INITIAL_SNAKE_LENGTH,
  GAME_SPEEDS,
  FRUITS_COUNT,
  MIN_FRUITS,
  MAX_FRUITS,
  FRUIT_POINTS,
  GOLDEN_FRUIT_POINTS,
  GOLDEN_FRUIT_CHANCE,
  GAME_OVER_DELAY_MS,
} from '@shared/constants';

interface PlayerSnake {
  id: PlayerId;
  snake: Snake;
}

export class GameScene extends Phaser.Scene {
  private snakes: PlayerSnake[] = [];
  private fruits: Fruit[] = [];
  private scoreBoard!: ScoreBoard;
  private tickTimer!: Phaser.Time.TimerEvent;
  private settings: MatchSettings = DEFAULT_SETTINGS;
  private isRunning = false;
  private isPaused = false;

  constructor() {
    super({ key: 'GameScene' });
  }

  preload(): void {
    Object.entries(FRUIT_ASSETS).forEach(([key, path]) => {
      this.load.image(
        `fruit-${key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`,
        path
      );
    });
  }

  init(data: Partial<MatchSettings>): void {
    this.settings = { ...DEFAULT_SETTINGS, ...data };
  }

  create(): void {
    this.snakes = [];
    this.fruits = [];
    this.isPaused = false;
    const scenario = getScenario(this.settings.scenario);
    drawBoard(this, scenario);
    this.createSnakes(scenario.snakes);

    const initialFruits = Math.max(FRUITS_COUNT[this.settings.difficulty], MIN_FRUITS);
    for (let i = 0; i < initialFruits; i++) {
      this.spawnFruit();
    }

    this.scoreBoard = new ScoreBoard(
      this.snakes.map((player) => player.id),
      describeMatch(this.settings),
      () => this.togglePause()
    );
    byId('game').focus({ preventScroll: true });
    this.setupInput();

    this.tickTimer = this.time.addEvent({
      delay: GAME_SPEEDS[this.settings.difficulty],
      callback: this.onTick,
      callbackScope: this,
      loop: true,
    });

    this.isRunning = true;
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.cleanup, this);
  }

  update(): void {}

  private setupInput(): void {
    const kb = this.input.keyboard!;

    kb.on('keydown-W', () => this.queueDirection(Direction.UP));
    kb.on('keydown-S', () => this.queueDirection(Direction.DOWN));
    kb.on('keydown-A', () => this.queueDirection(Direction.LEFT));
    kb.on('keydown-D', () => this.queueDirection(Direction.RIGHT));
    kb.on('keydown-UP', () =>
      this.queueDirection(Direction.UP, this.settings.mode === GameMode.LOCAL ? 'P2' : 'P1')
    );
    kb.on('keydown-DOWN', () =>
      this.queueDirection(Direction.DOWN, this.settings.mode === GameMode.LOCAL ? 'P2' : 'P1')
    );
    kb.on('keydown-LEFT', () =>
      this.queueDirection(Direction.LEFT, this.settings.mode === GameMode.LOCAL ? 'P2' : 'P1')
    );
    kb.on('keydown-RIGHT', () =>
      this.queueDirection(Direction.RIGHT, this.settings.mode === GameMode.LOCAL ? 'P2' : 'P1')
    );
    kb.on('keydown-P', () => this.togglePause());
    // Keeps the arrows from scrolling the page while the snake turns.
    kb.addCapture('UP,DOWN,LEFT,RIGHT');
  }

  private onTick(): void {
    if (!this.isRunning || this.isPaused) return;

    this.snakes.filter((player) => player.snake.isAlive).forEach((player) => player.snake.move());

    this.updateSnakeDeaths();

    if (this.shouldEndGame()) {
      this.endGame();
      return;
    }

    this.checkFruitCollision();
  }

  private checkFruitCollision(): void {
    this.snakes
      .filter((player) => player.snake.isAlive)
      .forEach((player) => {
        const head = player.snake.getHead();
        const index = this.fruits.findIndex((f) => f.x === head.x && f.y === head.y);

        if (index === -1) return;

        const fruit = this.fruits[index];
        const isGolden = fruit.type === FruitType.GOLDEN;

        player.snake.grow(isGolden ? 2 : 1);
        this.scoreBoard.add(player.id, isGolden ? GOLDEN_FRUIT_POINTS : FRUIT_POINTS);

        fruit.destroy();
        this.fruits.splice(index, 1);
        this.spawnFruit();
      });
  }

  private spawnFruit(): void {
    if (this.fruits.length >= MAX_FRUITS) return;
    const occupied = [
      ...this.snakes.flatMap((player) => player.snake.getSegments()),
      ...this.fruits.map((f) => ({ x: f.x, y: f.y })),
    ];
    const pos = Fruit.findFreePosition(occupied);
    if (pos === null) return;
    const type = Math.random() < GOLDEN_FRUIT_CHANCE ? FruitType.GOLDEN : FruitType.APPLE;
    this.fruits.push(new Fruit(this, pos, type));
  }

  private endGame(): void {
    this.isRunning = false;
    this.tickTimer.remove(false);

    const scores = this.scoreBoard.getScores();

    this.time.delayedCall(GAME_OVER_DELAY_MS, () => {
      // Launched on top, so the final board stays visible behind the result.
      this.scene.launch('GameOverScene', {
        scores,
        settings: this.settings,
        winnerId: this.getWinnerId(),
      });
    });
  }

  private queueDirection(direction: Direction, playerId: PlayerId = 'P1'): void {
    if (!this.isRunning || this.isPaused) return;
    const player = this.snakes.find((candidate) => candidate.id === playerId);
    if (!player?.snake.isAlive) return;
    player.snake.setDirection(direction);
  }

  private togglePause(): void {
    if (!this.isRunning) return;

    this.isPaused = !this.isPaused;
    this.scoreBoard.setPaused(this.isPaused);
  }

  private cleanup(): void {
    this.tickTimer?.remove(false);
    this.snakes.forEach((player) => player.snake.destroy());
    this.snakes = [];
    this.fruits.forEach((fruit) => fruit.destroy());
    this.fruits = [];
    this.input.keyboard!.removeCapture('UP,DOWN,LEFT,RIGHT');
  }

  private createSnakes(palettes: Record<PlayerId, SnakePalette>): void {
    this.snakes.push({
      id: 'P1',
      snake: new Snake(
        this,
        INITIAL_SNAKE_P1_X,
        INITIAL_SNAKE_P1_Y,
        INITIAL_SNAKE_LENGTH,
        palettes.P1,
        Direction.RIGHT
      ),
    });

    if (this.settings.mode === GameMode.LOCAL) {
      this.snakes.push({
        id: 'P2',
        snake: new Snake(
          this,
          INITIAL_SNAKE_P2_X,
          INITIAL_SNAKE_P2_Y,
          INITIAL_SNAKE_LENGTH,
          palettes.P2,
          Direction.LEFT
        ),
      });
    }
  }

  private updateSnakeDeaths(): void {
    this.snakes.forEach((player) => {
      if (!player.snake.isAlive) return;

      const hitSelfOrWall = player.snake.checkWallCollision() || player.snake.checkSelfCollision();
      const hitOtherSnake = this.snakes
        .filter((otherPlayer) => otherPlayer.id !== player.id)
        .some((otherPlayer) => player.snake.checkBodyCollision(otherPlayer.snake.getSegments()));

      if (hitSelfOrWall || hitOtherSnake) {
        player.snake.die();
      }
    });
  }

  private shouldEndGame(): boolean {
    if (this.settings.mode === GameMode.SOLO) {
      return !this.snakes[0]?.snake.isAlive;
    }

    return this.snakes.filter((player) => player.snake.isAlive).length <= 1;
  }

  private getWinnerId(): PlayerId | null {
    const alivePlayers = this.snakes.filter((player) => player.snake.isAlive);
    if (this.settings.mode === GameMode.SOLO || alivePlayers.length !== 1) {
      return null;
    }

    return alivePlayers[0].id;
  }
}
