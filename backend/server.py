from fastapi import FastAPI, APIRouter, HTTPException, Depends, UploadFile, File, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import jwt
from passlib.context import CryptContext
import pandas as pd
import io
from fastapi.responses import StreamingResponse

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Security
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()
SECRET_KEY = os.environ.get('SECRET_KEY', 'roadmap-secret-key-change-in-production')
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 7  # 7 days

# Create the main app
app = FastAPI()
api_router = APIRouter(prefix="/api")

# ============ MODELS ============

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: EmailStr
    name: str
    role: str = "viewer"  # "admin" or "viewer"
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class UserCreate(BaseModel):
    email: EmailStr
    name: str
    password: str
    role: str = "viewer"

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str
    user: User

class Project(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    assigned_to: str
    state: str
    start_date: str  # DD/MM/YYYY
    target_date: str  # DD/MM/YYYY
    site: str
    type: str
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    updated_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class ProjectCreate(BaseModel):
    title: str
    assigned_to: str
    state: str
    start_date: str
    target_date: str
    site: str
    type: str

class ProjectUpdate(BaseModel):
    title: Optional[str] = None
    assigned_to: Optional[str] = None
    state: Optional[str] = None
    start_date: Optional[str] = None
    target_date: Optional[str] = None
    site: Optional[str] = None
    type: Optional[str] = None

class SiteColor(BaseModel):
    model_config = ConfigDict(extra="ignore")
    site: str
    color: str

# ============ AUTH HELPERS ============

def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    return pwd_context.hash(password)

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid authentication credentials")
        
        user = await db.users.find_one({"id": user_id}, {"_id": 0})
        if user is None:
            raise HTTPException(status_code=401, detail="User not found")
        return User(**user)
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token has expired")
    except jwt.JWTError:
        raise HTTPException(status_code=401, detail="Could not validate credentials")

async def get_current_admin(current_user: User = Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not enough permissions")
    return current_user

# ============ DATE CONVERSION ============

def parse_date(date_str: str) -> str:
    """Parse various date formats and return DD/MM/YYYY"""
    try:
        # Try M/D/YYYY format (from CSV)
        if '/' in date_str:
            parts = date_str.split('/')
            if len(parts) == 3:
                # Check if it's already DD/MM/YYYY or M/D/YYYY
                if int(parts[0]) > 12:  # Day is first
                    return date_str if len(parts[0]) == 2 else f"{int(parts[0]):02d}/{int(parts[1]):02d}/{parts[2]}"
                else:  # Month is first (M/D/YYYY)
                    month, day, year = parts
                    return f"{int(day):02d}/{int(month):02d}/{year}"
        return date_str
    except:
        return date_str

# ============ AUTH ROUTES ============

@api_router.post("/auth/register", response_model=User)
async def register(user_data: UserCreate, current_admin: User = Depends(get_current_admin)):
    # Check if user exists
    existing_user = await db.users.find_one({"email": user_data.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Create user
    user_dict = user_data.model_dump()
    password = user_dict.pop("password")
    user_dict["password_hash"] = get_password_hash(password)
    user = User(**user_dict)
    
    await db.users.insert_one(user.model_dump())
    return user

@api_router.post("/auth/login", response_model=Token)
async def login(user_data: UserLogin):
    user = await db.users.find_one({"email": user_data.email}, {"_id": 0})
    if not user or not verify_password(user_data.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Incorrect email or password")
    
    access_token = create_access_token(data={"sub": user["id"]})
    user_obj = User(**user)
    return Token(access_token=access_token, token_type="bearer", user=user_obj)

@api_router.get("/auth/me", response_model=User)
async def get_me(current_user: User = Depends(get_current_user)):
    return current_user

# ============ USER MANAGEMENT ============

@api_router.get("/users", response_model=List[User])
async def get_users(current_admin: User = Depends(get_current_admin)):
    users = await db.users.find({}, {"_id": 0, "password_hash": 0}).to_list(1000)
    return [User(**user) for user in users]

@api_router.delete("/users/{user_id}")
async def delete_user(user_id: str, current_admin: User = Depends(get_current_admin)):
    result = await db.users.delete_one({"id": user_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    return {"message": "User deleted successfully"}

# ============ PROJECT ROUTES ============

@api_router.get("/projects", response_model=List[Project])
async def get_projects(current_user: User = Depends(get_current_user)):
    projects = await db.projects.find({}, {"_id": 0}).to_list(10000)
    return [Project(**project) for project in projects]

@api_router.post("/projects", response_model=Project)
async def create_project(project_data: ProjectCreate, current_admin: User = Depends(get_current_admin)):
    project_dict = project_data.model_dump()
    project_dict["start_date"] = parse_date(project_dict["start_date"])
    project_dict["target_date"] = parse_date(project_dict["target_date"])
    project = Project(**project_dict)
    await db.projects.insert_one(project.model_dump())
    return project

@api_router.put("/projects/{project_id}", response_model=Project)
async def update_project(
    project_id: str,
    project_data: ProjectUpdate,
    current_admin: User = Depends(get_current_admin)
):
    update_data = {k: v for k, v in project_data.model_dump().items() if v is not None}
    if "start_date" in update_data:
        update_data["start_date"] = parse_date(update_data["start_date"])
    if "target_date" in update_data:
        update_data["target_date"] = parse_date(update_data["target_date"])
    update_data["updated_at"] = datetime.now(timezone.utc).isoformat()
    
    result = await db.projects.update_one({"id": project_id}, {"$set": update_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Project not found")
    
    updated_project = await db.projects.find_one({"id": project_id}, {"_id": 0})
    return Project(**updated_project)

@api_router.delete("/projects/{project_id}")
async def delete_project(project_id: str, current_admin: User = Depends(get_current_admin)):
    result = await db.projects.delete_one({"id": project_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Project not found")
    return {"message": "Project deleted successfully"}

# ============ BULK UPLOAD ============

@api_router.post("/projects/upload")
async def upload_projects(file: UploadFile = File(...), current_admin: User = Depends(get_current_admin)):
    try:
        contents = await file.read()
        
        # Parse file based on extension
        if file.filename.endswith('.csv'):
            df = pd.read_csv(io.BytesIO(contents))
        elif file.filename.endswith(('.xlsx', '.xls')):
            df = pd.read_excel(io.BytesIO(contents))
        else:
            raise HTTPException(status_code=400, detail="File must be CSV or Excel format")
        
        # Map columns (handle different naming)
        column_mapping = {
            'Title': 'title',
            'Assigned To': 'assigned_to',
            'State': 'state',
            'Start Date': 'start_date',
            'Target Date': 'target_date',
            'Site': 'site',
            'Type': 'type'
        }
        
        projects_added = 0
        for _, row in df.iterrows():
            try:
                project_dict = {}
                for csv_col, db_col in column_mapping.items():
                    if csv_col in df.columns:
                        project_dict[db_col] = str(row[csv_col])
                
                # Parse dates
                project_dict["start_date"] = parse_date(project_dict["start_date"])
                project_dict["target_date"] = parse_date(project_dict["target_date"])
                
                project = Project(**project_dict)
                await db.projects.insert_one(project.model_dump())
                projects_added += 1
            except Exception as e:
                logger.error(f"Error adding project: {e}")
                continue
        
        return {"message": f"Successfully uploaded {projects_added} projects"}
    
    except Exception as e:
        logger.error(f"Upload error: {e}")
        raise HTTPException(status_code=400, detail=f"Error processing file: {str(e)}")

# ============ SITE COLORS ============

@api_router.get("/sites/colors", response_model=List[SiteColor])
async def get_site_colors(current_user: User = Depends(get_current_user)):
    # Get unique sites from projects
    projects = await db.projects.find({}, {"_id": 0, "site": 1}).to_list(10000)
    sites = sorted(list(set([p["site"] for p in projects if "site" in p])))
    
    # Generate colors for sites
    colors = [
        "#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6",
        "#ec4899", "#14b8a6", "#f97316", "#06b6d4", "#84cc16",
        "#6366f1", "#a855f7", "#f43f5e", "#22d3ee", "#facc15"
    ]
    
    site_colors = []
    for idx, site in enumerate(sites):
        site_colors.append(SiteColor(site=site, color=colors[idx % len(colors)]))
    
    return site_colors

# ============ INITIAL SETUP ============

@api_router.post("/init")
async def initialize_system():
    # Check if admin exists
    admin = await db.users.find_one({"email": "admin@roadmap.com"})
    if not admin:
        # Create default admin
        admin_user = User(
            email="admin@roadmap.com",
            name="Admin User",
            role="admin"
        )
        admin_dict = admin_user.model_dump()
        admin_dict["password_hash"] = get_password_hash("admin123")
        await db.users.insert_one(admin_dict)
        return {"message": "System initialized with default admin (email: admin@roadmap.com, password: admin123)"}
    return {"message": "System already initialized"}

@api_router.get("/")
async def root():
    return {"message": "Roadmap System API"}

# Include router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()