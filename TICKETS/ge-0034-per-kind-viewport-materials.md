---
id: GE-0034
title: Per-kind viewport materials
type: feature
priority: P2
status: verified
milestone: M4
labels: [type:feature, priority:P2, status:verified, area:viewport]
depends_on: [GE-0016]
blocks: []
created: 2026-11-28
updated: 2026-11-28
owner_approval_required: false
---

# GE-0034 — Per-kind viewport materials

## Problem
All scene nodes render the same grey material, so terrain, road, building and vegetation are indistinguishable.

## User / engineering value
Distinct, honest display colours make the generated world legible without textures or lighting claims.

## Scope
### Included
- Pure displayColour(kind, selected) mapping in the Studio UI (presentation stays in the UI per `ARCHITECTURE.md` C10 / `progress.md` module boundaries (ADR-0003 selects the React/three.js stack))
- Consume the mapping in Scene.tsx
- Vitest unit test covering all four kinds plus selection

### Excluded
- Texture images
- Lighting/PBR claims
- New GeneratedKind variants

## Context and research
- Relevant sources: `research/notes/procedural.md`, `research/notes/desktop-viewport-formats.md`, `docs/product/E2E_QUALITY_VERDICT.md`
- Relevant ADRs: `adr/0002`, `adr/0003`, `adr/0007`, `adr/0008`
- Related tickets: `TICKETS/README.md`

## Proposed approach
Small tracer-bullet slice; keep existing versioned contracts and lawful-source gate. No proprietary or uncached visual assets.

## Acceptance criteria
- [x] Four distinct colours for four kinds
- [x] Selection colour still distinguishable
- [x] No GLB extras or provenance change
- [x] Existing snapshot and Studio tests remain green

## Test plan
- Unit: Vitest palette test; Integration: Studio component tests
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

GitHub issue: **#34** — https://github.com/Jasowills/genesis-engine/issues/34
- Files: `apps/studio/src/palette.ts`, `palette.test.tsx`, `Scene.tsx` (`displayColour(node.kind, selected)`).
- `cargo test --workspace --locked` → 135 passed, 0 failed; `cargo clippy --workspace --locked --all-targets -- -D warnings` clean; `cargo fmt --all -- --check` clean.
- `cd apps/studio && npm test` → 3 files, **16 passed** (2 new palette tests: four distinct kind colours, selection colour); `npx tsc --noEmit` clean.
- Presentation policy stays in the UI per ADR-0003; no Core, GLB or provenance change; no textures or lighting claim.
- Reviewer result: first pass `CHANGES_REQUESTED` (status frontmatter, stale Vitest count, weak selection-colour assertion, attribution); all corrected; final confirmation **`APPROVED`** (session `ses_dddbbe26dffe2RxqXflpkDWK0D`).

## Changelog
- 2026-11-28: Ticket created from the product visual-fidelity review and owner approval to proceed.
- 2026-11-28: Independent confirmation APPROVED; ticket marked verified.
