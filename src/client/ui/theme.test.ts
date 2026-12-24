import { afterEach, describe, expect, it, vi } from 'vitest';
import { toggleTheme } from './theme';

const root = document.documentElement;

describe('toggleTheme', () => {
  afterEach(() => {
    delete root.dataset.tema;
    vi.unstubAllGlobals();
  });

  it('starts from the system theme, then alternates and remembers the choice', () => {
    const setItem = vi.fn();
    // Stubbed because recent Node versions hide the jsdom localStorage.
    vi.stubGlobal('localStorage', { setItem });
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    toggleTheme();
    expect(root.dataset.tema).toBe('claro');
    toggleTheme();
    expect(root.dataset.tema).toBe('escuro');
    expect(setItem).toHaveBeenLastCalledWith('ct-tema', 'escuro');
  });
});
