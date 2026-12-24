export type Locale = 'en' | 'pt-BR';

export interface Translations {
  boardLabel: string;
  signature: string;
  toggleTheme: string;
  modeLabel: string;
  soloMode: string;
  localMode: string;
  difficultyLabel: string;
  easy: string;
  normal: string;
  hard: string;
  insane: string;
  scenarioLabel: string;
  langLabel: string;
  start: string;
  spaceKey: string;
  arrowKeys: string;
  or: string;
  pause: string;
  resume: string;
  paused: string;
  gameOver: string;
  score: string;
  playAgain: string;
  mainMenu: string;
  player1: string;
  player2: string;
  player1Wins: string;
  player2Wins: string;
  draw: string;
}

export type TranslationKey = keyof Translations;
