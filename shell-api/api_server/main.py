"""
Flask REST API server for safe shell command execution.
Provides endpoints for cd, ls, pwd, and cat commands with session-based CWD management.
"""

import os
import json
from flask import Flask, request, jsonify
from werkzeug.exceptions import BadRequest
import sys
sys.path.append(os.path.join(os.path.dirname(__file__), '..'))

from shared.config import (
    validate_path, 
    create_response, 
    setup_logging, 
    BASE_DIRECTORY,
    API_HOST,
    API_PORT
)

# Initialize Flask app
app = Flask(__name__)
app.secret_key = 'shell-api-secret-key-change-in-production'

# Setup logging
logger = setup_logging()

# Session storage for current working directories
# In production, use Redis or database for session storage
sessions = {}

def get_session_cwd(session_id: str) -> str:
    """Get current working directory for session, defaulting to BASE_DIRECTORY."""
    if session_id not in sessions:
        sessions[session_id] = BASE_DIRECTORY
    return sessions[session_id]

def set_session_cwd(session_id: str, path: str) -> None:
    """Set current working directory for session."""
    sessions[session_id] = path

def get_session_id() -> str:
    """Get or create session ID from request."""
    session_id = request.headers.get('X-Session-ID')
    if not session_id:
        # Generate a simple session ID (in production, use proper session management)
        import uuid
        session_id = str(uuid.uuid4())
    return session_id

@app.route('/api/cd', methods=['POST'])
def change_directory():
    """
    Change current working directory for the session.
    
    Expected JSON: {"path": "/path/to/directory"}
    """
    try:
        session_id = get_session_id()
        data = request.get_json()
        
        if not data or 'path' not in data:
            return jsonify(create_response("error", error="Missing 'path' parameter")), 400
        
        target_path = data['path']
        
        # Validate and resolve the path
        validated_path = validate_path(target_path)
        
        # Check if it's a directory
        if not os.path.isdir(validated_path):
            return jsonify(create_response("error", error=f"Path '{target_path}' is not a directory")), 400
        
        # Update session CWD
        set_session_cwd(session_id, validated_path)
        
        logger.info(f"Session {session_id}: Changed directory to {validated_path}")
        return jsonify(create_response("ok", result={"cwd": validated_path}))
        
    except ValueError as e:
        logger.warning(f"Invalid path in cd request: {str(e)}")
        return jsonify(create_response("error", error=str(e))), 400
    except Exception as e:
        logger.error(f"Unexpected error in cd: {str(e)}")
        return jsonify(create_response("error", error="Internal server error")), 500

@app.route('/api/ls', methods=['GET', 'POST'])
def list_directory():
    """
    List contents of current or specified directory.
    
    GET: Lists current session directory
    POST: {"path": "/optional/path"} - Lists specified directory
    """
    try:
        session_id = get_session_id()
        current_cwd = get_session_cwd(session_id)
        
        # Determine target directory
        if request.method == 'POST':
            data = request.get_json() or {}
            target_path = data.get('path', current_cwd)
        else:
            target_path = current_cwd
        
        # Validate path
        validated_path = validate_path(target_path)
        
        if not os.path.isdir(validated_path):
            return jsonify(create_response("error", error=f"Path '{target_path}' is not a directory")), 400
        
        # List directory contents
        try:
            items = []
            for item in os.listdir(validated_path):
                item_path = os.path.join(validated_path, item)
                item_info = {
                    "name": item,
                    "type": "directory" if os.path.isdir(item_path) else "file",
                    "size": os.path.getsize(item_path) if os.path.isfile(item_path) else None
                }
                items.append(item_info)
            
            # Sort directories first, then files
            items.sort(key=lambda x: (x["type"] != "directory", x["name"].lower()))
            
            logger.info(f"Session {session_id}: Listed directory {validated_path}")
            return jsonify(create_response("ok", result={
                "path": validated_path,
                "items": items
            }))
            
        except PermissionError:
            return jsonify(create_response("error", error=f"Permission denied accessing '{target_path}'")), 403
            
    except ValueError as e:
        logger.warning(f"Invalid path in ls request: {str(e)}")
        return jsonify(create_response("error", error=str(e))), 400
    except Exception as e:
        logger.error(f"Unexpected error in ls: {str(e)}")
        return jsonify(create_response("error", error="Internal server error")), 500

@app.route('/api/pwd', methods=['GET'])
def print_working_directory():
    """
    Get current working directory for the session.
    """
    try:
        session_id = get_session_id()
        current_cwd = get_session_cwd(session_id)
        
        logger.info(f"Session {session_id}: Requested current directory")
        return jsonify(create_response("ok", result={"cwd": current_cwd}))
        
    except Exception as e:
        logger.error(f"Unexpected error in pwd: {str(e)}")
        return jsonify(create_response("error", error="Internal server error")), 500

@app.route('/api/cat', methods=['POST'])
def read_file():
    """
    Read contents of a file.
    
    Expected JSON: {"path": "/path/to/file"}
    """
    try:
        session_id = get_session_id()
        data = request.get_json()
        
        if not data or 'path' not in data:
            return jsonify(create_response("error", error="Missing 'path' parameter")), 400
        
        file_path = data['path']
        
        # Validate path
        validated_path = validate_path(file_path)
        
        if not os.path.isfile(validated_path):
            return jsonify(create_response("error", error=f"Path '{file_path}' is not a file")), 400
        
        # Read file contents
        try:
            with open(validated_path, 'r', encoding='utf-8') as f:
                content = f.read()
            
            logger.info(f"Session {session_id}: Read file {validated_path}")
            return jsonify(create_response("ok", result={
                "path": validated_path,
                "content": content,
                "size": len(content)
            }))
            
        except UnicodeDecodeError:
            return jsonify(create_response("error", error=f"File '{file_path}' is not a text file")), 400
        except PermissionError:
            return jsonify(create_response("error", error=f"Permission denied reading '{file_path}'")), 403
            
    except ValueError as e:
        logger.warning(f"Invalid path in cat request: {str(e)}")
        return jsonify(create_response("error", error=str(e))), 400
    except Exception as e:
        logger.error(f"Unexpected error in cat: {str(e)}")
        return jsonify(create_response("error", error="Internal server error")), 500

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint."""
    return jsonify(create_response("ok", result={"status": "healthy"}))

@app.errorhandler(404)
def not_found(error):
    """Handle 404 errors."""
    return jsonify(create_response("error", error="Endpoint not found")), 404

@app.errorhandler(405)
def method_not_allowed(error):
    """Handle 405 errors."""
    return jsonify(create_response("error", error="Method not allowed")), 405

@app.errorhandler(500)
def internal_error(error):
    """Handle 500 errors."""
    logger.error(f"Internal server error: {str(error)}")
    return jsonify(create_response("error", error="Internal server error")), 500

if __name__ == '__main__':
    # Ensure base directory exists
    os.makedirs(BASE_DIRECTORY, exist_ok=True)
    
    logger.info(f"Starting Shell API server on {API_HOST}:{API_PORT}")
    logger.info(f"Base directory: {BASE_DIRECTORY}")
    
    app.run(host=API_HOST, port=API_PORT, debug=True)