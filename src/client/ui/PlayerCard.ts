import { t } from '@client/i18n';
import { el } from './dom';

export type PlayerId = 'P1' | 'P2';

/** One player's color, name and score, used during the match and in the result. */
export class PlayerCard {
  readonly node: HTMLElement;
  private readonly scoreText: HTMLElement;

  constructor(id: PlayerId, score: number, keys: string[] = []) {
    this.scoreText = el('span', { className: 'player-score' }, String(score));
    this.scoreText.setAttribute('aria-label', `${t('score')}: ${score}`);

    const name = el('span', { className: 'player-name' }, t(id === 'P1' ? 'player1' : 'player2'));
    if (keys.length > 0) {
      const parts = keys.flatMap((key, i) => [...(i > 0 ? [t('or')] : []), el('kbd', {}, key)]);
      name.append(el('span', { className: 'keys' }, ...parts));
    }

    this.node = el(
      'div',
      { className: `player player-${id.toLowerCase()}` },
      el('span', { className: 'player-color' }),
      name,
      this.scoreText
    );
  }

  setScore(score: number): void {
    this.scoreText.textContent = String(score);
    this.scoreText.setAttribute('aria-label', `${t('score')}: ${score}`);
  }
}
