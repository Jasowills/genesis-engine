---
id: GE-0036
title: Fit viewport camera to generated scene bounds
type: feature
priority: P2
status: verified
milestone: M4
labels: [type:feature, priority:P2, status:verified, area:studio]
depends_on: [GE-0016, GE-0033]
blocks: []
created: 2026-11-28
updated: 2026-11-28
owner_approval_required: false
---

# GE-0036 — Fit viewport camera to generated scene bounds

## Problem
The viewport camera is hard-coded, so a single building fills the frame and larger worlds may be clipped.

## User / engineering value
Users see every generated object framed with margin, from data rather than a magic constant.

## Scope
### Included
- Pure sceneBounds(nodes) in the Studio UI covering translation plus all mesh vertices
- Compute camera distance/fov from bounds in Scene.tsx
- Vitest unit test covering every vertex and empty scenes

### Excluded
- User camera controls
- WebGL capability changes
- New dependencies

## Context and research
- Relevant sources: `research/notes/procedural.md`, `research/notes/desktop-viewport-formats.md`, `docs/product/E2E_QUALITY_VERDICT.md`
- Relevant ADRs: `adr/0002`, `adr/0003`, `adr/0007`, `adr/0008`
- Related tickets: `TICKETS/README.md`

## Proposed approach
Small tracer-bullet slice; keep existing versioned contracts and lawful-source gate. No proprietary or uncached visual assets.

## Acceptance criteria
- [x] All generated bounds corners project inside the frustum with margin in a pure projection test
- [x] Bounds resolved from data only
- [x] Existing selection/render tests remain green

## Test plan
- Unit: Vitest bounds test; Integration: Studio component tests
- Platform coverage: three-OS CI matrix

## Security / licensing / data considerations
Hard-denied sources remain rejected (D-028). No map imagery, no textured assets, no unsupported quality claim.

## Dependencies and risks
Generator version and seed changes affect stable IDs; record them in evidence. Synthetic DEM and inferred layers must never be labelled surveyed.

## Implementation notes
Proceed only after blockers are verified; evidence and independent review required before `verified`.

## Reviewer checklist
- [ ] Correctness
- [ ] Architecture and boundaries
- [ ] Error handling
- [ ] Tests
- [ ] Performance/resource use
- [ ] Security
- [ ] Licensing/provenance
- [ ] Documentation
- [ ] No unrelated scope creep

## Verification evidence

GitHub issue: **#36** — https://github.com/Jasowills/genesis-engine/issues/36
- Files: `apps/studio/src/bounds.ts`, `bounds.test.tsx`, `Scene.tsx`.
- `cd apps/studio && npm test` → 4 files, **19 passed** (3 new bounds tests: empty scenes, translation+all vertices, and a real frustum projection of all eight bounds corners on a translated multi-node scene); `npx tsc --noEmit` clean.
- First review `CHANGES_REQUESTED`: default R3F camera had `far: 1000` (scene clipped) and no `lookAt` (off-centre scenes invisible). Fixed with data-derived `near/far`, `onCreated` lookAt target, and a projection test; re-review pending.
- `cargo test --workspace --locked` → **139 passed, 0 failed**; `cargo clippy --workspace --locked --all-targets -- -D warnings` clean; `cargo fmt --all -- --check` clean.
- Camera is derived from scene bounds and transforms; no hard-coded viewport constant remains for loaded scenes. No WebGL capability change.
- Reviewer result: first pass `CHANGES_REQUESTED` (far-plane clipping, missing lookAt, tautological test); all fixed; final confirmation **`APPROVED`** (session `ses_ddd81d65fffeg8WND2Cy3lQuh2`).

## Changelog
- 2026-11-28: Ticket created from the product visual-fidelity review and owner approval to proceed.
- 2026-11-28: Independent confirmation APPROVED; ticket marked verified.
- 2026-11-28: Third adversarial audit — aspect-aware iterative frustum fit covers portrait viewports and cubic scenes; CameraRig refits camera on transform/resize; regression test covers 16:9, 9:16 and 1:1.
