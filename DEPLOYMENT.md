# Roadmap System - Deployment Guide

## Overview
A comprehensive project roadmap management system with real-time collaboration, dark mode design, and multi-user support.

## Features
✅ **Authentication**: JWT-based with Admin and Viewer roles
✅ **Project Management**: CRUD operations, alphabetical sorting
✅ **Timeline Visualization**: Gantt-style chart with monthly view
✅ **Multi-Year Navigation**: Switch between years dynamically
✅ **Site Color Coding**: Unique colors for each location
✅ **CSV/Excel Upload**: Bulk import projects
✅ **Export**: PDF and JPG export functionality
✅ **User Management**: Admin can create/delete users
✅ **Real-time Updates**: 3-second polling for instant synchronization
✅ **Dark Mode**: Modern, professional dark theme

## Tech Stack
- **Backend**: FastAPI (Python)
- **Frontend**: React 19
- **Database**: MongoDB
- **Styling**: TailwindCSS + shadcn/ui components

## Default Credentials
```
Email: admin@roadmap.com
Password: admin123
```

## Local Network Deployment

### Prerequisites
- Python 3.11+
- Node.js 18+
- MongoDB 4.4+
- Yarn package manager

### Step 1: Clone and Setup

```bash
# Navigate to project directory
cd /app

# Install backend dependencies
cd backend
pip install -r requirements.txt

# Install frontend dependencies
cd ../frontend
yarn install
```

### Step 2: Configure Environment

**Backend (.env)**
```bash
# /app/backend/.env
MONGO_URL="mongodb://localhost:27017"
DB_NAME="roadmap_system"
CORS_ORIGINS="*"
SECRET_KEY="your-secret-key-here"
```

**Frontend (.env)**
```bash
# /app/frontend/.env
REACT_APP_BACKEND_URL=http://YOUR_SERVER_IP:8001
```
Replace `YOUR_SERVER_IP` with your server's local network IP (e.g., 192.168.1.100)

### Step 3: Start Services

**Start MongoDB** (if not running)
```bash
# On Ubuntu/Debian
sudo systemctl start mongod

# On macOS with Homebrew
brew services start mongodb-community
```

**Start Backend**
```bash
cd /app/backend
uvicorn server:app --host 0.0.0.0 --port 8001
```

**Start Frontend** (in a new terminal)
```bash
cd /app/frontend
yarn start
```

### Step 4: Access the Application

From any device on your local network:
```
http://YOUR_SERVER_IP:3000
```

## Production Deployment Options

### Option 1: Docker Deployment

```bash
# Backend Dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY backend/requirements.txt .
RUN pip install -r requirements.txt
COPY backend/ .
CMD ["uvicorn", "server:app", "--host", "0.0.0.0", "--port", "8001"]

# Frontend Dockerfile
FROM node:18-alpine
WORKDIR /app
COPY frontend/package.json frontend/yarn.lock ./
RUN yarn install
COPY frontend/ .
RUN yarn build
CMD ["npx", "serve", "-s", "build", "-l", "3000"]
```

```yaml
# docker-compose.yml
version: '3.8'
services:
  mongodb:
    image: mongo:latest
    ports:
      - "27017:27017"
    volumes:
      - mongo_data:/data/db

  backend:
    build: ./backend
    ports:
      - "8001:8001"
    environment:
      - MONGO_URL=mongodb://mongodb:27017
    depends_on:
      - mongodb

  frontend:
    build: ./frontend
    ports:
      - "3000:3000"
    environment:
      - REACT_APP_BACKEND_URL=http://YOUR_SERVER_IP:8001

volumes:
  mongo_data:
```

Run with:
```bash
docker-compose up -d
```

### Option 2: Systemd Services (Linux)

**Backend Service** (`/etc/systemd/system/roadmap-backend.service`)
```ini
[Unit]
Description=Roadmap Backend API
After=network.target mongodb.service

[Service]
Type=simple
User=your-user
WorkingDirectory=/app/backend
Environment="PATH=/usr/local/bin:/usr/bin:/bin"
ExecStart=/usr/local/bin/uvicorn server:app --host 0.0.0.0 --port 8001
Restart=always

[Install]
WantedBy=multi-user.target
```

**Frontend Service** (`/etc/systemd/system/roadmap-frontend.service`)
```ini
[Unit]
Description=Roadmap Frontend
After=network.target

[Service]
Type=simple
User=your-user
WorkingDirectory=/app/frontend
Environment="PATH=/usr/local/bin:/usr/bin:/bin"
ExecStart=/usr/bin/yarn start
Restart=always

[Install]
WantedBy=multi-user.target
```

Enable and start:
```bash
sudo systemctl enable roadmap-backend roadmap-frontend
sudo systemctl start roadmap-backend roadmap-frontend
```

## User Management

### Creating Admin User
Admin users are created through the User Management page (admin-only access).

### Creating Viewer User
Viewers have read-only access and cannot create, edit, or delete projects.

## CSV Upload Format

Your CSV file should have the following columns:
```csv
Title,Assigned To,State,Start Date,Target Date,Site,Type
Project Name,Team Member,In Progress,03/04/2025,12/18/2025,Location,Owner
```

**Supported States**: New, In Progress, On Hold, Completed
**Supported Types**: Owner, Support
**Date Format**: M/D/YYYY or DD/MM/YYYY (system converts automatically)

## Firewall Configuration

Allow access to required ports:

```bash
# Ubuntu/Debian
sudo ufw allow 3000/tcp
sudo ufw allow 8001/tcp

# CentOS/RHEL
sudo firewall-cmd --permanent --add-port=3000/tcp
sudo firewall-cmd --permanent --add-port=8001/tcp
sudo firewall-cmd --reload
```

## Troubleshooting

### Backend not starting
```bash
# Check logs
tail -f /var/log/roadmap-backend.log

# Verify MongoDB connection
mongo --eval "db.adminCommand('ping')"
```

### Frontend cannot connect to backend
- Verify `REACT_APP_BACKEND_URL` in frontend/.env
- Check firewall settings
- Ensure backend is running on 0.0.0.0 (not 127.0.0.1)

### CSV upload fails
- Verify file format matches expected columns
- Check file size (max 10MB recommended)
- Ensure admin user is logged in

## Backup and Restore

### Backup MongoDB
```bash
mongodump --db roadmap_system --out /backup/roadmap_$(date +%Y%m%d)
```

### Restore MongoDB
```bash
mongorestore --db roadmap_system /backup/roadmap_20240101/roadmap_system
```

## Security Best Practices

1. **Change default admin password immediately**
2. **Use strong SECRET_KEY** in backend/.env
3. **Enable HTTPS** in production with reverse proxy (nginx/Apache)
4. **Restrict CORS_ORIGINS** to specific domains
5. **Regular MongoDB backups**
6. **Keep dependencies updated**

## Support and Maintenance

For issues or questions, check:
- Application logs in `/var/log/`
- MongoDB logs
- Browser console for frontend errors

## License
All rights reserved.
