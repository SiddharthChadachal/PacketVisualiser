"""
Shared configuration for shell API system.
Defines security constraints, API settings, and common utilities.
"""

import os
from pathlib import Path
from typing import Dict, Any

# Security configuration
BASE_DIRECTORY = "/workspace"
ALLOWED_COMMANDS = {"cd", "ls", "pwd", "cat"}

# API configuration
API_HOST = "127.0.0.1"
API_PORT = 5000
API_BASE_URL = f"http://{API_HOST}:{API_PORT}"

# MCP server configuration
MCP_SERVER_NAME = "shell-commands"
MCP_SERVER_VERSION = "1.0.0"

def validate_path(path: str) -> str:
    """
    Validate and sanitize file paths to ensure they stay within BASE_DIRECTORY.
    
    Args:
        path: Input path to validate
        
    Returns:
        Resolved absolute path if valid
        
    Raises:
        ValueError: If path is outside BASE_DIRECTORY or invalid
    """
    if not path:
        return BASE_DIRECTORY
    
    # Resolve the path to get absolute path
    try:
        resolved_path = os.path.realpath(path)
        base_path = os.path.realpath(BASE_DIRECTORY)
        
        # Ensure the resolved path is within our base directory
        if not resolved_path.startswith(base_path):
            raise ValueError(f"Path '{path}' is outside allowed directory '{BASE_DIRECTORY}'")
            
        return resolved_path
    except (OSError, ValueError) as e:
        raise ValueError(f"Invalid path '{path}': {str(e)}")

def create_response(status: str, result: Any = None, error: str = None) -> Dict[str, Any]:
    """
    Create standardized API response.
    
    Args:
        status: Response status ("ok" or "error")
        result: Response data (if successful)
        error: Error message (if failed)
        
    Returns:
        Standardized response dictionary
    """
    response = {"status": status}
    
    if status == "ok" and result is not None:
        response["result"] = result
    elif status == "error" and error:
        response["error"] = error
        
    return response

def setup_logging():
    """Configure basic logging for the application."""
    import logging
    
    logging.basicConfig(
        level=logging.INFO,
        format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
    )
    
    return logging.getLogger(__name__)