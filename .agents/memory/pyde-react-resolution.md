---
name: pyDE React resolution
description: Why pyDE keeps its React imports and optimized Vite dependencies isolated from workspace-wide versions.
---

When pyDE needs a React version supported by Clerk that differs from other workspace artifacts, keep its Vite dependency cache and `react`/`react-dom` resolution local to pyDE. Do not bump React workspace-wide just to resolve this artifact's peer requirement.

**Why:** Vite's workspace-shared optimized dependency cache can bundle the root React version into pyDE even when pyDE's own React and ReactDOM versions match, causing a browser-only version mismatch that typechecking and production builds do not catch.

**How to apply:** Preserve app-local cache and aliases when changing Clerk or React dependencies, then verify the browser preview after restart instead of relying only on build and typecheck results.
