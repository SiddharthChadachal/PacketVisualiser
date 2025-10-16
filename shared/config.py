"""
Shared configuration for REST API and MCP server.
"""
import os

# Base directory for sandboxing - all operations restricted to this path
BASE_DIR = os.path.realpath("/workspace")

# REST API configuration
API_HOST = "localhost"
API_PORT = 8000
API_BASE_URL = f"http://{API_HOST}:{API_PORT}"

# MCP Server configuration
MCP_HOST = "localhost"
MCP_PORT = 8001

# Logging configuration
LOG_LEVEL = "INFO"
