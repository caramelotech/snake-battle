import { GameMode } from '@shared/types';
import { t } from '@client/i18n';
import mascotUrl from '../../../public/assets/brand/caramelo-pixel.svg';
import { el, showPanel } from './dom';
import { PlayerCard, PlayerId } from './PlayerCard';

interface Result {
  scores: Record<string, number>;
  mode: GameMode;
  winnerId: string | null;
  matchSummary: string;
}

export class ResultPanel {
  constructor(result: Result, onPlayAgain: () => void, onMenu: () => void) {
    const players: PlayerId[] = result.mode === GameMode.SOLO ? ['P1'] : ['P1', 'P2'];
    const playAgain = el(
      'button',
      { type: 'button', className: 'button button-primary', onclick: onPlayAgain },
      t('playAgain'),
      el('kbd', {}, t('spaceKey'))
    );
    const title = el('h2', {}, this.formatTitle(result));
    title.setAttribute('role', 'status');

    showPanel(
      'result',
      el('div', { className: 'result-head' }, el('img', { src: mascotUrl, alt: '' }), title),
      el(
        'div',
        { className: 'players' },
        ...players.map((id) => new PlayerCard(id, result.scores[id] ?? 0).node)
      ),
      el('p', { className: 'match' }, result.matchSummary),
      el(
        'div',
        { className: 'actions' },
        playAgain,
        el(
          'button',
          { type: 'button', className: 'button button-quiet', onclick: onMenu },
          t('mainMenu'),
          el('kbd', {}, 'Esc')
        )
      )
    );
    playAgain.focus({ preventScroll: true });
  }

  private formatTitle({ mode, winnerId }: Result): string {
    if (mode === GameMode.SOLO) return t('gameOver');
    if (winnerId === null) return t('draw');
    return t(winnerId === 'P1' ? 'player1Wins' : 'player2Wins');
  }
}
