---
name: Python runtime discovery
description: Workspace Python selection for artifact-owned API services.
---

Artifact-owned services may start with an artifact directory as their working directory rather than the workspace root. Python runtime discovery must resolve the workspace-level `.pythonlibs` environment from `REPL_HOME` and parent-root candidates before falling back to `python3`.

**Why:** Falling back to the system interpreter bypasses project packages and can make Tkinter and ML imports fail even when the project runtime is correctly provisioned.

**How to apply:** When adding Python execution to an artifact service, prefer the workspace `.pythonlibs/bin/python` and preserve the project Python path environment for system-provided bindings such as `_tkinter`.