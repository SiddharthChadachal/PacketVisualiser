"""Minimal MCP-compatible JSON-RPC server over stdio.

Exposes tools: cd, ls, pwd, cat; proxies to REST API.
- JSON-RPC methods: initialize, tools/list, tools/call
- Back-compat: also accepts {"type": "call_tool" | "list_tools"} messages
- No arbitrary shell execution; calls REST API via HTTP
"""
from __future__ import annotations

import json
import os
import sys
import threading
import time
from dataclasses import dataclass
from typing import Any, Dict, List, Optional

import requests

DEFAULT_API_URL = os.environ.get("REST_API_URL", "http://127.0.0.1:8000")


@dataclass
class ToolSpec:
    name: str
    description: str
    input_schema: Dict[str, Any]


TOOLS: List[ToolSpec] = [
    ToolSpec(
        name="cd",
        description="Change current directory within sandbox.",
        input_schema={
            "type": "object",
            "properties": {
                "path": {"type": "string", "description": "Absolute or relative path"}
            },
            "required": ["path"],
            "additionalProperties": False,
        },
    ),
    ToolSpec(
        name="ls",
        description="List directory contents or file info.",
        input_schema={
            "type": "object",
            "properties": {
                "path": {"type": "string", "description": "Path to list (optional)"},
                "show_hidden": {"type": "boolean", "default": False},
            },
            "required": [],
            "additionalProperties": False,
        },
    ),
    ToolSpec(
        name="pwd",
        description="Print current working directory.",
        input_schema={"type": "object", "properties": {}, "required": [], "additionalProperties": False},
    ),
    ToolSpec(
        name="cat",
        description="Read text file with size limits.",
        input_schema={
            "type": "object",
            "properties": {
                "path": {"type": "string", "description": "Path to file"},
                "max_bytes": {"type": "integer", "default": 100000},
                "offset": {"type": "integer", "default": 0},
            },
            "required": ["path"],
            "additionalProperties": False,
        },
    ),
]


def _http_get(path: str, params: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
    url = f"{DEFAULT_API_URL}{path}"
    resp = requests.get(url, params=params, timeout=30)
    resp.raise_for_status()
    return resp.json()


def _http_post(path: str, json_body: Dict[str, Any]) -> Dict[str, Any]:
    url = f"{DEFAULT_API_URL}{path}"
    resp = requests.post(url, json=json_body, timeout=30)
    resp.raise_for_status()
    return resp.json()


def call_tool(name: str, arguments: Dict[str, Any]) -> Dict[str, Any]:
    try:
        if name == "cd":
            res = _http_post("/api/cd", {"path": arguments["path"]})
        elif name == "ls":
            params = {}
            if "path" in arguments and arguments["path"] is not None:
                params["path"] = arguments["path"]
            if "show_hidden" in arguments:
                params["show_hidden"] = bool(arguments["show_hidden"])
            res = _http_get("/api/ls", params=params or None)
        elif name == "pwd":
            res = _http_get("/api/pwd")
        elif name == "cat":
            params = {"path": arguments["path"]}
            if "max_bytes" in arguments:
                params["max_bytes"] = int(arguments["max_bytes"])
            if "offset" in arguments:
                params["offset"] = int(arguments["offset"])
            res = _http_get("/api/cat", params=params)
        else:
            return {"error": {"message": f"unknown tool: {name}"}}

        if res.get("status") != "ok":
            return {"error": {"message": json.dumps(res)}}

        return {"content": [{"type": "text", "text": json.dumps(res["result"]) }]}
    except requests.HTTPError as http_err:
        try:
            j = http_err.response.json()
        except Exception:
            j = {"status": "error", "error": {"message": str(http_err)}}
        return {"error": {"message": json.dumps(j)}}
    except Exception as exc:
        return {"error": {"message": str(exc)}}


def jsonrpc_response(id_: Any, result: Any = None, error: Dict[str, Any] = None) -> Dict[str, Any]:
    if error is not None:
        return {"jsonrpc": "2.0", "id": id_, "error": error}
    return {"jsonrpc": "2.0", "id": id_, "result": result}


def tools_list_result() -> Dict[str, Any]:
    return {
        "tools": [
            {
                "name": t.name,
                "description": t.description,
                "inputSchema": t.input_schema,
            }
            for t in TOOLS
        ]
    }


def handle_jsonrpc(obj: Dict[str, Any]) -> Optional[Dict[str, Any]]:
    if obj.get("jsonrpc") != "2.0":
        return None
    method = obj.get("method")
    id_ = obj.get("id")

    if method == "initialize":
        return jsonrpc_response(id_, {
            "protocolVersion": "2024-11-05",
            "serverInfo": {"name": "sandbox-mcp", "version": "1.0.0"},
            "capabilities": {"tools": {}},
        })

    if method == "tools/list":
        return jsonrpc_response(id_, tools_list_result())

    if method == "tools/call":
        params = obj.get("params") or {}
        name = params.get("name")
        arguments = params.get("arguments") or {}
        result = call_tool(name, arguments)
        if "error" in result:
            return jsonrpc_response(id_, error={"code": -32000, "message": result["error"]["message"]})
        return jsonrpc_response(id_, {"content": result["content"]})

    return jsonrpc_response(id_, error={"code": -32601, "message": "Method not found"})


def handle_compat(obj: Dict[str, Any]) -> Optional[Dict[str, Any]]:
    # Back-compat lightweight messages
    typ = obj.get("type")
    if typ == "list_tools":
        return {"type": "tools", "tools": [t.name for t in TOOLS]}
    if typ == "call_tool":
        name = obj.get("name")
        arguments = obj.get("arguments") or {}
        result = call_tool(name, arguments)
        if "error" in result:
            return {"type": "tool_error", "name": name, "error": result["error"]["message"]}
        return {"type": "tool_result", "name": name, "content": result["content"]}
    return None


def main() -> None:
    # Simple line-delimited JSON protocol on stdio
    for line in sys.stdin:
        line = line.strip()
        if not line:
            continue
        try:
            obj = json.loads(line)
        except Exception:
            out = {"jsonrpc": "2.0", "id": None, "error": {"code": -32700, "message": "Parse error"}}
            print(json.dumps(out), flush=True)
            continue

        resp = handle_jsonrpc(obj)
        if resp is None:
            resp = handle_compat(obj)
        if resp is None:
            # Unknown message; respond with JSON-RPC error shape for robustness
            resp = {"jsonrpc": "2.0", "id": obj.get("id"), "error": {"code": -32600, "message": "Invalid Request"}}
        print(json.dumps(resp), flush=True)


if __name__ == "__main__":
    main()
