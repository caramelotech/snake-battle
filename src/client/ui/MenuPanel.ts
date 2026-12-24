import { DifficultyLevel, GameMode } from '@shared/types';
import { SCENARIOS } from '@client/scenarios';
import { ScenarioId } from '@client/scenarios/types';
import { LOCALES, Locale, getLocale, t, tDifficulty, tGameMode } from '@client/i18n';
import { byId, el, showPanel } from './dom';

export interface MenuSettings {
  mode: GameMode;
  difficulty: DifficultyLevel;
  scenario: ScenarioId;
}

export interface MenuHandlers {
  onMode(mode: GameMode): void;
  onDifficulty(difficulty: DifficultyLevel): void;
  onScenario(scenario: ScenarioId): void;
  onLocale(locale: Locale): void;
  onStart(): void;
}

interface Option<T extends string> {
  value: T;
  label: string;
  picture?: HTMLCanvasElement;
}

// Smaller than the painting on purpose: shows its top left corner at full detail.
const THUMBNAIL_PIXELS = 80;

const LOCALE_NAMES: Record<Locale, string> = { en: 'English', 'pt-BR': 'Português' };

export class MenuPanel {
  private readonly groups: HTMLElement[];

  constructor(settings: MenuSettings, handlers: MenuHandlers) {
    const mode = this.createGroup(
      'mode',
      t('modeLabel'),
      Object.values(GameMode).map((value) => ({ value, label: tGameMode(value) })),
      settings.mode,
      handlers.onMode
    );
    const difficulty = this.createGroup(
      'difficulty',
      t('difficultyLabel'),
      Object.values(DifficultyLevel).map((value) => ({ value, label: tDifficulty(value) })),
      settings.difficulty,
      handlers.onDifficulty
    );
    const scenario = this.createGroup(
      'scenario',
      t('scenarioLabel'),
      SCENARIOS.map(({ id, name, paint }) => {
        const picture = el('canvas', {
          className: 'option-picture',
          width: THUMBNAIL_PIXELS,
          height: THUMBNAIL_PIXELS,
        });
        paint(picture.getContext('2d')!);
        return { value: id, label: name[getLocale()], picture };
      }),
      settings.scenario,
      handlers.onScenario
    );
    const language = this.createGroup(
      'language',
      t('langLabel'),
      LOCALES.map((value) => ({ value, label: LOCALE_NAMES[value] })),
      getLocale(),
      handlers.onLocale
    );
    const start = el(
      'button',
      { type: 'button', className: 'button button-primary', onclick: handlers.onStart },
      t('start'),
      el('kbd', {}, t('spaceKey'))
    );

    this.groups = [mode, difficulty, scenario, language];
    showPanel('menu', mode, difficulty, scenario, start, language);
  }

  /** Reflects a change made with a keyboard shortcut. */
  select(group: 'mode' | 'difficulty' | 'scenario', value: string): void {
    byId('panel').querySelector<HTMLInputElement>(`[name="${group}"][value="${value}"]`)?.click();
  }

  focusLanguage(): void {
    this.focusGroup(this.groups.length - 1);
  }

  /** Moves the focus between groups, from the first one when nothing is focused. */
  moveFocus(delta: number): void {
    const current = this.groups.findIndex((group) => group.contains(document.activeElement));
    const total = this.groups.length;
    this.focusGroup(current === -1 ? 0 : (current + delta + total) % total);
  }

  private focusGroup(index: number): void {
    this.groups[index].querySelector<HTMLInputElement>('input:checked')?.focus();
  }

  private createGroup<T extends string>(
    name: string,
    label: string,
    options: Option<T>[],
    selected: T,
    onChange: (value: T) => void
  ): HTMLElement {
    const hasPictures = options.some((option) => option.picture);
    const labelOf = (value: T): string => options.find((o) => o.value === value)?.label ?? '';
    // Pictures have no visible text, so the group shows the name of the chosen one.
    const chosen = el('span', { className: 'choice-value' }, hasPictures ? labelOf(selected) : '');

    const items = options.map(({ value, label: text, picture }) => {
      const input = el('input', { type: 'radio', name, value, checked: value === selected });
      input.setAttribute('aria-label', text);
      input.addEventListener('change', () => {
        if (hasPictures) chosen.textContent = text;
        onChange(value);
      });
      return el(
        'label',
        { className: 'option', title: picture ? text : '' },
        input,
        picture ?? el('span', { className: 'option-label' }, text)
      );
    });

    const labelId = `${name}-label`;
    const group = el(
      'div',
      { className: 'choice' },
      el(
        'div',
        { className: 'choice-head' },
        el('span', { className: 'choice-label', id: labelId }, label),
        chosen
      ),
      el(
        'div',
        { className: hasPictures ? 'choice-options choice-pictures' : 'choice-options' },
        ...items
      )
    );
    group.setAttribute('role', 'radiogroup');
    group.setAttribute('aria-labelledby', labelId);
    return group;
  }
}
