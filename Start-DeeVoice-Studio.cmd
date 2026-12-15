@echo off
setlocal
cd /d "%~dp0"
where py >nul 2>nul
if errorlevel 1 (
  echo Python 3 is required for the local edition. Install it from https://www.python.org/downloads/windows/.
  pause
  exit /b 1
)
py -3 -c "import sys; sys.exit(sys.version_info.major != 3)"
if errorlevel 1 (
  echo Python 3 could not start. Install Python 3 and try again.
  pause
  exit /b 1
)
echo Open http://localhost:8765/ in your browser. Press Ctrl+C here to stop.
py -3 -m http.server 8765 --bind 127.0.0.1
if errorlevel 1 pause
