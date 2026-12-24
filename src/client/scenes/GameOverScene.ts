import Phaser from 'phaser';
import { ResultPanel } from '@client/ui/ResultPanel';
import { MatchSettings, describeMatch } from './board';

interface GameOverData {
  scores: Record<string, number>;
  settings: MatchSettings;
  winnerId: string | null;
}

export class GameOverScene extends Phaser.Scene {
  private gameOverData!: GameOverData;

  constructor() {
    super({ key: 'GameOverScene' });
  }

  init(data: GameOverData): void {
    this.gameOverData = data;
  }

  create(): void {
    const { scores, settings, winnerId } = this.gameOverData;
    const playAgain = (): void => {
      this.scene.start('GameScene', settings);
    };
    const openMenu = (): void => {
      this.scene.stop('GameScene');
      this.scene.start('MenuScene');
    };

    new ResultPanel(
      { scores, mode: settings.mode, winnerId, matchSummary: describeMatch(settings) },
      playAgain,
      openMenu
    );

    const kb = this.input.keyboard!;
    kb.on('keydown-SPACE', (event: KeyboardEvent) => {
      // A focused button already answers to Space.
      if (!(event.target instanceof HTMLButtonElement)) playAgain();
    });
    kb.once('keydown-ESC', openMenu);
  }
}
