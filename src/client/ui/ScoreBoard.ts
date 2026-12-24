import { t } from '@client/i18n';
import { byId, el, showPanel } from './dom';
import { PlayerCard, PlayerId } from './PlayerCard';

export class ScoreBoard {
  private readonly scores: Record<string, number> = {};
  private readonly cards = new Map<string, PlayerCard>();
  private readonly pauseLabel = el('span', {}, t('pause'));

  constructor(players: PlayerId[], matchSummary: string, onPause: () => void) {
    players.forEach((id) => {
      const arrows = t('arrowKeys');
      const soloKeys = ['WASD', arrows];
      const keys = players.length === 1 ? soloKeys : [id === 'P1' ? 'WASD' : arrows];
      this.scores[id] = 0;
      this.cards.set(id, new PlayerCard(id, 0, keys));
    });

    showPanel(
      'game',
      el('p', { className: 'match' }, matchSummary),
      el('div', { className: 'players' }, ...[...this.cards.values()].map((card) => card.node)),
      el(
        'button',
        { type: 'button', className: 'button button-quiet', onclick: onPause },
        this.pauseLabel,
        el('kbd', {}, 'P')
      )
    );
  }

  add(playerId: string, points: number): void {
    if (points <= 0) return;
    this.scores[playerId] += points;
    this.cards.get(playerId)?.setScore(this.scores[playerId]);
  }

  setPaused(isPaused: boolean): void {
    this.pauseLabel.textContent = t(isPaused ? 'resume' : 'pause');
    byId('board-message').textContent = isPaused ? t('paused') : '';
  }

  getScore(playerId: string): number {
    return this.scores[playerId] ?? 0;
  }

  getScores(): Record<string, number> {
    return { ...this.scores };
  }
}
