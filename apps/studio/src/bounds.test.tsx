import { describe, expect, it } from 'vitest';
import { framedCamera, sceneBounds } from './bounds';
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

  it('frames every bounds corner inside the frustum, including translated scenes', () => {
    expect(framedCamera(null).position).toEqual([0, 0, 120]);
    const bounds = sceneBounds([
      node([10_000, 5_000, 0], [[0, 0, 0], [100, 80, 10]]),
      node([10_200, 4_900, 5], [[0, 0, 0], [40, 20, 3]]),
    ])!;
    const camera = framedCamera(bounds);
    expect(camera.target).toEqual(bounds.center);
    expect(camera.far).toBeGreaterThan(
      Math.max(...[bounds.min, bounds.max].map((corner) => Math.hypot(
        corner[0] - camera.position[0], corner[1] - camera.position[1], corner[2] - camera.position[2],
      ))),
    );
    expect(camera.near).toBeLessThan(1);

    // Project all eight bounds corners with the selected pose and verify NDC.
    const dist = Math.hypot(
      camera.position[0] - camera.target[0],
      camera.position[1] - camera.target[1],
      camera.position[2] - camera.target[2],
    );
    const forward = [
      (camera.target[0] - camera.position[0]) / dist,
      (camera.target[1] - camera.position[1]) / dist,
      (camera.target[2] - camera.position[2]) / dist,
    ];
    const right = [forward[2], 0, -forward[0]];
    const rightLen = Math.hypot(...right);
    for (let i = 0; i < 3; i += 1) right[i] /= rightLen;
    const up = [
      right[1] * forward[2] - right[2] * forward[1],
      right[2] * forward[0] - right[0] * forward[2],
      right[0] * forward[1] - right[1] * forward[0],
    ];
    const fov = (50 * Math.PI) / 180;
    const aspect = 16 / 9;
    for (const x of [bounds.min[0], bounds.max[0]]) {
      for (const y of [bounds.min[1], bounds.max[1]]) {
        for (const z of [bounds.min[2], bounds.max[2]]) {
          const dx = x - camera.position[0];
          const dy = y - camera.position[1];
          const dz = z - camera.position[2];
          const depth = dx * forward[0] + dy * forward[1] + dz * forward[2];
          const sx = dx * right[0] + dy * right[1] + dz * right[2];
          const sy = dx * up[0] + dy * up[1] + dz * up[2];
          expect(depth).toBeGreaterThan(camera.near);
          expect(depth).toBeLessThan(camera.far);
          expect(Math.abs(sx / (depth * Math.tan(fov / 2) * aspect))).toBeLessThan(1);
          expect(Math.abs(sy / (depth * Math.tan(fov / 2)))).toBeLessThan(1);
        }
      }
    }
  });
});
