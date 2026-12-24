import Phaser from 'phaser';
import { phaserConfig } from '@client/config';
import { MenuScene } from '@client/scenes/MenuScene';
import { GameScene } from '@client/scenes/GameScene';
import { GameOverScene } from '@client/scenes/GameOverScene';

new Phaser.Game({ ...phaserConfig, scene: [MenuScene, GameScene, GameOverScene] });
