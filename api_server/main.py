"""FastAPI server exposing safe filesystem operations: cd, ls, pwd, cat.

- State: Maintains process-level current working directory (CWD) per API instance
- Sandbox: All operations constrained to BASE_DIR using realpath checks
- No arbitrary shell execution
"""
from __future__ import annotations

import os
import io
import json
import logging
import threading
from typing import Any, Dict, List, Optional

from fastapi import FastAPI, HTTPException, Query
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

from shared.config import BASE_DIR, resolve_user_path, ensure_under_base

logger = logging.getLogger("api_server")
logging.basicConfig(level=logging.INFO, format="[%(levelname)s] %(name)s: %(message)s")


class AppState:
    def __init__(self, base_dir: str):
        self.base_dir: str = base_dir
        self._cwd_lock = threading.RLock()
        self._cwd: str = base_dir

    def get_cwd(self) -> str:
        with self._cwd_lock:
            return self._cwd

    def set_cwd(self, new_cwd: str) -> str:
        new_cwd_real = ensure_under_base(new_cwd)
        if not os.path.isdir(new_cwd_real):
            raise NotADirectoryError("not a directory")
        with self._cwd_lock:
            self._cwd = new_cwd_real
            return self._cwd


app_state = AppState(BASE_DIR)
app = FastAPI(title="Sandboxed FS API", version="1.0.0")


# ----- Models -----
class CdRequest(BaseModel):
    path: str = Field(..., description="Path to change directory to (abs or relative)")


# ----- Helpers -----
def ok(result: Any, **extra: Any) -> JSONResponse:
    payload = {"status": "ok", "result": result}
    if extra:
        payload.update(extra)
    return JSONResponse(payload)


def err(message: str, code: str = "bad_request", http_status: int = 400, **extra: Any) -> JSONResponse:
    payload = {"status": "error", "error": {"code": code, "message": message}}
    if extra:
        payload["error"].update(extra)
    return JSONResponse(payload, status_code=http_status)


# ----- Endpoints -----
@app.get("/api/pwd")
def api_pwd():
    try:
        cwd = app_state.get_cwd()
        return ok({"cwd": cwd})
    except Exception as exc:  # pragma: no cover
        logger.exception("pwd failed")
        return err("internal error", http_status=500)


@app.post("/api/cd")
def api_cd(body: CdRequest):
    try:
        cwd = app_state.get_cwd()
        target = resolve_user_path(cwd, body.path)
        new_cwd = app_state.set_cwd(target)
        return ok({"cwd": new_cwd})
    except NotADirectoryError:
        return err("target is not a directory", code="not_directory", http_status=400)
    except ValueError as ve:
        return err(str(ve), code="invalid_path", http_status=400)
    except Exception as exc:  # pragma: no cover
        logger.exception("cd failed")
        return err("internal error", http_status=500)


@app.get("/api/ls")
def api_ls(
    path: Optional[str] = Query(None, description="Path to list, default is current directory"),
    show_hidden: bool = Query(False, description="Include dotfiles")
):
    try:
        cwd = app_state.get_cwd()
        target = resolve_user_path(cwd, path or ".")
        target = ensure_under_base(target)
        if not os.path.exists(target):
            return err("path does not exist", code="not_found", http_status=404)

        if os.path.isfile(target):
            stat = os.stat(target)
            entry = {
                "name": os.path.basename(target),
                "path": target,
                "type": "file",
                "size": stat.st_size,
            }
            return ok({"entries": [entry], "path": target})

        # Directory listing
        entries: List[Dict[str, Any]] = []
        with os.scandir(target) as it:
            for dent in it:
                if not show_hidden and dent.name.startswith('.'):
                    continue
                try:
                    is_dir = dent.is_dir(follow_symlinks=False)
                    is_file = dent.is_file(follow_symlinks=False)
                    stat = dent.stat(follow_symlinks=False)
                except Exception:
                    # Skip entries we cannot stat safely
                    continue
                entries.append({
                    "name": dent.name,
                    "path": os.path.realpath(dent.path),
                    "type": "dir" if is_dir else ("file" if is_file else "other"),
                    "size": stat.st_size,
                })
        # Sort dirs first, then files by name
        entries.sort(key=lambda e: (0 if e["type"] == "dir" else 1, e["name"]))
        return ok({"entries": entries, "path": target})
    except ValueError as ve:
        return err(str(ve), code="invalid_path", http_status=400)
    except Exception as exc:  # pragma: no cover
        logger.exception("ls failed")
        return err("internal error", http_status=500)


@app.get("/api/cat")
def api_cat(
    path: str = Query(..., description="Path to file to read"),
    max_bytes: int = Query(100_000, description="Maximum bytes to read for safety"),
    offset: int = Query(0, description="Start offset in bytes")
):
    try:
        cwd = app_state.get_cwd()
        target = resolve_user_path(cwd, path)
        target = ensure_under_base(target)
        if not os.path.exists(target):
            return err("path does not exist", code="not_found", http_status=404)
        if not os.path.isfile(target):
            return err("path is not a file", code="not_file", http_status=400)

        size = os.path.getsize(target)
        if offset < 0 or offset > size:
            return err("invalid offset", code="invalid_offset", http_status=400)
        to_read = min(max_bytes, size - offset)

        with open(target, "rb") as f:
            f.seek(offset)
            data = f.read(to_read)

        # Basic binary heuristic: if NUL present, treat as binary and deny
        if b"\x00" in data:
            return err("binary file not supported", code="binary_not_supported", http_status=400)

        try:
            text = data.decode("utf-8")
        except UnicodeDecodeError:
            # Fall back to latin-1 to avoid failure; still safely bounded by max_bytes
            text = data.decode("latin-1", errors="replace")

        return ok({
            "path": target,
            "size": size,
            "offset": offset,
            "read_bytes": len(data),
            "content": text,
        })
    except ValueError as ve:
        return err(str(ve), code="invalid_path", http_status=400)
    except Exception as exc:  # pragma: no cover
        logger.exception("cat failed")
        return err("internal error", http_status=500)


# Entrypoint for running directly
if __name__ == "__main__":
    import uvicorn

    host = os.environ.get("API_HOST", "127.0.0.1")
    port = int(os.environ.get("API_PORT", "8000"))
    uvicorn.run("api_server.main:app", host=host, port=port, reload=False, log_level="info")
