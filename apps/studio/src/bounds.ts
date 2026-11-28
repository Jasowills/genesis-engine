import type { SceneNode, Vec3 } from './types';

export interface SceneBounds {
  min: Vec3;
  max: Vec3;
  center: Vec3;
  size: Vec3;
}

/** Pure data-only bounds over every vertex in local scene space. */
export function sceneBounds(nodes: SceneNode[]): SceneBounds | null {
  if (nodes.length === 0) return null;
  const min: Vec3 = [Infinity, Infinity, Infinity];
  const max: Vec3 = [-Infinity, -Infinity, -Infinity];
  let found = false;
  for (const node of nodes) {
    const translation = node.translation;
    for (const vertex of node.mesh.vertices) {
      found = true;
      for (let axis = 0; axis < 3; axis += 1) {
        const value = translation[axis] + vertex[axis];
        min[axis] = Math.min(min[axis], value);
        max[axis] = Math.max(max[axis], value);
      }
    }
  }
  if (!found) return null;
  const size = [0, 1, 2].map((axis) => max[axis] - min[axis]) as Vec3;
  const center = [0, 1, 2].map((axis) => (min[axis] + max[axis]) / 2) as Vec3;
  return { min, max, center, size };
}

/** Camera position in local scene space that frames all bounds with margin. */
export function framedCameraPosition(bounds: SceneBounds | null): Vec3 {
  if (!bounds) return [0, 0, 120];
  const radius = Math.max(bounds.size[0], bounds.size[1], Math.max(bounds.size[2], 1));
  const distance = Math.max(radius * 2.2, 10);
  return [bounds.center[0], bounds.center[1] - distance * 0.35, bounds.center[2] + distance];
}
