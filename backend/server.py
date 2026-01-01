from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Timeline color options
TIMELINE_COLORS = [
    {"name": "Neon Cyan", "value": "#06b6d4"},
    {"name": "Hot Pink", "value": "#ec4899"},
    {"name": "Lime Acid", "value": "#84cc16"},
    {"name": "Electric Purple", "value": "#a855f7"},
    {"name": "Solar Orange", "value": "#f97316"},
]

# Models
class DeadlineBase(BaseModel):
    title: str
    date: str  # ISO date string

class DeadlineCreate(DeadlineBase):
    pass

class Deadline(DeadlineBase):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))

class ClientBase(BaseModel):
    name: str
    email: Optional[str] = None
    phone: Optional[str] = None
    color: str = "#06b6d4"

class ClientCreate(ClientBase):
    pass

class ClientUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    color: Optional[str] = None

class Client(ClientBase):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    deadlines: List[Deadline] = []
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

# Routes
@api_router.get("/")
async def root():
    return {"message": "Task Manager API"}

@api_router.get("/colors")
async def get_colors():
    return TIMELINE_COLORS

# Client CRUD
@api_router.get("/clients", response_model=List[Client])
async def get_clients():
    clients = await db.clients.find({}, {"_id": 0}).to_list(1000)
    return clients

@api_router.post("/clients", response_model=Client)
async def create_client(client_data: ClientCreate):
    client_obj = Client(**client_data.model_dump())
    doc = client_obj.model_dump()
    await db.clients.insert_one(doc)
    return client_obj

@api_router.get("/clients/{client_id}", response_model=Client)
async def get_client(client_id: str):
    client_doc = await db.clients.find_one({"id": client_id}, {"_id": 0})
    if not client_doc:
        raise HTTPException(status_code=404, detail="Client not found")
    return client_doc

@api_router.put("/clients/{client_id}", response_model=Client)
async def update_client(client_id: str, client_data: ClientUpdate):
    client_doc = await db.clients.find_one({"id": client_id}, {"_id": 0})
    if not client_doc:
        raise HTTPException(status_code=404, detail="Client not found")
    
    update_data = {k: v for k, v in client_data.model_dump().items() if v is not None}
    if update_data:
        await db.clients.update_one({"id": client_id}, {"$set": update_data})
    
    updated_client = await db.clients.find_one({"id": client_id}, {"_id": 0})
    return updated_client

@api_router.delete("/clients/{client_id}")
async def delete_client(client_id: str):
    result = await db.clients.delete_one({"id": client_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Client not found")
    return {"message": "Client deleted"}

# Deadline CRUD
@api_router.post("/clients/{client_id}/deadlines", response_model=Deadline)
async def create_deadline(client_id: str, deadline_data: DeadlineCreate):
    client_doc = await db.clients.find_one({"id": client_id}, {"_id": 0})
    if not client_doc:
        raise HTTPException(status_code=404, detail="Client not found")
    
    deadline_obj = Deadline(**deadline_data.model_dump())
    await db.clients.update_one(
        {"id": client_id},
        {"$push": {"deadlines": deadline_obj.model_dump()}}
    )
    return deadline_obj

@api_router.delete("/clients/{client_id}/deadlines/{deadline_id}")
async def delete_deadline(client_id: str, deadline_id: str):
    result = await db.clients.update_one(
        {"id": client_id},
        {"$pull": {"deadlines": {"id": deadline_id}}}
    )
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Deadline not found")
    return {"message": "Deadline deleted"}

# Include the router in the main app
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
