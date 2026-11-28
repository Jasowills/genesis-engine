import type { SceneNodeKind } from './types';

/** Presentation policy lives in the UI, never in Core (ADR-0003). */
const KIND_COLOURS: Record<SceneNodeKind, string> = {
  building_volume: '#4f86c6',
  road_surface: '#8b95a6',
  terrain: '#7d9b6a',
  vegetation: '#2f8f46',
};

export const SELECTED_COLOUR = '#f59e0b';

export function displayColour(kind: SceneNodeKind, selected: boolean): string {
  return selected ? SELECTED_COLOUR : KIND_COLOURS[kind];
}
