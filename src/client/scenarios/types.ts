export type ScenarioId = 'iracema' | 'casarao' | 'carnaubal' | 'lan-house';

// Colors are 0xRRGGBB, the format Phaser expects.
export interface SnakePalette {
  head: number;
  body: number;
  bodyAlt: number;
  outline: number;
  eye: number;
  // Ring around the eye, for heads too light for it to show.
  eyeSocket?: number;
}

export interface Scenario {
  id: ScenarioId;
  name: { en: string; 'pt-BR': string };
  snakes: { P1: SnakePalette; P2: SnakePalette };
  // Paints the whole SCENARIO_PIXELS x SCENARIO_PIXELS picture: wall ring and floor.
  paint(ctx: CanvasRenderingContext2D): void;
}
