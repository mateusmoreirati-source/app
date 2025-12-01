# Windows Server Deployment Guide - Roadmap System

## Complete Step-by-Step Installation for Windows

This guide will help you deploy the Roadmap System on a Windows Server or Windows PC that will act as a server for your local network.

---

## 📋 Prerequisites Downloads

### 1. **Python 3.11+**
- **Download**: https://www.python.org/downloads/
- Click "Download Python 3.11.x" (or latest 3.11+ version)
- **Important**: During installation, CHECK "Add Python to PATH"

### 2. **Node.js 18+ LTS**
- **Download**: https://nodejs.org/
- Download the "LTS" version (recommended)
- Use default installation settings

### 3. **MongoDB Community Edition**
- **Download**: https://www.mongodb.com/try/download/community
- Select: Windows x64, MSI installer
- During installation:
  - Choose "Complete" installation
  - Install MongoDB as a Service (keep checked)
  - Install MongoDB Compass (optional, useful for viewing data)

### 4. **Git for Windows**
- **Download**: https://git-scm.com/download/win
- Use default installation settings

### 5. **Visual Studio Code (Optional but Recommended)**
- **Download**: https://code.visualstudio.com/
- For editing configuration files

---

## 🛠️ Step-by-Step Installation

### **STEP 1: Verify Installations**

Open **Command Prompt** (cmd) and verify each installation:

```cmd
python --version
```
Should show: Python 3.11.x or higher

```cmd
node --version
```
Should show: v18.x.x or higher

```cmd
npm --version
```
Should show: 9.x.x or higher

```cmd
mongod --version
```
Should show: db version v6.x.x or higher

---

### **STEP 2: Install Yarn Package Manager**

Open **Command Prompt as Administrator** and run:

```cmd
npm install -g yarn
```

Verify installation:
```cmd
yarn --version
```

---

### **STEP 3: Create Project Directory**

1. Create a folder for the project. For example:
```cmd
mkdir C:\RoadmapSystem
cd C:\RoadmapSystem
```

2. Create backend and frontend folders:
```cmd
mkdir backend
mkdir frontend
```

---

### **STEP 4: Download Project Files**

You have two options:

#### **Option A: If you have the project files**
Copy all files from `/app/backend` to `C:\RoadmapSystem\backend`
Copy all files from `/app/frontend` to `C:\RoadmapSystem\frontend`

#### **Option B: Create files manually**

I'll provide the key files you need to create:

**Backend Files:**
- `server.py` (main backend file)
- `requirements.txt` (Python dependencies)
- `.env` (configuration)

**Frontend Files:**
- All React source files in `src/` folder
- `package.json` (Node dependencies)
- `.env` (configuration)

---

### **STEP 5: Setup Backend**

1. Navigate to backend folder:
```cmd
cd C:\RoadmapSystem\backend
```

2. Create a virtual environment (recommended):
```cmd
python -m venv venv
```

3. Activate virtual environment:
```cmd
venv\Scripts\activate
```
Your prompt should now show `(venv)`

4. Install Python dependencies:
```cmd
pip install fastapi uvicorn motor pymongo pydantic python-dotenv passlib bcrypt pyjwt python-jose pandas openpyxl xlrd python-multipart
```

5. Create `.env` file in `C:\RoadmapSystem\backend\.env`:
```
MONGO_URL=mongodb://localhost:27017
DB_NAME=roadmap_system
CORS_ORIGINS=*
SECRET_KEY=your-super-secret-key-change-this-in-production
```

---

### **STEP 6: Setup Frontend**

1. Open a NEW Command Prompt window
2. Navigate to frontend folder:
```cmd
cd C:\RoadmapSystem\frontend
```

3. Install dependencies (this may take 5-10 minutes):
```cmd
yarn install
```

4. Find your Windows server's IP address:
```cmd
ipconfig
```
Look for "IPv4 Address" under your active network adapter (e.g., `192.168.1.100`)

5. Create/Edit `.env` file in `C:\RoadmapSystem\frontend\.env`:
```
REACT_APP_BACKEND_URL=http://YOUR_IP_ADDRESS:8001
WDS_SOCKET_PORT=0
```
**Important**: Replace `YOUR_IP_ADDRESS` with the IP from step 4

---

### **STEP 7: Configure Windows Firewall**

1. Open **Windows Defender Firewall with Advanced Security**
   - Press Windows key, type "Windows Firewall"
   - Click "Advanced settings"

2. Create inbound rule for Backend (Port 8001):
   - Click "Inbound Rules" → "New Rule"
   - Rule Type: Port → Next
   - Protocol: TCP, Specific local ports: 8001 → Next
   - Action: Allow the connection → Next
   - Profile: Check all (Domain, Private, Public) → Next
   - Name: "Roadmap Backend" → Finish

3. Create inbound rule for Frontend (Port 3000):
   - Repeat above steps but use port 3000
   - Name: "Roadmap Frontend"

---

### **STEP 8: Start MongoDB**

MongoDB should already be running as a Windows Service. To verify:

1. Press Windows + R, type `services.msc`, press Enter
2. Look for "MongoDB Server" in the list
3. Make sure Status is "Running"
4. If not running, right-click → Start

---

### **STEP 9: Start Backend Server**

1. Open Command Prompt
2. Navigate to backend:
```cmd
cd C:\RoadmapSystem\backend
```

3. Activate virtual environment:
```cmd
venv\Scripts\activate
```

4. Start the backend:
```cmd
uvicorn server:app --host 0.0.0.0 --port 8001 --reload
```

You should see:
```
INFO:     Uvicorn running on http://0.0.0.0:8001 (Press CTRL+C to quit)
INFO:     Started reloader process
INFO:     Started server process
INFO:     Waiting for application startup.
INFO:     Application startup complete.
```

**Keep this window open!**

---

### **STEP 10: Start Frontend Server**

1. Open a NEW Command Prompt window
2. Navigate to frontend:
```cmd
cd C:\RoadmapSystem\frontend
```

3. Start the frontend:
```cmd
yarn start
```

Wait for:
```
Compiled successfully!

You can now view frontend in the browser.

  Local:            http://localhost:3000
  On Your Network:  http://192.168.1.100:3000
```

A browser window should open automatically.

**Keep this window open!**

---

### **STEP 11: Access the Application**

#### **From the Server Computer:**
Open browser and go to:
```
http://localhost:3000
```

#### **From Other Computers on Your Network:**
Open browser and go to:
```
http://YOUR_SERVER_IP:3000
```
Example: `http://192.168.1.100:3000`

#### **Default Login Credentials:**
```
Email: admin@roadmap.com
Password: admin123
```

---

## 🎯 Running as Background Services (Always On)

### Option 1: Using NSSM (Recommended)

**NSSM** (Non-Sucking Service Manager) allows you to run the backend and frontend as Windows services.

1. **Download NSSM**:
   - https://nssm.cc/download
   - Extract `nssm.exe` to `C:\nssm\`

2. **Create Backend Service**:
```cmd
C:\nssm\nssm.exe install RoadmapBackend
```
- Path: `C:\RoadmapSystem\backend\venv\Scripts\python.exe`
- Startup directory: `C:\RoadmapSystem\backend`
- Arguments: `-m uvicorn server:app --host 0.0.0.0 --port 8001`
- Click "Install service"

3. **Create Frontend Service**:
```cmd
C:\nssm\nssm.exe install RoadmapFrontend
```
- Path: `C:\Program Files\nodejs\node.exe`
- Startup directory: `C:\RoadmapSystem\frontend`
- Arguments: `C:\Users\YOUR_USERNAME\AppData\Roaming\npm\node_modules\yarn\bin\yarn.js start`
- Click "Install service"

4. **Start Services**:
```cmd
net start RoadmapBackend
net start RoadmapFrontend
```

### Option 2: Using Task Scheduler

1. Open **Task Scheduler** (Windows + R, type `taskschd.msc`)

2. **Create Backend Task**:
   - Action → Create Task
   - General Tab:
     - Name: "Roadmap Backend"
     - Check "Run whether user is logged on or not"
     - Configure for: Windows 10/11
   - Triggers Tab:
     - New → At startup
   - Actions Tab:
     - New → Start a program
     - Program: `C:\RoadmapSystem\backend\venv\Scripts\python.exe`
     - Arguments: `-m uvicorn server:app --host 0.0.0.0 --port 8001`
     - Start in: `C:\RoadmapSystem\backend`
   - Click OK

3. **Create Frontend Task** (similar steps with yarn start)

---

## 📤 Uploading Your CSV Data

1. Log in as admin
2. Click "Upload CSV/Excel" button
3. Select your CSV file (should have columns: Title, Assigned To, State, Start Date, Target Date, Site, Type)
4. Click upload
5. Projects will appear automatically on the roadmap

---

## 🔧 Troubleshooting

### **"Port 8001 is already in use"**
```cmd
netstat -ano | findstr :8001
taskkill /PID <PID_NUMBER> /F
```

### **"Port 3000 is already in use"**
```cmd
netstat -ano | findstr :3000
taskkill /PID <PID_NUMBER> /F
```

### **Cannot access from other computers**
1. Verify Windows Firewall rules are created
2. Check if server and client are on the same network
3. Try temporarily disabling Windows Firewall to test
4. Make sure you're using the correct IP address

### **MongoDB not starting**
1. Open Services (`services.msc`)
2. Find "MongoDB Server"
3. Right-click → Properties
4. Startup type: Automatic
5. Click Start

### **Backend errors**
Check backend window for error messages. Common issues:
- MongoDB not running
- Wrong MongoDB URL in .env
- Missing Python packages (reinstall with pip)

### **Frontend errors**
- Check `.env` has correct `REACT_APP_BACKEND_URL`
- Clear browser cache
- Try `yarn install` again
- Delete `node_modules` folder and reinstall: `yarn install`

---

## 🔒 Security Recommendations

1. **Change default admin password immediately**
2. **Update SECRET_KEY in backend\.env** to a random string
3. **Use antivirus software** on the Windows server
4. **Keep Windows updated**
5. **Regular backups** of MongoDB data

---

## 💾 Backup MongoDB Data

### Manual Backup:
```cmd
"C:\Program Files\MongoDB\Server\6.0\bin\mongodump.exe" --db roadmap_system --out C:\Backups\roadmap_backup
```

### Restore Backup:
```cmd
"C:\Program Files\MongoDB\Server\6.0\bin\mongorestore.exe" --db roadmap_system C:\Backups\roadmap_backup\roadmap_system
```

### Automated Backup Script:
Create `backup.bat`:
```batch
@echo off
set BACKUP_DIR=C:\Backups\Roadmap_%date:~-4,4%%date:~-10,2%%date:~-7,2%
"C:\Program Files\MongoDB\Server\6.0\bin\mongodump.exe" --db roadmap_system --out "%BACKUP_DIR%"
echo Backup completed to %BACKUP_DIR%
```

Schedule this with Task Scheduler to run daily.

---

## 📞 Support Checklist

If you encounter issues, check:
- [ ] Python installed and in PATH
- [ ] Node.js and Yarn installed
- [ ] MongoDB service running
- [ ] Windows Firewall rules created
- [ ] Both backend and frontend servers running
- [ ] Correct IP address in frontend .env
- [ ] All computers on same network
- [ ] No antivirus blocking ports 3000 or 8001

---

## 🎉 You're Done!

Your Roadmap System is now running on your Windows server and accessible to anyone on your local network!

**Access URL**: `http://YOUR_SERVER_IP:3000`
**Login**: admin@roadmap.com / admin123

Enjoy your new roadmap system! 🚀
