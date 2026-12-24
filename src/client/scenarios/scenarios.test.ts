import { describe, expect, it } from 'vitest';
import { SCENARIO_PIXELS, SCENARIOS, Scenario } from './index';

const TILE = 16;

// jsdom has no canvas, so this records the pixels that a scenario really paints.
function paintedPixels(scenario: Scenario): (string | undefined)[] {
  const pixels = new Array<string | undefined>(SCENARIO_PIXELS ** 2);
  const ctx = {
    fillStyle: '',
    fillRect(x: number, y: number, w: number, h: number) {
      if (![x, y, w, h].every(Number.isInteger)) throw new Error('Blurry pixel: use integers');
      for (let py = Math.max(y, 0); py < Math.min(y + h, SCENARIO_PIXELS); py++) {
        for (let px = Math.max(x, 0); px < Math.min(x + w, SCENARIO_PIXELS); px++) {
          pixels[py * SCENARIO_PIXELS + px] = this.fillStyle;
        }
      }
    },
  };
  scenario.paint(ctx as unknown as CanvasRenderingContext2D);
  return pixels;
}

function floorTones(pixels: (string | undefined)[]): number[] {
  const isFloor = (n: number) => n >= TILE && n < SCENARIO_PIXELS - TILE;
  const tones = pixels.filter(
    (_, i) => isFloor(i % SCENARIO_PIXELS) && isFloor(Math.floor(i / SCENARIO_PIXELS))
  );
  return [...new Set(tones)].map((tone) => parseInt(tone!.slice(1), 16));
}

// WCAG 2 relative luminance and contrast ratio.
function luminance(color: number): number {
  const [r, g, b] = [color >> 16, (color >> 8) & 255, color & 255].map((channel) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: number, b: number): number {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (high + 0.05) / (low + 0.05);
}

describe('scenarios', () => {
  it('have unique ids', () => {
    expect(new Set(SCENARIOS.map(({ id }) => id)).size).toBe(SCENARIOS.length);
  });

  describe.each(SCENARIOS.map((scenario) => [scenario.id, scenario] as const))(
    '%s',
    (_, scenario) => {
      const pixels = paintedPixels(scenario);
      const tones = floorTones(pixels);
      const { P1, P2 } = scenario.snakes;

      it('paints every pixel, the same way every time', () => {
        expect(pixels.includes(undefined)).toBe(false);
        expect(paintedPixels(scenario).join()).toBe(pixels.join());
      });

      it('keeps the floor quiet', () => {
        for (const a of tones) for (const b of tones) expect(contrast(a, b)).toBeLessThan(1.5);
      });

      it.each([
        ['P1', P1],
        ['P2', P2],
      ])('%s stands out from every floor tone', (_player, { head, body, bodyAlt }) => {
        const ratios = [head, body, bodyAlt].flatMap((c) => tones.map((tone) => contrast(c, tone)));
        expect(Math.min(...ratios)).toBeGreaterThanOrEqual(3);
      });

      it.each([
        ['P1', P1],
        ['P2', P2],
      ])(
        '%s has a light eye that shows on the head',
        (_player, { head, eye, eyeSocket, outline }) => {
          expect(contrast(eye, eyeSocket ?? head)).toBeGreaterThanOrEqual(3);
          // The pupil uses the outline color.
          expect(contrast(eye, outline)).toBeGreaterThanOrEqual(3);
        }
      );

      it('tells P1 from P2 by luminance alone', () => {
        const ratios = [P1.head, P1.body, P1.bodyAlt].flatMap((a) =>
          [P2.head, P2.body, P2.bodyAlt].map((b) => contrast(a, b))
        );
        expect(Math.min(...ratios)).toBeGreaterThanOrEqual(1.8);
      });
    }
  );
});
