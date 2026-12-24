import { carnaubal } from './carnaubal';
import { casarao } from './casarao';
import { iracema } from './iracema';
import { lanHouse } from './lanHouse';
import { Scenario } from './types';

export { SCENARIO_PIXELS } from './pixels';
export type { Scenario, ScenarioId, SnakePalette } from './types';

// The first one is the default.
export const SCENARIOS: readonly Scenario[] = [iracema, casarao, carnaubal, lanHouse];
