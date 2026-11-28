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

export interface FramedCamera {
  position: Vec3;
  target: Vec3;
  near: number;
  far: number;
}

/** Camera pose in local scene space that frames all bounds with margin. */
export function framedCamera(bounds: SceneBounds | null): FramedCamera {
  if (!bounds) {
    return { position: [0, 0, 120], target: [0, 0, 0], near: 0.1, far: 1000 };
  }
  const radius = Math.max(bounds.size[0], bounds.size[1], bounds.size[2], 1);
  const distance = Math.max(radius * 1.6, 10);
  return {
    position: [
      bounds.center[0],
      bounds.center[1] - distance * 0.25,
      bounds.center[2] + distance,
    ],
    target: bounds.center,
    near: Math.max(distance / 1000, 0.01),
    far: distance * 10 + radius * 4,
  };
}

/** @deprecated use framedCamera; kept for compatibility with early callers. */
export function framedCameraPosition(bounds: SceneBounds | null): Vec3 {
  return framedCamera(bounds).position;
}
