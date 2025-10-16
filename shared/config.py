"""Shared configuration and path utilities.

Security-critical helpers for sandboxing filesystem operations to a base
workspace directory. Use these helpers from both API and MCP layers.
"""
from __future__ import annotations

import os
from typing import Tuple

# Base directory sandbox. Must be an absolute path.
BASE_DIR: str = os.path.realpath(os.environ.get("BASE_DIR", "/workspace"))


def _normalize_base(base_dir: str) -> str:
    base_real = os.path.realpath(base_dir)
    # Ensure trailing slash for prefix checks to avoid /workspaceX false-positives
    if not base_real.endswith(os.sep):
        base_real = base_real + os.sep
    return base_real


BASE_DIR_NORM = _normalize_base(BASE_DIR)


def resolve_user_path(current_dir: str, user_path: str) -> str:
    """Resolve a user-provided path relative to current_dir, constrained to BASE_DIR.

    - Supports absolute and relative inputs
    - Normalizes with realpath to collapse symlinks and ..
    - Raises ValueError if resolved path escapes BASE_DIR
    """
    if not user_path:
        raise ValueError("path is required")

    if os.path.isabs(user_path):
        candidate = os.path.realpath(user_path)
    else:
        candidate = os.path.realpath(os.path.join(current_dir, user_path))

    # Allow BASE_DIR itself and any children
    if candidate == BASE_DIR or (candidate + os.sep).startswith(BASE_DIR_NORM):
        return candidate

    # Also allow exact file under BASE_DIR (covers case when candidate has no trailing slash)
    if candidate.startswith(BASE_DIR_NORM):
        return candidate

    raise ValueError("path escapes sandbox")


def ensure_under_base(path: str) -> str:
    """Validate that path resides under BASE_DIR. Return the path if valid.
    Raises ValueError if invalid.
    """
    if not path:
        raise ValueError("path is required")
    real = os.path.realpath(path)
    if real == BASE_DIR or real.startswith(BASE_DIR_NORM):
        return real
    raise ValueError("path escapes sandbox")
