import { describe, expect, it } from 'vitest';
import { displayColour, SELECTED_COLOUR } from './palette';
import type { SceneNodeKind } from './types';

describe('display palette', () => {
  const kinds: SceneNodeKind[] = ['building_volume', 'road_surface', 'terrain', 'vegetation'];

  it('gives every kind a distinct visible colour', () => {
    const colours = kinds.map((kind) => displayColour(kind, false));
    expect(new Set(colours).size).toBe(kinds.length);
    for (const colour of colours) expect(colour).toMatch(/^#[0-9a-f]{6}$/);
  });

  it('uses one unmistakable selected colour for every kind', () => {
    for (const kind of kinds) {
      expect(displayColour(kind, true)).toBe(SELECTED_COLOUR);
      expect(SELECTED_COLOUR).not.toBe(displayColour(kind, false));
    }
  });
});
