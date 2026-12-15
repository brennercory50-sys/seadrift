---
name: seadrift-3d-web
description: Implement isolated, progressive-enhancement 3D web scenes and asset pipelines without disrupting SeaDrift's existing features.
---
# SeaDrift 3D web engineering
Activate for Three.js, React Three Fiber, glTF/GLB, WebGL, shader or motion implementations.
## Procedure
1. Read AGENTS.md, installed Next.js docs, package/lockfile, route structure, existing integrations and tests before code. Baseline current behavior; use a branch or staging only. Do not merge or deploy.
2. Current inspected manifest: Next.js 16.2.12, React 19.2.4, no 3D dependency. Recheck at execution. Prefer CSS for simple depth. If genuine 3D is justified, evaluate compatible stable Three.js and React Three Fiber v9, optional compatible Drei only when necessary; verify exact peer deps/licenses and lock changes. Do not install unreviewed scripts or paid tools.
3. Keep 3D isolated in client components, dynamically loaded after primary content or on intent; follow installed Next.js guidance for SSR boundaries. Maintain server-rendered HTML, keyboard/touch controls, static fallback, feature flag, error boundary and WebGL context-loss recovery.
4. Use original or authorized glTF/GLB models, optimized textures, baked lighting, shared materials and simple meshes. Evaluate compression only when net benefit is measured. Track asset provenance; do not import unauthorized venue or brand assets.
5. Render only when visible/needed; cap pixel ratio and quality, pause on hidden tabs, dispose resources on unmount. Avoid per-frame React state, excessive canvases and unnecessary shaders.
6. Preserve admin, menu, daily specials, entertainment, sports schedules/channels and existing routes/data. No database migration, POS integration or live advertising.
## Acceptance
Document baseline, file diff, dependencies, asset sizes, fallback and rollback; run lint, tests, build and device QA via seadrift-3d-quality. Mark unrun checks explicitly.
## Official references
- https://r3f.docs.pmnd.rs/getting-started/introduction
- https://r3f.docs.pmnd.rs/advanced/scaling-performance
- https://threejs.org/docs/pages/GLTFLoader.html
