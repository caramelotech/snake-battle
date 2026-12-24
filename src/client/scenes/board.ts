import Phaser from 'phaser';
import { DifficultyLevel, GameMode } from '@shared/types';
import { CANVAS_WIDTH, CANVAS_HEIGHT, WALL_SIZE } from '@shared/constants';
import { SCENARIOS, SCENARIO_PIXELS } from '@client/scenarios';
import { Scenario, ScenarioId } from '@client/scenarios/types';
import { getLocale, tDifficulty, tGameMode } from '@client/i18n';

export interface MatchSettings {
  difficulty: DifficultyLevel;
  mode: GameMode;
  scenario: ScenarioId;
}

export const DEFAULT_SETTINGS: MatchSettings = {
  difficulty: DifficultyLevel.NORMAL,
  mode: GameMode.SOLO,
  scenario: SCENARIOS[0].id,
};

export function getScenario(id: ScenarioId): Scenario {
  return SCENARIOS.find((scenario) => scenario.id === id) ?? SCENARIOS[0];
}

export function describeMatch({ difficulty, mode, scenario }: MatchSettings): string {
  return [tGameMode(mode), tDifficulty(difficulty), getScenario(scenario).name[getLocale()]].join(
    ', '
  );
}

/** Paints the scenario behind the grid and gives its snake colors to the interface. */
export function drawBoard(scene: Phaser.Scene, scenario: Scenario): void {
  const key = `scenario-${scenario.id}`;
  if (!scene.textures.exists(key)) {
    const texture = scene.textures.createCanvas(key, SCENARIO_PIXELS, SCENARIO_PIXELS)!;
    scenario.paint(texture.getContext());
    texture.refresh();
  }
  scene.add
    .image(-WALL_SIZE, -WALL_SIZE, key)
    .setOrigin(0)
    .setDisplaySize(CANVAS_WIDTH, CANVAS_HEIGHT);
  // Grid cell (0, 0) is world (0, 0), so the wall ring sits at negative positions.
  scene.cameras.main.setScroll(-WALL_SIZE, -WALL_SIZE);

  const { P1, P2 } = scenario.snakes;
  setColorToken('--sb-p1', P1.body);
  setColorToken('--sb-p1-outline', P1.outline);
  setColorToken('--sb-p2', P2.body);
  setColorToken('--sb-p2-outline', P2.outline);
}

function setColorToken(name: string, color: number): void {
  document.documentElement.style.setProperty(name, `#${color.toString(16).padStart(6, '0')}`);
}
