import hashlib
import hmac
import json
import os
import re
import secrets
from contextlib import asynccontextmanager
from datetime import datetime, timedelta, timezone
from pathlib import Path

from fastapi import Depends, FastAPI, Header, HTTPException, WebSocket, WebSocketDisconnect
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


class User(SQLModel, table=True):
    __tablename__ = "users"

    id: int | None = Field(default=None, primary_key=True)
    phone: str = Field(index=True, unique=True)
    display_name: str
    password_hash: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class UserSession(SQLModel, table=True):
    __tablename__ = "user_sessions"

    id: int | None = Field(default=None, primary_key=True)
    token_hash: str = Field(index=True, unique=True)
    user_id: int = Field(foreign_key="users.id", index=True)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    expires_at: datetime


class RegisterRequest(SQLModel):
    phone: str
    display_name: str
    password: str


class LoginRequest(SQLModel):
    phone: str
    password: str


class UserPublic(SQLModel):
    id: int
    phone: str
    display_name: str
    created_at: datetime


class AuthResponse(SQLModel):
    token: str
    user: UserPublic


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


# ========== PHONE AUTH HELPERS ==========

PHONE_PATTERN = re.compile(r"^\+?\d{7,15}$")
SESSION_TTL_DAYS = 30


def normalize_phone(raw_phone: str) -> str:
    cleaned = re.sub(r"[\s\-().]+", "", raw_phone.strip())
    if cleaned.startswith("00"):
        cleaned = "+" + cleaned[2:]
    if not PHONE_PATTERN.match(cleaned):
        raise HTTPException(
            status_code=400,
            detail="Please enter a valid phone number (7 to 15 digits, optional leading +).",
        )
    return cleaned


def hash_password(password: str) -> str:
    salt = secrets.token_bytes(16)
    derived = hashlib.scrypt(
        password.encode("utf-8"),
        salt=salt,
        n=2**14,
        r=8,
        p=1,
        dklen=32,
    )
    return f"scrypt${salt.hex()}${derived.hex()}"


def verify_password(password: str, stored_hash: str) -> bool:
    try:
        scheme, salt_hex, hash_hex = stored_hash.split("$", 2)
        if scheme != "scrypt":
            return False
        salt = bytes.fromhex(salt_hex)
        expected = bytes.fromhex(hash_hex)
    except ValueError:
        return False

    derived = hashlib.scrypt(
        password.encode("utf-8"),
        salt=salt,
        n=2**14,
        r=8,
        p=1,
        dklen=32,
    )
    return hmac.compare_digest(derived, expected)


def hash_token(raw_token: str) -> str:
    return hashlib.sha256(raw_token.encode("utf-8")).hexdigest()


def extract_bearer_token(authorization: str | None) -> str | None:
    if not authorization:
        return None
    parts = authorization.strip().split(" ", 1)
    if len(parts) != 2 or parts[0].lower() != "bearer":
        return None
    token = parts[1].strip()
    return token or None


def create_user_session(session: Session, user_id: int) -> str:
    raw_token = secrets.token_urlsafe(32)
    expires_at = datetime.now(timezone.utc) + timedelta(days=SESSION_TTL_DAYS)
    user_session = UserSession(
        token_hash=hash_token(raw_token),
        user_id=user_id,
        expires_at=expires_at,
    )
    session.add(user_session)
    session.commit()
    return raw_token


def _is_expired(expires_at: datetime) -> bool:
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    return expires_at <= datetime.now(timezone.utc)


def get_optional_current_user(
    authorization: str | None = Header(default=None),
    session: Session = Depends(get_session),
) -> User | None:
    raw_token = extract_bearer_token(authorization)
    if not raw_token:
        return None

    user_session = session.exec(
        select(UserSession).where(UserSession.token_hash == hash_token(raw_token))
    ).first()
    if not user_session:
        return None

    if _is_expired(user_session.expires_at):
        session.delete(user_session)
        session.commit()
        return None

    return session.get(User, user_session.user_id)


def get_current_user(
    user: User | None = Depends(get_optional_current_user),
) -> User:
    if not user:
        raise HTTPException(status_code=401, detail="Invalid or expired session. Please log in again.")
    return user


def to_public_user(user: User) -> UserPublic:
    return UserPublic(
        id=user.id or 0,
        phone=user.phone,
        display_name=user.display_name,
        created_at=user.created_at,
    )


# ========== PHONE AUTHENTICATION ENDPOINTS ==========


@app.post("/auth/register", response_model=AuthResponse, status_code=201)
def register_user(payload: RegisterRequest, session: Session = Depends(get_session)):
    phone = normalize_phone(payload.phone)
    display_name = payload.display_name.strip()
    password = payload.password

    if not display_name or len(display_name) > 24:
        raise HTTPException(status_code=400, detail="Display name must be between 1 and 24 characters.")
    if len(password) < 6:
        raise HTTPException(status_code=400, detail="Password must be at least 6 characters long.")

    existing = session.exec(select(User).where(User.phone == phone)).first()
    if existing:
        raise HTTPException(
            status_code=409,
            detail="This phone number is already registered. Please log in instead.",
        )

    user = User(
        phone=phone,
        display_name=display_name,
        password_hash=hash_password(password),
    )
    session.add(user)
    session.commit()
    session.refresh(user)

    token = create_user_session(session, user.id)
    return AuthResponse(token=token, user=to_public_user(user))


@app.post("/auth/login", response_model=AuthResponse)
def login_user(payload: LoginRequest, session: Session = Depends(get_session)):
    phone = normalize_phone(payload.phone)
    user = session.exec(select(User).where(User.phone == phone)).first()

    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid phone number or password.")

    token = create_user_session(session, user.id)
    return AuthResponse(token=token, user=to_public_user(user))


@app.get("/auth/me", response_model=UserPublic)
def get_me(current_user: User = Depends(get_current_user)):
    return to_public_user(current_user)


@app.post("/auth/logout")
def logout_user(
    authorization: str | None = Header(default=None),
    session: Session = Depends(get_session),
):
    raw_token = extract_bearer_token(authorization)
    if raw_token:
        user_session = session.exec(
            select(UserSession).where(UserSession.token_hash == hash_token(raw_token))
        ).first()
        if user_session:
            session.delete(user_session)
            session.commit()
    return {"status": "logged_out"}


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
    current_user: User | None = Depends(get_optional_current_user),
):
    sender = current_user.display_name if current_user else payload.sender.strip()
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
