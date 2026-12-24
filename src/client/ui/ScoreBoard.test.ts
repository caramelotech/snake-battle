import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ScoreBoard } from './ScoreBoard';

const text = (selector: string): string[] =>
  [...document.querySelectorAll(selector)].map((node) => node.textContent ?? '');

describe('ScoreBoard', () => {
  beforeEach(() => {
    document.body.innerHTML = '<p id="board-message"></p><section id="panel"></section>';
  });

  it('shows each player score and ignores non-positive points', () => {
    const board = new ScoreBoard(['P1', 'P2'], 'Solo', vi.fn());
    board.add('P2', 10);
    board.add('P2', 20);
    board.add('P1', 0);
    expect(text('.player-score')).toEqual(['0', '30']);
    expect(board.getScores()).toEqual({ P1: 0, P2: 30 });
  });

  it('shows the pause message on the board and clears it on resume', () => {
    const board = new ScoreBoard(['P1'], 'Solo', vi.fn());
    board.setPaused(true);
    expect(text('#board-message')).toEqual(['Paused']);
    expect(text('button span')).toEqual(['Resume']);
    board.setPaused(false);
    expect(text('#board-message')).toEqual(['']);
  });

  it('calls the pause handler from the button', () => {
    const onPause = vi.fn();
    new ScoreBoard(['P1'], 'Solo', onPause);
    document.querySelector('button')!.click();
    expect(onPause).toHaveBeenCalledOnce();
  });
});
