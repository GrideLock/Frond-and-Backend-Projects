import json
import os
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from pathlib import Path

from fastapi import Depends, FastAPI, HTTPException, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from sqlmodel import Field, Session, SQLModel, create_engine, select

BASE_DIR = Path(__file__).parent


def load_database_url() -> str:
    env_url = os.getenv("DATABASE_URL")
    if env_url:
        url = env_url.strip().strip('"').strip("'")
    else:
        env_file = BASE_DIR / ".env"
        if not env_file.exists():
            raise RuntimeError("DATABASE_URL not set and .env file not found in BioChat/")
        url = ""
        for line in env_file.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, value = line.split("=", 1)
            if key.strip() == "DATABASE_URL":
                url = value.strip().strip('"').strip("'")
                break
        if not url:
            raise RuntimeError("DATABASE_URL not found in BioChat/.env")

    if url.startswith("postgresql://"):
        url = url.replace("postgresql://", "postgresql+psycopg://", 1)
    elif url.startswith("postgres://"):
        url = url.replace("postgres://", "postgresql+psycopg://", 1)

    return url


DATABASE_URL = load_database_url()
is_local_db = any(host in DATABASE_URL for host in ("localhost", "127.0.0.1"))
connect_args = {} if is_local_db else {"sslmode": "require"}
engine = create_engine(DATABASE_URL, pool_pre_ping=True, connect_args=connect_args)


# ========== POSTGRESQL MODELS ==========


class ChatRoomCreate(SQLModel):
    slug: str
    name: str
    room_type: str = "rooms"


class ChatRoom(ChatRoomCreate, table=True):
    id: int | None = Field(default=None, primary_key=True)
    slug: str = Field(index=True, unique=True)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class ChatMessageCreate(SQLModel):
    sender: str
    content: str
    client_id: str | None = None


class ChatMessage(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    room_slug: str = Field(index=True)
    sender: str
    content: str
    client_id: str | None = Field(default=None, index=True)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


# ========== REAL-TIME WEBSOCKET ROOM MANAGER ==========


class ConnectionManager:
    def __init__(self) -> None:
        self.rooms: dict[str, list[WebSocket]] = {}

    async def connect(self, room_slug: str, websocket: WebSocket) -> None:
        await websocket.accept()
        self.rooms.setdefault(room_slug, []).append(websocket)

    def disconnect(self, room_slug: str, websocket: WebSocket) -> None:
        if room_slug in self.rooms and websocket in self.rooms[room_slug]:
            self.rooms[room_slug].remove(websocket)
            if not self.rooms[room_slug]:
                del self.rooms[room_slug]

    async def broadcast(self, room_slug: str, payload: dict) -> None:
        connections = list(self.rooms.get(room_slug, []))
        dead: list[WebSocket] = []
        message_text = json.dumps(payload, default=str)

        for ws in connections:
            try:
                await ws.send_text(message_text)
            except Exception:
                dead.append(ws)

        for ws in dead:
            self.disconnect(room_slug, ws)


manager = ConnectionManager()


def seed_default_rooms() -> None:
    defaults = [
        ("general", "General Lounge", "rooms"),
        ("developers", "Dev & FastAPI", "rooms"),
    ]
    with Session(engine) as session:
        for slug, name, room_type in defaults:
            existing = session.exec(select(ChatRoom).where(ChatRoom.slug == slug)).first()
            if not existing:
                session.add(ChatRoom(slug=slug, name=name, room_type=room_type))
        session.commit()


@asynccontextmanager
async def lifespan(app: FastAPI):
    SQLModel.metadata.create_all(engine)
    seed_default_rooms()
    yield


app = FastAPI(title="BioChat API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def get_session():
    with Session(engine) as session:
        yield session


# ========== HEALTH & ROOM ENDPOINTS ==========


@app.get("/health")
def health_check():
    return {"status": "ok", "app": "BioChat API"}


@app.get("/rooms", response_model=list[ChatRoom])
def list_rooms(session: Session = Depends(get_session)):
    statement = select(ChatRoom).order_by(ChatRoom.id.asc())
    return session.exec(statement).all()


@app.post("/rooms", response_model=ChatRoom)
def create_room(payload: ChatRoomCreate, session: Session = Depends(get_session)):
    slug = payload.slug.strip().lower()
    name = payload.name.strip()
    if not slug or not name:
        raise HTTPException(status_code=400, detail="Room slug and name are required")

    existing = session.exec(select(ChatRoom).where(ChatRoom.slug == slug)).first()
    if existing:
        return existing

    room = ChatRoom(slug=slug, name=name, room_type=payload.room_type or "rooms")
    session.add(room)
    session.commit()
    session.refresh(room)
    return room


# ========== MESSAGES ENDPOINTS (POSTGRESQL + LIVE BROADCAST) ==========


@app.get("/rooms/{room_slug}/messages", response_model=list[ChatMessage])
def get_room_messages(
    room_slug: str,
    limit: int = 100,
    session: Session = Depends(get_session),
):
    statement = (
        select(ChatMessage)
        .where(ChatMessage.room_slug == room_slug)
        .order_by(ChatMessage.id.asc())
        .limit(limit)
    )
    return session.exec(statement).all()


@app.post("/rooms/{room_slug}/messages", response_model=ChatMessage)
async def create_room_message(
    room_slug: str,
    payload: ChatMessageCreate,
    session: Session = Depends(get_session),
):
    sender = payload.sender.strip()
    content = payload.content.strip()
    if not sender or not content:
        raise HTTPException(status_code=400, detail="Sender and content are required")

    # Prevent duplicate rows if an offline-queued message retries
    if payload.client_id:
        existing = session.exec(
            select(ChatMessage).where(ChatMessage.client_id == payload.client_id)
        ).first()
        if existing:
            return existing

    msg = ChatMessage(
        room_slug=room_slug,
        sender=sender,
        content=content,
        client_id=payload.client_id,
    )
    session.add(msg)
    session.commit()
    session.refresh(msg)

    await manager.broadcast(
        room_slug,
        {
            "type": "message",
            "data": {
                "id": msg.id,
                "room_slug": msg.room_slug,
                "sender": msg.sender,
                "content": msg.content,
                "client_id": msg.client_id,
                "created_at": msg.created_at.isoformat(),
            },
        },
    )
    return msg


# ========== LIVE WEBSOCKET ENDPOINT ==========


@app.websocket("/ws/{room_slug}")
async def websocket_endpoint(websocket: WebSocket, room_slug: str, username: str = "Guest"):
    await manager.connect(room_slug, websocket)
    try:
        while True:
            raw = await websocket.receive_text()
            try:
                data = json.loads(raw)
            except json.JSONDecodeError:
                continue

            if data.get("type") == "typing":
                await manager.broadcast(
                    room_slug,
                    {"type": "typing", "username": data.get("username") or username},
                )
    except WebSocketDisconnect:
        manager.disconnect(room_slug, websocket)


# ========== SERVE FRONTEND & SERVICE WORKER ON SAME ORIGIN ==========


@app.get("/")
@app.get("/index.html")
def serve_index():
    return FileResponse(BASE_DIR / "index.html")


@app.get("/style.css")
def serve_css():
    return FileResponse(BASE_DIR / "style.css", media_type="text/css")


@app.get("/script.js")
def serve_js():
    return FileResponse(BASE_DIR / "script.js", media_type="application/javascript")


@app.get("/sw.js")
def serve_sw():
    return FileResponse(BASE_DIR / "sw.js", media_type="application/javascript")
