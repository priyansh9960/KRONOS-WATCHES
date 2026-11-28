"""
Kronos Luxury Watch Showcase - Local Preview Server
Serves the 3D watch showcase with proper MIME types and automatic port selection.
"""
import http.server
import socketserver
import os
import sys

DEFAULT_PORT = 8080
MAX_PORT_ATTEMPTS = 50
DIRECTORY = os.path.dirname(os.path.abspath(__file__))

class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)

    def end_headers(self):
        # Enable CORS and disable aggressive caching for local development
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Cache-Control', 'no-store, no-cache, must-revalidate')
        super().end_headers()

def start_server():
    os.chdir(DIRECTORY)
    
    # Allow specifying a custom port as an argument: python server.py 8081
    start_port = DEFAULT_PORT
    if len(sys.argv) > 1:
        try:
            start_port = int(sys.argv[1])
        except ValueError:
            print(f"Invalid port argument '{sys.argv[1]}', using default {DEFAULT_PORT}.")
            start_port = DEFAULT_PORT

    httpd = None
    selected_port = start_port

    socketserver.TCPServer.allow_reuse_address = True

    for port in range(start_port, start_port + MAX_PORT_ATTEMPTS):
        try:
            httpd = socketserver.TCPServer(("", port), Handler)
            selected_port = port
            break
        except OSError as e:
            if e.winerror == 10048 or getattr(e, 'errno', None) in (48, 98):
                # Port already in use, try next
                continue
            raise

    if not httpd:
        print(f"Error: Could not find an available port in range {start_port}-{start_port + MAX_PORT_ATTEMPTS - 1}.")
        sys.exit(1)

    if selected_port != start_port:
        print(f"Port {start_port} is already in use by another application.")
        print(f"--> Automatically switched to available port: {selected_port}")

    print(f"\n=======================================================")
    print(f" Kronos 3D Luxury Watch Showcase running at:")
    print(f" http://localhost:{selected_port}")
    print(f"=======================================================")
    print("Press Ctrl+C to stop the server.\n")

    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nServer stopped.")
    finally:
        httpd.server_close()
        sys.exit(0)

if __name__ == '__main__':
    start_server()
