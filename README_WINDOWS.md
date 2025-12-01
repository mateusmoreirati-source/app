# 🗺️ Roadmap System - Complete Windows Deployment Package

## 📦 What's Included

This package contains everything you need to deploy a professional project roadmap system on your Windows server.

```
📁 Deployment Package
│
├── 📂 backend/                    Backend API (FastAPI + Python)
├── 📂 frontend/                   Frontend UI (React)
├── 📄 WINDOWS_DEPLOYMENT_GUIDE.md Complete step-by-step guide (⭐ START HERE)
├── 📄 QUICK_START_WINDOWS.txt     Quick reference guide
├── 📄 windows_install.bat         Automated setup script
├── 📄 DEPLOYMENT.md               General deployment info
└── 📄 README_WINDOWS.md           This file
```

---

## 🎯 Quick Start (Choose Your Path)

### Path 1: Complete Beginner 👶
**Read this:** `WINDOWS_DEPLOYMENT_GUIDE.md`
- Full step-by-step instructions
- Includes all download links
- Screenshots and troubleshooting
- Estimated time: 45 minutes

### Path 2: Experienced User ⚡
**Read this:** `QUICK_START_WINDOWS.txt`
- Quick 5-step installation
- Essential information only
- Estimated time: 15 minutes

### Path 3: Super Fast (Already have prerequisites) 🚀
1. Run `windows_install.bat` as Administrator
2. Copy files to `C:\RoadmapSystem\`
3. Edit .env files with your IP
4. Run `start_backend.bat` and `start_frontend.bat`
5. Access at `http://YOUR_IP:3000`

---

## 🔗 Required Software (Free Downloads)

All links are to official sources:

| Software | Download Link | Purpose |
|----------|---------------|---------|
| **Python 3.11+** | https://www.python.org/downloads/ | Backend server |
| **Node.js 18+ LTS** | https://nodejs.org/ | Frontend server |
| **MongoDB** | https://www.mongodb.com/try/download/community | Database |
| **Git** (Optional) | https://git-scm.com/download/win | Version control |
| **NSSM** (Optional) | https://nssm.cc/download | Run as service |

⚠️ **Important:** When installing Python, CHECK the box "Add Python to PATH"

---

## ✨ System Features

### For Project Managers (Admin Users)
- ✅ Create, edit, and delete projects
- ✅ Upload bulk projects via CSV/Excel
- ✅ Export roadmap to PDF or JPG
- ✅ Manage team members (create users)
- ✅ Full control over project timeline

### For Team Members (Viewer Users)
- ✅ View real-time project roadmap
- ✅ See project assignments
- ✅ Track project timelines
- ✅ Monitor progress across sites

### Visual Features
- 📊 Gantt-style timeline chart
- 🎨 Color-coded sites (each location has unique color)
- 📅 Month-by-month visualization
- 🗓️ Multi-year navigation (2025, 2026, etc.)
- 🌙 Professional dark mode design
- 📱 Responsive layout (works on tablets too)

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────┐
│         Client Browsers (Port 3000)         │
│    (Your Team's Computers on Network)       │
└──────────────────┬──────────────────────────┘
                   │
                   │ HTTP Requests
                   ▼
┌─────────────────────────────────────────────┐
│      Windows Server (Your Computer)         │
│                                             │
│  ┌──────────────┐      ┌─────────────────┐ │
│  │   Frontend   │      │    Backend      │ │
│  │  React:3000  │─────▶│  FastAPI:8001   │ │
│  └──────────────┘      └────────┬────────┘ │
│                                 │          │
│                                 ▼          │
│                        ┌─────────────────┐ │
│                        │    MongoDB      │ │
│                        │   :27017        │ │
│                        └─────────────────┘ │
└─────────────────────────────────────────────┘
```

---

## 📋 Installation Checklist

Follow this checklist to ensure successful installation:

### Before Installation
- [ ] Windows 10/11 or Windows Server 2016+
- [ ] Administrator access to Windows
- [ ] Internet connection for downloads
- [ ] At least 2GB free disk space
- [ ] Know your network IP address

### Prerequisites Installation
- [ ] Python 3.11+ installed (with PATH)
- [ ] Node.js 18+ LTS installed
- [ ] MongoDB Community installed
- [ ] Yarn installed (`npm install -g yarn`)
- [ ] Computer restarted after installations

### Configuration
- [ ] Project files copied to `C:\RoadmapSystem\`
- [ ] Backend `.env` created and configured
- [ ] Frontend `.env` created with your IP
- [ ] Windows Firewall rules added (ports 3000, 8001)
- [ ] MongoDB service is running

### First Run
- [ ] Backend starts without errors
- [ ] Frontend compiles successfully
- [ ] Can access from server at `localhost:3000`
- [ ] Can access from other PC at `http://YOUR_IP:3000`
- [ ] Can login with admin@roadmap.com / admin123
- [ ] Admin password changed

---

## 🔧 Common Issues & Solutions

### Issue: "Python is not recognized as a command"
**Solution:**
1. Uninstall Python
2. Reinstall from https://www.python.org/downloads/
3. During installation, CHECK "Add Python to PATH"
4. Restart computer
5. Open new Command Prompt and test: `python --version`

### Issue: Cannot access from other computers
**Solution:**
1. Find your Windows IP:
   ```cmd
   ipconfig
   ```
   Look for "IPv4 Address"

2. Update frontend\.env:
   ```
   REACT_APP_BACKEND_URL=http://YOUR_ACTUAL_IP:8001
   ```

3. Check Windows Firewall:
   - Open "Windows Defender Firewall with Advanced Security"
   - Verify rules exist for ports 3000 and 8001
   - Or run: `windows_install.bat` as Administrator

4. Temporarily disable firewall to test:
   - If it works, the issue is firewall rules
   - Re-enable firewall and add proper rules

### Issue: MongoDB won't start
**Solution:**
1. Open Services (Win+R, type `services.msc`)
2. Find "MongoDB Server"
3. Right-click → Properties
4. Set "Startup type" to "Automatic"
5. Click "Start"
6. If error occurs, reinstall MongoDB

### Issue: Port 3000 or 8001 already in use
**Solution:**
```cmd
# Find what's using the port
netstat -ano | findstr :3000

# Kill the process (replace PID with actual number)
taskkill /PID 1234 /F
```

### Issue: CSV upload fails
**Check:**
- File has correct columns: Title, Assigned To, State, Start Date, Target Date, Site, Type
- Dates are in M/D/YYYY format
- File is .csv or .xlsx
- You're logged in as Admin user
- File size is under 10MB

---

## 🎓 Tutorial: First Time Setup

### 1. Access the Application
Open browser and go to:
```
http://localhost:3000
```
Or from another computer:
```
http://YOUR_SERVER_IP:3000
```

### 2. Login
```
Email: admin@roadmap.com
Password: admin123
```

### 3. Change Admin Password
- Click "Users" in top right
- Create a new admin user with YOUR email
- Log out and login with new user
- Delete the old admin@roadmap.com user

### 4. Create Team Users
- Click "Users"
- Click "Add User"
- Enter name, email, password
- Choose role:
  - **Admin**: Can add/edit/delete projects, manage users
  - **Viewer**: Can only view roadmap

### 5. Upload Your Projects
- Click "Upload CSV/Excel"
- Select your CSV file
- File should have columns:
  ```
  Title, Assigned To, State, Start Date, Target Date, Site, Type
  ```
- Projects will appear immediately

### 6. Add Project Manually
- Click "Add Project"
- Fill in all fields
- Click "Add Project"

### 7. Edit/Delete Projects
- Each project has edit (pencil) and delete (trash) icons
- Only admins can see these buttons
- Click to modify or remove projects

### 8. Navigate Years
- Use < and > buttons to switch between years
- Roadmap automatically filters projects by selected year

### 9. Export Roadmap
- Click "Export PDF" for PDF file
- Click "Export JPG" for image file
- Great for presentations and reports

---

## 💾 Backup Your Data

### Automatic Backup Script

Create `C:\RoadmapSystem\backup.bat`:
```batch
@echo off
set BACKUP_DIR=C:\RoadmapBackups\%date:~-4,4%-%date:~-10,2%-%date:~-7,2%
if not exist "%BACKUP_DIR%" mkdir "%BACKUP_DIR%"
"C:\Program Files\MongoDB\Server\6.0\bin\mongodump.exe" --db roadmap_system --out "%BACKUP_DIR%"
echo Backup completed: %BACKUP_DIR%
pause
```

### Schedule Automatic Backups
1. Open Task Scheduler (Win+R, type `taskschd.msc`)
2. Create Basic Task
3. Name: "Roadmap Daily Backup"
4. Trigger: Daily at 2:00 AM
5. Action: Start a program
6. Program: `C:\RoadmapSystem\backup.bat`
7. Finish

### Restore from Backup
```cmd
"C:\Program Files\MongoDB\Server\6.0\bin\mongorestore.exe" --db roadmap_system "C:\RoadmapBackups\2025-01-15\roadmap_system"
```

---

## 🔒 Security Checklist

After installation, secure your system:

- [ ] Changed default admin password
- [ ] Created unique SECRET_KEY in backend\.env
- [ ] Updated Windows (Windows Update)
- [ ] Antivirus software installed and updated
- [ ] MongoDB password protected (advanced)
- [ ] HTTPS enabled (production, advanced)
- [ ] Regular backups scheduled
- [ ] Viewer users for read-only access
- [ ] Strong passwords for all users

---

## 🚀 Run as Windows Service (Always On)

To keep the system running even after restart:

### Option 1: NSSM (Recommended)
1. Download NSSM: https://nssm.cc/download
2. Extract to `C:\nssm\`
3. Open Command Prompt as Administrator

Install Backend Service:
```cmd
C:\nssm\nssm.exe install RoadmapBackend
```
- Path: `C:\RoadmapSystem\backend\venv\Scripts\python.exe`
- Startup dir: `C:\RoadmapSystem\backend`
- Arguments: `-m uvicorn server:app --host 0.0.0.0 --port 8001`

Install Frontend Service:
```cmd
C:\nssm\nssm.exe install RoadmapFrontend
```
- Path: `C:\Program Files\nodejs\node.exe`
- Startup dir: `C:\RoadmapSystem\frontend`
- Arguments: `node_modules\yarn\bin\yarn.js start`

Start Services:
```cmd
net start RoadmapBackend
net start RoadmapFrontend
```

### Manage Services
```cmd
# Stop services
net stop RoadmapBackend
net stop RoadmapFrontend

# Remove services
C:\nssm\nssm.exe remove RoadmapBackend confirm
C:\nssm\nssm.exe remove RoadmapFrontend confirm
```

---

## 📞 Getting Help

If you encounter issues:

1. **Check the guides:**
   - WINDOWS_DEPLOYMENT_GUIDE.md (detailed)
   - This README (overview)
   - QUICK_START_WINDOWS.txt (quick reference)

2. **Verify checklist above**

3. **Check logs:**
   - Backend: Look at Command Prompt window running backend
   - Frontend: Look at Command Prompt window running frontend
   - MongoDB: Check Services and Event Viewer

4. **Common fixes:**
   - Restart the servers (Ctrl+C in Command Prompt, run start scripts again)
   - Restart MongoDB service
   - Clear browser cache
   - Check IP address hasn't changed

---

## 📊 System Requirements

### Minimum Requirements
- **OS**: Windows 10 or Windows Server 2016
- **RAM**: 4GB
- **Disk Space**: 2GB
- **CPU**: Dual-core 2.0GHz
- **Network**: Local network (LAN)

### Recommended Requirements
- **OS**: Windows 11 or Windows Server 2019+
- **RAM**: 8GB
- **Disk Space**: 10GB (for backups)
- **CPU**: Quad-core 2.5GHz+
- **Network**: Gigabit Ethernet

### Supported Browsers
- Chrome 90+
- Edge 90+
- Firefox 88+
- Safari 14+

---

## 🎉 You're All Set!

Once installed, you'll have a professional roadmap system that:
- Shows all your projects in a visual timeline
- Updates in real-time for all users
- Exports professional PDF reports
- Manages user access and permissions
- Runs 24/7 on your Windows server

**Access URL**: `http://YOUR_SERVER_IP:3000`

**Default Login**: admin@roadmap.com / admin123

Enjoy your new roadmap system! 🚀

---

## 📚 Documentation Files

- **WINDOWS_DEPLOYMENT_GUIDE.md** - Complete step-by-step installation (Best for beginners)
- **QUICK_START_WINDOWS.txt** - Quick reference guide (Experienced users)
- **DEPLOYMENT.md** - General deployment info (Linux, Docker, etc.)
- **README_WINDOWS.md** - This file (Overview and reference)

Start with WINDOWS_DEPLOYMENT_GUIDE.md for the most detailed instructions.
