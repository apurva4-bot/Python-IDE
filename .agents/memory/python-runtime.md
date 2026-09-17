---
name: Python runtime environment
description: Runtime package provisioning and interpreter selection for pyDE.
---

pyDE's Python packages are provisioned into the workspace's uv-managed `.pythonlibs` environment. That environment may not include the `pip` module, so runtime code should prefer `.pythonlibs/bin/python`, use `importlib.metadata` for package discovery, and use `uv pip --python ...` for package changes.

**Why:** The package-management flow creates a uv environment and installs packages there; invoking the system interpreter or `python -m pip` can report missing packages or fail even though imports work.

**How to apply:** Keep `.pythonlibs/bin/python` ahead of system Python candidates and do not assume pip is importable inside the selected interpreter.