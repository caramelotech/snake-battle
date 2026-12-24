import Phaser from 'phaser';
import { DifficultyLevel, Direction, GameMode } from '@shared/types';
import {
  INITIAL_SNAKE_P1_X,
  INITIAL_SNAKE_P1_Y,
  INITIAL_SNAKE_P2_X,
  INITIAL_SNAKE_P2_Y,
  INITIAL_SNAKE_LENGTH,
} from '@shared/constants';
import { Locale, cycleLocale, getLocale, setLocale, t } from '@client/i18n';
import { Snake } from '@client/objects/Snake';
import { MenuPanel } from '@client/ui/MenuPanel';
import { byId, el } from '@client/ui/dom';
import { setupThemeButton } from '@client/ui/theme';
import { DEFAULT_SETTINGS, MatchSettings, drawBoard, getScenario } from './board';

const DIFFICULTIES = Object.values(DifficultyLevel);
const GAME_MODES = Object.values(GameMode);

export function cycleDifficultyIndex(current: number, delta: number, total: number): number {
  return (current + delta + total) % total;
}

export class MenuScene extends Phaser.Scene {
  // Kept between visits: Phaser reuses the scene instance.
  private settings: MatchSettings = { ...DEFAULT_SETTINGS };
  private panel!: MenuPanel;

  constructor() {
    super({ key: 'MenuScene' });
  }

  create(): void {
    this.drawPreview();
    this.createPanel();
    this.panel.moveFocus(0);
    this.setupInput();
  }

  /** Shows the board as the match will start. */
  private drawPreview(): void {
    this.children.removeAll(true);
    const scenario = getScenario(this.settings.scenario);
    drawBoard(this, scenario);

    const { P1, P2 } = scenario.snakes;
    const length = INITIAL_SNAKE_LENGTH;
    new Snake(this, INITIAL_SNAKE_P1_X, INITIAL_SNAKE_P1_Y, length, P1, Direction.RIGHT);
    if (this.settings.mode === GameMode.LOCAL) {
      new Snake(this, INITIAL_SNAKE_P2_X, INITIAL_SNAKE_P2_Y, length, P2, Direction.LEFT);
    }
  }

  private createPanel(): void {
    setupThemeButton();
    byId('game').setAttribute('aria-label', t('boardLabel'));
    byId('signature').replaceChildren(
      el('a', { href: 'https://caramelotech.com.br' }, t('signature'))
    );
    this.panel = new MenuPanel(this.settings, {
      onMode: (mode) => {
        this.settings.mode = mode;
        this.drawPreview();
      },
      onDifficulty: (difficulty) => {
        this.settings.difficulty = difficulty;
      },
      onScenario: (scenario) => {
        this.settings.scenario = scenario;
        this.drawPreview();
      },
      onLocale: (locale) => this.changeLanguage(locale),
      onStart: () => this.startMatch(),
    });
  }

  private setupInput(): void {
    const kb = this.input.keyboard!;
    const start = (event: KeyboardEvent): void => {
      // A focused button already answers to Space and Enter.
      if (event.target instanceof HTMLButtonElement) return;
      event.preventDefault();
      this.startMatch();
    };
    const moveFocus = (event: KeyboardEvent, delta: number): void => {
      event.preventDefault();
      this.panel.moveFocus(delta);
    };

    kb.on('keydown-SPACE', start);
    kb.on('keydown-ENTER', start);
    // Left and right are native to the focused radio group.
    kb.on('keydown-UP', (event: KeyboardEvent) => moveFocus(event, -1));
    kb.on('keydown-DOWN', (event: KeyboardEvent) => moveFocus(event, 1));
    kb.on('keydown-Q', () => this.changeDifficulty(-1));
    kb.on('keydown-E', () => this.changeDifficulty(1));
    kb.on('keydown-A', () => this.changeMode(-1));
    kb.on('keydown-D', () => this.changeMode(1));
    kb.on('keydown-L', () => {
      cycleLocale();
      this.changeLanguage(getLocale());
    });
  }

  private startMatch(): void {
    this.scene.start('GameScene', { ...this.settings });
  }

  private changeDifficulty(delta: number): void {
    const index = DIFFICULTIES.indexOf(this.settings.difficulty);
    const next = cycleDifficultyIndex(index, delta, DIFFICULTIES.length);
    this.panel.select('difficulty', DIFFICULTIES[next]);
  }

  private changeMode(delta: number): void {
    const index = GAME_MODES.indexOf(this.settings.mode);
    const next = cycleDifficultyIndex(index, delta, GAME_MODES.length);
    this.panel.select('mode', GAME_MODES[next]);
  }

  private changeLanguage(locale: Locale): void {
    setLocale(locale);
    this.createPanel();
    this.panel.focusLanguage();
  }
}
