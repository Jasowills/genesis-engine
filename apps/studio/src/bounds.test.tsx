import { describe, expect, it } from 'vitest';
import { framedCameraPosition, sceneBounds } from './bounds';
import type { SceneNode } from './types';

function node(translation: [number, number, number], vertices: [number, number, number][]): SceneNode {
  return {
    id: `node-${translation.join('-')}`,
    label: 'Test',
    kind: 'building_volume',
    selectable: true,
    translation,
    origin_lon_lat: [3.35, 6.6],
    evidence: 'measured',
    method: 'test',
    mesh: { vertices, indices: [0, 1, 2] },
    provenance: {
      source_id: 'test', licence_elected: 'test', attribution: 'test',
      publisher: null, url: null, version: null, licence_url: null, vintage: null,
      filters: [], checksum: null, source_feature_ids: [], derivation_chain: [],
      derivative_database_status: null, display_obligations: [], third_party_terms: [],
      recorded_at_unix: null,
    },
  };
}

describe('scene bounds', () => {
  it('returns null for empty scenes and vertex-free nodes', () => {
    expect(sceneBounds([])).toBeNull();
    expect(sceneBounds([node([0, 0, 0], [])])).toBeNull();
  });

  it('covers translation plus every vertex from multiple nodes', () => {
    const bounds = sceneBounds([
      node([10, 20, 0], [[0, 0, 0], [5, 0, 3]]),
      node([-4, 2, 1], [[0, 0, 0], [0, 7, 0]]),
    ])!;
    expect(bounds.min).toEqual([-4, 2, 0]);
    expect(bounds.max).toEqual([15, 20, 3]);
    expect(bounds.center).toEqual([5.5, 11, 1.5]);
    expect(bounds.size).toEqual([19, 18, 3]);
  });

  it('frames bounds from data and keeps a safe fallback', () => {
    expect(framedCameraPosition(null)).toEqual([0, 0, 120]);
    const bounds = sceneBounds([node([0, 0, 0], [[0, 0, 0], [100, 80, 10]])])!;
    const camera = framedCameraPosition(bounds);
    expect(camera[0]).toBe(bounds.center[0]);
    expect(camera[2]).toBeGreaterThan(bounds.max[2]);
    expect(camera[1]).toBeLessThan(bounds.center[1]);
  });
});
