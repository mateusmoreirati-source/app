@echo off
echo ============================================
echo   Roadmap System - Windows Quick Setup
echo ============================================
echo.

REM Check if running as administrator
net session >nul 2>&1
if %errorLevel% neq 0 (
    echo ERROR: Please run this script as Administrator
    echo Right-click on this file and select "Run as administrator"
    pause
    exit /b 1
)

echo Step 1: Checking installations...
echo.

REM Check Python
python --version >nul 2>&1
if %errorLevel% neq 0 (
    echo [X] Python not found. Please install Python 3.11+ from https://www.python.org/downloads/
    echo     Make sure to check "Add Python to PATH" during installation
    pause
    exit /b 1
) else (
    echo [OK] Python installed
    python --version
)

REM Check Node.js
node --version >nul 2>&1
if %errorLevel% neq 0 (
    echo [X] Node.js not found. Please install Node.js LTS from https://nodejs.org/
    pause
    exit /b 1
) else (
    echo [OK] Node.js installed
    node --version
)

REM Check MongoDB
mongod --version >nul 2>&1
if %errorLevel% neq 0 (
    echo [X] MongoDB not found. Please install MongoDB from https://www.mongodb.com/try/download/community
    pause
    exit /b 1
) else (
    echo [OK] MongoDB installed
)

REM Check Yarn
yarn --version >nul 2>&1
if %errorLevel% neq 0 (
    echo [!] Yarn not found. Installing Yarn globally...
    npm install -g yarn
) else (
    echo [OK] Yarn installed
    yarn --version
)

echo.
echo ============================================
echo   All prerequisites are installed!
echo ============================================
echo.

REM Get server IP
echo Detecting your server IP address...
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /c:"IPv4 Address"') do (
    set SERVER_IP=%%a
    goto :ip_found
)
:ip_found
set SERVER_IP=%SERVER_IP:~1%
echo Your server IP: %SERVER_IP%
echo.

echo Step 2: Setting up project structure...
echo.

set PROJECT_DIR=C:\RoadmapSystem

if not exist "%PROJECT_DIR%" (
    mkdir "%PROJECT_DIR%"
    echo Created %PROJECT_DIR%
)

cd /d "%PROJECT_DIR%"

echo.
echo ============================================
echo   Project directory ready: %PROJECT_DIR%
echo ============================================
echo.

echo Next steps:
echo.
echo 1. Copy your project files to:
echo    - Backend files to: %PROJECT_DIR%\backend
echo    - Frontend files to: %PROJECT_DIR%\frontend
echo.
echo 2. Create backend\.env file with:
echo    MONGO_URL=mongodb://localhost:27017
echo    DB_NAME=roadmap_system
echo    CORS_ORIGINS=*
echo    SECRET_KEY=your-secret-key-here
echo.
echo 3. Create frontend\.env file with:
echo    REACT_APP_BACKEND_URL=http://%SERVER_IP%:8001
echo    WDS_SOCKET_PORT=0
echo.
echo 4. Run start_backend.bat to start backend server
echo 5. Run start_frontend.bat to start frontend server
echo.

REM Create start scripts
echo Creating startup scripts...

REM Backend start script
(
echo @echo off
echo cd /d "%PROJECT_DIR%\backend"
echo if not exist venv (
echo     echo Creating virtual environment...
echo     python -m venv venv
echo )
echo call venv\Scripts\activate
echo echo Installing/updating dependencies...
echo pip install -q fastapi uvicorn motor pymongo pydantic python-dotenv passlib bcrypt pyjwt python-jose pandas openpyxl xlrd python-multipart
echo echo.
echo echo ============================================
echo echo   Starting Roadmap Backend Server
echo echo ============================================
echo echo.
echo uvicorn server:app --host 0.0.0.0 --port 8001 --reload
) > "%PROJECT_DIR%\start_backend.bat"

REM Frontend start script
(
echo @echo off
echo cd /d "%PROJECT_DIR%\frontend"
echo echo.
echo echo ============================================
echo echo   Starting Roadmap Frontend Server
echo echo ============================================
echo echo.
echo yarn start
) > "%PROJECT_DIR%\start_frontend.bat"

REM Create firewall rules
echo.
echo Step 3: Creating Windows Firewall rules...
echo.

netsh advfirewall firewall show rule name="Roadmap Backend" >nul 2>&1
if %errorLevel% neq 0 (
    netsh advfirewall firewall add rule name="Roadmap Backend" dir=in action=allow protocol=TCP localport=8001
    echo [OK] Backend firewall rule created (port 8001)
) else (
    echo [OK] Backend firewall rule already exists
)

netsh advfirewall firewall show rule name="Roadmap Frontend" >nul 2>&1
if %errorLevel% neq 0 (
    netsh advfirewall firewall add rule name="Roadmap Frontend" dir=in action=allow protocol=TCP localport=3000
    echo [OK] Frontend firewall rule created (port 3000)
) else (
    echo [OK] Frontend firewall rule already exists
)

echo.
echo ============================================
echo   Setup Complete!
echo ============================================
echo.
echo Created files:
echo   - %PROJECT_DIR%\start_backend.bat
echo   - %PROJECT_DIR%\start_frontend.bat
echo.
echo Your server IP: %SERVER_IP%
echo Access URL: http://%SERVER_IP%:3000
echo.
echo Follow the WINDOWS_DEPLOYMENT_GUIDE.md for detailed instructions.
echo.
pause
