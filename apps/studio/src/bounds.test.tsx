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
    expect(camera.near).toBeGreaterThan(0);
    expect(camera.near).toBeLessThan(camera.far);

    // Project all eight bounds corners with the selected pose and verify NDC.
    const fov = ((camera.fov ?? 50) * Math.PI) / 180;
    for (const aspect of [16 / 9, 9 / 16, 1]) {
      const fitted = framedCamera(bounds, aspect, 50);
      const delta = [
        fitted.target[0] - fitted.position[0],
        fitted.target[1] - fitted.position[1],
        fitted.target[2] - fitted.position[2],
      ];
      const length = Math.hypot(...delta);
      const forward2 = delta.map((value) => value / length);
      const right2 = [forward2[2], 0, -forward2[0]];
      const rightLength = Math.hypot(...right2);
      for (let i = 0; i < 3; i += 1) right2[i] /= rightLength;
      const up2 = [
        right2[1] * forward2[2] - right2[2] * forward2[1],
        right2[2] * forward2[0] - right2[0] * forward2[2],
        right2[0] * forward2[1] - right2[1] * forward2[0],
      ];
      for (const x of [bounds.min[0], bounds.max[0]]) {
        for (const y of [bounds.min[1], bounds.max[1]]) {
          for (const z of [bounds.min[2], bounds.max[2]]) {
            const dx = x - fitted.position[0];
            const dy = y - fitted.position[1];
            const dz = z - fitted.position[2];
            const depth = dx * forward2[0] + dy * forward2[1] + dz * forward2[2];
            const sx = dx * right2[0] + dy * right2[1] + dz * right2[2];
            const sy = dx * up2[0] + dy * up2[1] + dz * up2[2];
            expect(depth).toBeGreaterThan(fitted.near);
            expect(depth).toBeLessThan(fitted.far);
            expect(Math.abs(sx / (depth * Math.tan(fov / 2) * aspect))).toBeLessThan(1);
            expect(Math.abs(sy / (depth * Math.tan(fov / 2)))).toBeLessThan(1);
          }
        }
      }
    }
  });
});
