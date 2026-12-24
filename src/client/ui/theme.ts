import { t } from '@client/i18n';
import { byId } from './dom';

// The attribute, its values and the storage key are the ones in the brand manual.
const STORAGE_KEY = 'ct-tema';

/** The system preference applies until the player picks a theme. */
export function toggleTheme(): void {
  const root = document.documentElement;
  const isDark = root.dataset.tema
    ? root.dataset.tema === 'escuro'
    : matchMedia('(prefers-color-scheme: dark)').matches;
  root.dataset.tema = isDark ? 'claro' : 'escuro';
  try {
    localStorage.setItem(STORAGE_KEY, root.dataset.tema);
  } catch {
    // Storage may be blocked: the theme still applies to this visit.
  }
}

/** Runs again when the language changes, to translate the label. */
export function setupThemeButton(): void {
  const button = byId('theme') as HTMLButtonElement;
  button.ariaLabel = t('toggleTheme');
  button.title = t('toggleTheme');
  button.onclick = toggleTheme;
}
