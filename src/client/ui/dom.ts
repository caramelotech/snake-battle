export type ScreenName = 'menu' | 'game' | 'result';

export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Partial<HTMLElementTagNameMap[K]> = {},
  ...children: (Node | string)[]
): HTMLElementTagNameMap[K] {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

export function byId(id: string): HTMLElement {
  const node = document.getElementById(id);
  if (!node) throw new Error(`Missing #${id} in index.html`);
  return node;
}

/** Replaces the side panel content and tells the stylesheet which screen is on. */
export function showPanel(screen: ScreenName, ...children: Node[]): void {
  document.body.dataset.screen = screen;
  byId('panel').replaceChildren(...children);
}
