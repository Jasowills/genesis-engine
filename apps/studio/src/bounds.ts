import type { SceneNode, Vec3 } from './types';

export interface SceneBounds {
  min: Vec3;
  max: Vec3;
  center: Vec3;
  size: Vec3;
}

const FOV_DEGREES = 50;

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
  fov: number;
}

function corners(bounds: SceneBounds): Vec3[] {
  const result: Vec3[] = [];
  for (const x of [bounds.min[0], bounds.max[0]]) {
    for (const y of [bounds.min[1], bounds.max[1]]) {
      for (const z of [bounds.min[2], bounds.max[2]]) result.push([x, y, z]);
    }
  }
  return result;
}

/**
 * Camera pose that frames every corner inside the frustum. `aspect` is the
 * live canvas aspect ratio (width / height), so portrait viewports are covered
 * as well as landscape. The fit is iterative and data-only.
 */
export function framedCamera(
  bounds: SceneBounds | null,
  aspect = 1.6,
  fov = FOV_DEGREES,
): FramedCamera {
  if (!bounds) {
    return { position: [0, 0, 120], target: [0, 0, 0], near: 0.1, far: 1000, fov };
  }
  const safeAspect = Number.isFinite(aspect) && aspect > 0 ? aspect : 1.6;
  const safeFov = Number.isFinite(fov) && fov > 0 && fov < 180 ? fov : FOV_DEGREES;
  const radius = Math.max(bounds.size[0], bounds.size[1], bounds.size[2], 1);
  const tan = Math.tan((safeFov * Math.PI) / 360);
  const points = corners(bounds);

  let distance = Math.max(radius * 1.6, 10);
  let pose = poseFor(bounds.center, distance);
  for (let step = 0; step < 12; step += 1) {
    const basis = cameraBasis(pose.position, pose.target);
    let factor = 0;
    for (const point of points) {
      const dx = point[0] - pose.position[0];
      const dy = point[1] - pose.position[1];
      const dz = point[2] - pose.position[2];
      const depth = dx * basis.forward[0] + dy * basis.forward[1] + dz * basis.forward[2];
      const sx = dx * basis.right[0] + dy * basis.right[1] + dz * basis.right[2];
      const sy = dx * basis.up[0] + dy * basis.up[1] + dz * basis.up[2];
      if (depth <= 0) {
        factor = Math.max(factor, 2);
        continue;
      }
      factor = Math.max(
        factor,
        Math.abs(sx) / (depth * tan * safeAspect),
        Math.abs(sy) / (depth * tan),
      );
    }
    if (factor <= 0.95) break;
    distance *= Math.max(factor * 1.15, 1.1);
    pose = poseFor(bounds.center, distance);
  }

  const basis = cameraBasis(pose.position, pose.target);
  const depths = points.map((point) => {
    const dx = point[0] - pose.position[0];
    const dy = point[1] - pose.position[1];
    const dz = point[2] - pose.position[2];
    return dx * basis.forward[0] + dy * basis.forward[1] + dz * basis.forward[2];
  });
  const nearest = Math.max(Math.min(...depths) * 0.5, 0.01);
  const farthest = Math.max(...depths) * 2 + radius;
  return {
    ...pose,
    near: nearest,
    far: Math.max(farthest, nearest + 1),
    fov: safeFov,
  };
}

function poseFor(center: Vec3, distance: number): Pick<FramedCamera, 'position' | 'target'> {
  return {
    position: [center[0], center[1] - distance * 0.25, center[2] + distance],
    target: center,
  };
}

function cameraBasis(position: Vec3, target: Vec3) {
  const delta = [target[0] - position[0], target[1] - position[1], target[2] - position[2]];
  const length = Math.hypot(...delta) || 1;
  const forward = delta.map((value) => value / length) as Vec3;
  const rightRaw = [forward[2], 0, -forward[0]];
  const rightLength = Math.hypot(...rightRaw) || 1;
  const right = rightRaw.map((value) => value / rightLength) as Vec3;
  const up = [
    right[1] * forward[2] - right[2] * forward[1],
    right[2] * forward[0] - right[0] * forward[2],
    right[0] * forward[1] - right[1] * forward[0],
  ] as Vec3;
  return { forward, right, up };
}

/** @deprecated use framedCamera; kept for compatibility with early callers. */
export function framedCameraPosition(bounds: SceneBounds | null): Vec3 {
  return framedCamera(bounds).position;
}
