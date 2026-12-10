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
from fastapi.responses import FileResponse, HTMLResponse, JSONResponse
from sqlalchemy import text
from sqlmodel import Field, Session, SQLModel, create_engine, or_, select

BASE_DIR = Path(__file__).parent


def get_env_value(key: str, default: str = "") -> str:
    env_val = os.getenv(key)
    if env_val is not None:
        return env_val.strip().strip('"').strip("'")

    env_file = BASE_DIR / ".env"
    if env_file.exists():
        for line in env_file.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            k, value = line.split("=", 1)
            if k.strip() == key:
                return value.strip().strip('"').strip("'")
    return default


def load_database_url() -> str:
    url = get_env_value("DATABASE_URL")
    if not url:
        raise RuntimeError("DATABASE_URL not set and not found in BioChat/.env")

    if url.startswith("postgresql://"):
        url = url.replace("postgresql://", "postgresql+psycopg://", 1)
    elif url.startswith("postgres://"):
        url = url.replace("postgres://", "postgresql+psycopg://", 1)

    return url


DATABASE_URL = load_database_url()
is_local_db = any(host in DATABASE_URL for host in ("localhost", "127.0.0.1"))
connect_args: dict = {} if is_local_db else {"sslmode": "require"}
if "pooler.supabase.com" in DATABASE_URL:
    connect_args["prepare_threshold"] = None

engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True,
    pool_recycle=300,
    connect_args=connect_args,
)


# ========== POSTGRESQL MODELS ==========


class User(SQLModel, table=True):
    __tablename__ = "users"

    id: int | None = Field(default=None, primary_key=True)
    phone: str = Field(index=True, unique=True)
    display_name: str
    password_hash: str
    avatar_url: str | None = Field(default=None)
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


class DeleteAccountRequest(SQLModel):
    password: str


class ProfileUpdateRequest(SQLModel):
    display_name: str | None = None
    avatar_url: str | None = None
    clear_avatar: bool = False


class UserPublic(SQLModel):
    id: int
    phone: str
    display_name: str
    avatar_url: str | None = None
    created_at: datetime


class AuthResponse(SQLModel):
    token: str
    user: UserPublic


class Contact(SQLModel, table=True):
    __tablename__ = "contacts"

    id: int | None = Field(default=None, primary_key=True)
    owner_user_id: int = Field(foreign_key="users.id", index=True)
    contact_user_id: int | None = Field(default=None, foreign_key="users.id")
    name: str
    phone: str = Field(index=True)
    room_slug: str = Field(index=True)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class ContactCreate(SQLModel):
    name: str
    phone: str


class ContactPublic(SQLModel):
    id: int
    name: str
    phone: str
    room_slug: str
    is_registered: bool = False
    avatar_url: str | None = None
    created_at: datetime


class CallLog(SQLModel, table=True):
    __tablename__ = "call_logs"

    id: int | None = Field(default=None, primary_key=True)
    room_slug: str = Field(index=True)
    caller_name: str
    caller_phone: str = Field(index=True)
    callee_name: str
    callee_phone: str = Field(index=True)
    call_type: str = Field(default="audio")  # "audio" or "video"
    status: str = Field(default="completed")  # "completed", "missed", "declined", "cancelled"
    duration_seconds: int = Field(default=0)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class CallLogCreate(SQLModel):
    room_slug: str
    callee_name: str
    callee_phone: str
    call_type: str = "audio"
    status: str = "completed"
    duration_seconds: int = 0


class CallLink(SQLModel, table=True):
    __tablename__ = "call_links"

    id: int | None = Field(default=None, primary_key=True)
    code: str = Field(index=True, unique=True)
    creator_user_id: int = Field(foreign_key="users.id", index=True)
    creator_name: str
    creator_phone: str
    call_type: str = Field(default="audio")
    low_data: bool = Field(default=True)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    expires_at: datetime


class CallLinkCreate(SQLModel):
    call_type: str = "audio"
    low_data: bool = True


class CallLinkPublic(SQLModel):
    code: str
    creator_name: str
    call_type: str
    low_data: bool
    share_path: str
    expires_at: datetime
    expired: bool = False


class PushSubscriptionRecord(SQLModel, table=True):
    __tablename__ = "push_subscriptions"

    id: int | None = Field(default=None, primary_key=True)
    user_id: int = Field(foreign_key="users.id", index=True)
    phone: str = Field(index=True)
    endpoint: str = Field(unique=True)
    p256dh: str
    auth: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class PushSubscribeRequest(SQLModel):
    endpoint: str
    p256dh: str
    auth: str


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
    reply_to_sender: str | None = None
    reply_to_content: str | None = None
    msg_type: str = "text"
    audio_data: str | None = None
    audio_duration: int | None = None


class ChatMessage(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    room_slug: str = Field(index=True)
    sender: str
    content: str
    client_id: str | None = Field(default=None, index=True)
    reply_to_sender: str | None = Field(default=None)
    reply_to_content: str | None = Field(default=None)
    msg_type: str = Field(default="text")
    audio_data: str | None = Field(default=None)
    audio_duration: int | None = Field(default=None)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


# ========== REAL-TIME WEBSOCKET ROOM MANAGER ==========


class ConnectionManager:
    def __init__(self) -> None:
        self.rooms: dict[str, dict[WebSocket, str]] = {}

    async def connect(self, room_slug: str, websocket: WebSocket, username: str) -> None:
        await websocket.accept()
        self.rooms.setdefault(room_slug, {})[websocket] = username
        await self.broadcast_presence(room_slug)

    async def disconnect(self, room_slug: str, websocket: WebSocket) -> None:
        if room_slug in self.rooms and websocket in self.rooms[room_slug]:
            del self.rooms[room_slug][websocket]
            if not self.rooms[room_slug]:
                del self.rooms[room_slug]
            else:
                await self.broadcast_presence(room_slug)

    async def broadcast_presence(self, room_slug: str) -> None:
        users = list(dict.fromkeys(self.rooms.get(room_slug, {}).values()))
        await self.broadcast(room_slug, {"type": "presence", "users": users, "count": len(users)})

    async def broadcast(
        self,
        room_slug: str,
        payload: dict,
        exclude: WebSocket | None = None,
    ) -> None:
        connections = list(self.rooms.get(room_slug, {}).keys())
        dead: list[WebSocket] = []
        message_text = json.dumps(payload, default=str)

        for ws in connections:
            if exclude is not None and ws is exclude:
                continue
            try:
                await ws.send_text(message_text)
            except Exception:
                dead.append(ws)

        for ws in dead:
            if room_slug in self.rooms and ws in self.rooms[room_slug]:
                del self.rooms[room_slug][ws]
                if not self.rooms[room_slug]:
                    del self.rooms[room_slug]


manager = ConnectionManager()


def phone_digits(phone: str) -> str:
    return re.sub(r"\D", "", phone or "")


def phones_match(phone_a: str, phone_b: str) -> bool:
    if not phone_a or not phone_b:
        return False
    if phone_a == phone_b:
        return True
    da = phone_digits(phone_a)
    db = phone_digits(phone_b)
    if not da or not db:
        return False
    if da == db:
        return True
    # Handle local format vs international format (e.g. 0784258282 vs +256784258282 or 45567508 vs +4745567508)
    na = da.lstrip("0")
    nb = db.lstrip("0")
    if len(na) >= 7 and len(nb) >= 7:
        if na == nb or na.endswith(nb) or nb.endswith(na):
            return True
    return False


def find_user_by_phone(session: Session, raw_phone: str) -> User | None:
    try:
        normalized = normalize_phone(raw_phone)
    except HTTPException:
        return None

    exact = session.exec(select(User).where(User.phone == normalized)).first()
    if exact:
        return exact

    alt = normalized[1:] if normalized.startswith("+") else f"+{normalized}"
    alt_match = session.exec(select(User).where(User.phone == alt)).first()
    if alt_match:
        return alt_match

    # Suffix fallback for local-vs-country-code format when unambiguous
    candidates = [u for u in session.exec(select(User)).all() if phones_match(u.phone, normalized)]
    if len(candidates) == 1:
        return candidates[0]
    return None


def link_pending_contacts_for_new_user(session: Session, new_user: User) -> None:
    """Link any existing contacts that saved this phone before registration and add reverse contacts."""
    all_contacts = session.exec(select(Contact)).all()
    changed = False
    for c in all_contacts:
        if c.owner_user_id == new_user.id:
            continue
        if phones_match(c.phone, new_user.phone):
            owner = session.get(User, c.owner_user_id)
            if not owner:
                continue
            shared_slug = build_dm_room_slug(owner.phone, new_user.phone)
            c.contact_user_id = new_user.id
            c.phone = new_user.phone
            c.room_slug = shared_slug
            session.add(c)
            changed = True

            rev = session.exec(
                select(Contact).where(
                    Contact.owner_user_id == new_user.id,
                    Contact.phone == owner.phone,
                )
            ).first()
            if not rev:
                session.add(
                    Contact(
                        owner_user_id=new_user.id,
                        contact_user_id=owner.id,
                        name=owner.display_name,
                        phone=owner.phone,
                        room_slug=shared_slug,
                    )
                )
    if changed:
        session.commit()


class UserSignalManager:
    """Global per-phone WebSocket registry so incoming calls ring from any screen."""

    def __init__(self) -> None:
        self.users: dict[str, list[WebSocket]] = {}

    async def connect(self, phone: str, websocket: WebSocket) -> None:
        await websocket.accept()
        self.users.setdefault(phone, []).append(websocket)

    def disconnect(self, phone: str, websocket: WebSocket) -> None:
        if phone in self.users and websocket in self.users[phone]:
            self.users[phone].remove(websocket)
            if not self.users[phone]:
                del self.users[phone]

    def _resolve_online_key(self, phone: str) -> str | None:
        if phone in self.users:
            return phone
        for key in self.users:
            if phones_match(key, phone):
                return key
        return None

    def is_online(self, phone: str) -> bool:
        return self._resolve_online_key(phone) is not None

    async def send_to_phone(self, phone: str, payload: dict) -> bool:
        resolved_key = self._resolve_online_key(phone)
        if not resolved_key:
            return False
        sockets = list(self.users.get(resolved_key, []))
        if not sockets:
            return False

        message_text = json.dumps(payload, default=str)
        delivered = False
        dead: list[WebSocket] = []

        for ws in sockets:
            try:
                await ws.send_text(message_text)
                delivered = True
            except Exception:
                dead.append(ws)

        for ws in dead:
            self.disconnect(resolved_key, ws)

        return delivered


user_signals = UserSignalManager()


def send_web_push_to_phone(
    session: Session,
    phone: str,
    title: str,
    body: str,
    url: str = "/",
    tag: str = "biochat-call",
) -> int:
    """Send free VAPID Web Push notifications if VAPID keys & pywebpush are configured."""
    private_key = get_env_value("VAPID_PRIVATE_KEY")
    subject = get_env_value("VAPID_SUBJECT", "mailto:admin@biochat.local")
    if not private_key:
        return 0

    try:
        from pywebpush import WebPushException, webpush  # type: ignore
    except ImportError:
        return 0

    subs = session.exec(
        select(PushSubscriptionRecord).where(PushSubscriptionRecord.phone == phone)
    ).all()
    if not subs:
        return 0

    payload = json.dumps({"title": title, "body": body, "url": url, "tag": tag})
    sent_count = 0
    for sub in subs:
        try:
            webpush(
                subscription_info={
                    "endpoint": sub.endpoint,
                    "keys": {"p256dh": sub.p256dh, "auth": sub.auth},
                },
                data=payload,
                vapid_private_key=private_key,
                vapid_claims={"sub": subject},
            )
            sent_count += 1
        except WebPushException as exc:
            status = getattr(getattr(exc, "response", None), "status_code", None)
            if status in (404, 410):
                session.delete(sub)
                session.commit()
        except Exception:
            pass
    return sent_count


def ensure_message_columns() -> None:
    """Safely add newer columns on existing databases."""
    migrations = (
        ("chatmessage", "reply_to_sender", "VARCHAR(100)"),
        ("chatmessage", "reply_to_content", "TEXT"),
        ("chatmessage", "msg_type", "VARCHAR(32) DEFAULT 'text'"),
        ("chatmessage", "audio_data", "TEXT"),
        ("chatmessage", "audio_duration", "INTEGER"),
        ("users", "avatar_url", "TEXT"),
    )
    for table_name, col_name, col_type in migrations:
        try:
            with engine.begin() as conn:
                if conn.dialect.name == "postgresql":
                    conn.execute(
                        text(f"ALTER TABLE {table_name} ADD COLUMN IF NOT EXISTS {col_name} {col_type}")
                    )
                else:
                    conn.execute(text(f"ALTER TABLE {table_name} ADD COLUMN {col_name} {col_type}"))
        except Exception:
            pass


@asynccontextmanager
async def lifespan(app: FastAPI):
    SQLModel.metadata.create_all(engine)
    ensure_message_columns()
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
        avatar_url=user.avatar_url,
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

    existing = find_user_by_phone(session, phone)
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

    link_pending_contacts_for_new_user(session, user)

    token = create_user_session(session, user.id)
    return AuthResponse(token=token, user=to_public_user(user))


@app.post("/auth/login", response_model=AuthResponse)
def login_user(payload: LoginRequest, session: Session = Depends(get_session)):
    phone = normalize_phone(payload.phone)
    user = find_user_by_phone(session, phone)

    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid phone number or password.")

    token = create_user_session(session, user.id)
    return AuthResponse(token=token, user=to_public_user(user))


@app.get("/auth/me", response_model=UserPublic)
def get_me(current_user: User = Depends(get_current_user)):
    return to_public_user(current_user)


@app.put("/auth/profile", response_model=UserPublic)
async def update_profile(
    payload: ProfileUpdateRequest,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    if payload.display_name is not None:
        clean_name = payload.display_name.strip()
        if not clean_name or len(clean_name) > 24:
            raise HTTPException(status_code=400, detail="Display name must be between 1 and 24 characters.")
        current_user.display_name = clean_name

    if payload.clear_avatar:
        current_user.avatar_url = None
    elif payload.avatar_url is not None:
        avatar = payload.avatar_url.strip()
        if not avatar.startswith("data:image/"):
            raise HTTPException(status_code=400, detail="Profile image must be a valid image.")
        if len(avatar) > 260_000:
            raise HTTPException(status_code=400, detail="Profile image is too large. Please pick a smaller photo.")
        current_user.avatar_url = avatar

    session.add(current_user)
    session.commit()
    session.refresh(current_user)

    # Notify contacts who have this user saved so their sidebar/header avatar updates live
    linked_contacts = session.exec(
        select(Contact).where(Contact.contact_user_id == current_user.id)
    ).all()
    for c in linked_contacts:
        owner = session.get(User, c.owner_user_id)
        if owner:
            await user_signals.send_to_phone(owner.phone, {"type": "contacts-updated"})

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


def _purge_user_and_data(session: Session, user: User) -> None:
    """Permanently delete a user's account and associated data (Play Store / App Store requirement)."""
    user_id = user.id
    user_phone = user.phone

    for row in session.exec(select(UserSession).where(UserSession.user_id == user_id)).all():
        session.delete(row)

    for row in session.exec(select(PushSubscriptionRecord).where(PushSubscriptionRecord.user_id == user_id)).all():
        session.delete(row)

    for row in session.exec(select(CallLink).where(CallLink.creator_user_id == user_id)).all():
        session.delete(row)

    for row in session.exec(
        select(Contact).where(
            or_(Contact.owner_user_id == user_id, Contact.contact_user_id == user_id)
        )
    ).all():
        session.delete(row)

    for row in session.exec(
        select(CallLog).where(
            or_(CallLog.caller_phone == user_phone, CallLog.callee_phone == user_phone)
        )
    ).all():
        session.delete(row)

    session.delete(user)
    session.commit()


@app.delete("/auth/account")
def delete_my_account(
    payload: DeleteAccountRequest,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    if not verify_password(payload.password, current_user.password_hash):
        raise HTTPException(status_code=401, detail="Incorrect password. Account was not deleted.")

    _purge_user_and_data(session, current_user)
    return {"status": "account_deleted"}


@app.post("/auth/delete-account-web")
def delete_account_from_web(
    payload: LoginRequest,
    session: Session = Depends(get_session),
):
    phone = normalize_phone(payload.phone)
    user = session.exec(select(User).where(User.phone == phone)).first()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid phone number or password.")

    _purge_user_and_data(session, user)
    return {"status": "account_deleted"}


# ========== CONTACTS & CALL LOG ENDPOINTS ==========


def build_dm_room_slug(phone_a: str, phone_b: str) -> str:
    digits_a = re.sub(r"\D", "", phone_a)
    digits_b = re.sub(r"\D", "", phone_b)
    first, second = sorted([digits_a, digits_b])
    return f"dm_{first}_{second}"


def to_public_contact(contact: Contact, session: Session) -> ContactPublic:
    target_user: User | None = None
    if contact.contact_user_id is not None:
        target_user = session.get(User, contact.contact_user_id)
    if not target_user:
        target_user = find_user_by_phone(session, contact.phone)

    return ContactPublic(
        id=contact.id or 0,
        name=contact.name,
        phone=contact.phone,
        room_slug=contact.room_slug,
        is_registered=target_user is not None,
        avatar_url=target_user.avatar_url if target_user else None,
        created_at=contact.created_at,
    )


@app.get("/contacts", response_model=list[ContactPublic])
def list_contacts(
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    statement = (
        select(Contact)
        .where(Contact.owner_user_id == current_user.id)
        .order_by(Contact.id.desc())
    )
    rows = session.exec(statement).all()
    return [to_public_contact(row, session) for row in rows]


@app.post("/contacts", response_model=ContactPublic, status_code=201)
async def create_contact(
    payload: ContactCreate,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    name = payload.name.strip()
    phone = normalize_phone(payload.phone)

    if not name or len(name) > 40:
        raise HTTPException(status_code=400, detail="Contact name must be between 1 and 40 characters.")
    if phones_match(phone, current_user.phone):
        raise HTTPException(status_code=400, detail="You cannot add your own phone number as a contact.")

    target_user = find_user_by_phone(session, phone)
    canonical_phone = target_user.phone if target_user else phone

    owner_contacts = session.exec(
        select(Contact).where(Contact.owner_user_id == current_user.id)
    ).all()
    if any(phones_match(c.phone, canonical_phone) for c in owner_contacts):
        raise HTTPException(status_code=409, detail="This contact is already in your contact list.")

    room_slug = build_dm_room_slug(current_user.phone, canonical_phone)

    contact = Contact(
        owner_user_id=current_user.id,
        contact_user_id=target_user.id if target_user else None,
        name=name,
        phone=canonical_phone,
        room_slug=room_slug,
    )
    session.add(contact)

    # Also ensure the other registered user sees this chat immediately
    if target_user:
        target_contacts = session.exec(
            select(Contact).where(Contact.owner_user_id == target_user.id)
        ).all()
        if not any(phones_match(c.phone, current_user.phone) for c in target_contacts):
            session.add(
                Contact(
                    owner_user_id=target_user.id,
                    contact_user_id=current_user.id,
                    name=current_user.display_name,
                    phone=current_user.phone,
                    room_slug=room_slug,
                )
            )

    session.commit()
    session.refresh(contact)

    if target_user:
        await user_signals.send_to_phone(target_user.phone, {"type": "contacts-updated"})

    return to_public_contact(contact, session)


@app.delete("/contacts/{contact_id}")
def delete_contact(
    contact_id: int,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    contact = session.exec(
        select(Contact).where(
            Contact.id == contact_id,
            Contact.owner_user_id == current_user.id,
        )
    ).first()
    if not contact:
        raise HTTPException(status_code=404, detail="Contact not found.")

    session.delete(contact)
    session.commit()
    return {"status": "deleted", "id": contact_id}


@app.get("/calls", response_model=list[CallLog])
def list_call_logs(
    limit: int = 50,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    statement = (
        select(CallLog)
        .where(
            or_(
                CallLog.caller_phone == current_user.phone,
                CallLog.callee_phone == current_user.phone,
            )
        )
        .order_by(CallLog.id.desc())
        .limit(limit)
    )
    return session.exec(statement).all()


@app.post("/calls", response_model=CallLog, status_code=201)
def create_call_log(
    payload: CallLogCreate,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    call_type = payload.call_type if payload.call_type in ("audio", "video") else "audio"
    status = payload.status if payload.status in ("completed", "missed", "declined", "cancelled") else "completed"
    callee_phone = normalize_phone(payload.callee_phone)

    log = CallLog(
        room_slug=payload.room_slug.strip(),
        caller_name=current_user.display_name,
        caller_phone=current_user.phone,
        callee_name=payload.callee_name.strip() or callee_phone,
        callee_phone=callee_phone,
        call_type=call_type,
        status=status,
        duration_seconds=max(0, int(payload.duration_seconds)),
    )
    session.add(log)
    session.commit()
    session.refresh(log)
    return log


# ========== RTC / TURN CONFIG, FREE CALL LINKS & WEB PUSH ==========


@app.get("/rtc-config")
def get_rtc_config():
    ice_servers: list[dict] = [
        {"urls": "stun:stun.l.google.com:19302"},
        {"urls": "stun:stun1.l.google.com:19302"},
        {"urls": "stun:stun.cloudflare.com:3478"},
        {"urls": "stun:openrelay.metered.ca:80"},
    ]
    turn_urls_raw = get_env_value("TURN_URLS")
    turn_username = get_env_value("TURN_USERNAME")
    turn_credential = get_env_value("TURN_CREDENTIAL")
    has_turn = False

    if turn_urls_raw:
        urls = [u.strip() for u in turn_urls_raw.split(",") if u.strip()]
        if urls:
            turn_entry: dict = {"urls": urls if len(urls) > 1 else urls[0]}
            if turn_username:
                turn_entry["username"] = turn_username
            if turn_credential:
                turn_entry["credential"] = turn_credential
            ice_servers.append(turn_entry)
            has_turn = True
    else:
        # Built-in free Metered Open Relay TURN fallback so calls work across strict 4G/5G NATs
        ice_servers.extend(
            [
                {
                    "urls": "turn:openrelay.metered.ca:80",
                    "username": "openrelayproject",
                    "credential": "openrelayproject",
                },
                {
                    "urls": "turn:openrelay.metered.ca:443",
                    "username": "openrelayproject",
                    "credential": "openrelayproject",
                },
                {
                    "urls": "turn:openrelay.metered.ca:443?transport=tcp",
                    "username": "openrelayproject",
                    "credential": "openrelayproject",
                },
                {
                    "urls": "turns:openrelay.metered.ca:443?transport=tcp",
                    "username": "openrelayproject",
                    "credential": "openrelayproject",
                },
            ]
        )
        has_turn = True

    return {"iceServers": ice_servers, "hasTurn": has_turn}


@app.post("/call-links", response_model=CallLinkPublic, status_code=201)
def create_call_link(
    payload: CallLinkCreate,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    call_type = payload.call_type if payload.call_type in ("audio", "video") else "audio"
    code = f"call_{secrets.token_urlsafe(6).replace('-', '').replace('_', '').lower()[:10]}"
    expires_at = datetime.now(timezone.utc) + timedelta(hours=24)

    link = CallLink(
        code=code,
        creator_user_id=current_user.id,
        creator_name=current_user.display_name,
        creator_phone=current_user.phone,
        call_type=call_type,
        low_data=bool(payload.low_data),
        expires_at=expires_at,
    )
    session.add(link)
    session.commit()
    session.refresh(link)

    return CallLinkPublic(
        code=link.code,
        creator_name=link.creator_name,
        call_type=link.call_type,
        low_data=link.low_data,
        share_path=f"/?join={link.code}",
        expires_at=link.expires_at,
        expired=False,
    )


@app.get("/call-links/{code}", response_model=CallLinkPublic)
def get_call_link(code: str, session: Session = Depends(get_session)):
    clean_code = code.strip()
    link = session.exec(select(CallLink).where(CallLink.code == clean_code)).first()
    if not link:
        raise HTTPException(status_code=404, detail="Call link not found or invalid.")

    return CallLinkPublic(
        code=link.code,
        creator_name=link.creator_name,
        call_type=link.call_type,
        low_data=link.low_data,
        share_path=f"/?join={link.code}",
        expires_at=link.expires_at,
        expired=_is_expired(link.expires_at),
    )


@app.get("/push/public-key")
def get_push_public_key():
    pub_key = get_env_value("VAPID_PUBLIC_KEY")
    return {"publicKey": pub_key, "enabled": bool(pub_key)}


@app.post("/push/subscribe", status_code=201)
def subscribe_push(
    payload: PushSubscribeRequest,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    endpoint = payload.endpoint.strip()
    if not endpoint or not payload.p256dh or not payload.auth:
        raise HTTPException(status_code=400, detail="Invalid push subscription payload.")

    existing = session.exec(
        select(PushSubscriptionRecord).where(PushSubscriptionRecord.endpoint == endpoint)
    ).first()
    if existing:
        existing.user_id = current_user.id
        existing.phone = current_user.phone
        existing.p256dh = payload.p256dh
        existing.auth = payload.auth
        session.add(existing)
    else:
        session.add(
            PushSubscriptionRecord(
                user_id=current_user.id,
                phone=current_user.phone,
                endpoint=endpoint,
                p256dh=payload.p256dh,
                auth=payload.auth,
            )
        )
    session.commit()
    return {"status": "subscribed"}


@app.delete("/push/subscribe")
def unsubscribe_push(
    endpoint: str | None = None,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    query = select(PushSubscriptionRecord).where(PushSubscriptionRecord.user_id == current_user.id)
    if endpoint:
        query = query.where(PushSubscriptionRecord.endpoint == endpoint)
    rows = session.exec(query).all()
    for row in rows:
        session.delete(row)
    session.commit()
    return {"status": "unsubscribed", "removed": len(rows)}


# ========== HEALTH & ROOM ENDPOINTS ==========


@app.api_route("/health", methods=["GET", "HEAD"])
def health_check():
    return {
        "status": "ok",
        "app": "BioChat API",
        "turn_configured": bool(get_env_value("TURN_URLS")),
        "push_configured": bool(get_env_value("VAPID_PUBLIC_KEY") and get_env_value("VAPID_PRIVATE_KEY")),
    }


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

    if payload.audio_data:
        if not payload.audio_data.startswith("data:audio/"):
            raise HTTPException(status_code=400, detail="Invalid voice note audio format.")
        if len(payload.audio_data) > 750_000:
            raise HTTPException(status_code=400, detail="Voice note is too large. Keep recordings under 2 minutes.")

    msg = ChatMessage(
        room_slug=room_slug,
        sender=sender,
        content=content,
        client_id=payload.client_id,
        reply_to_sender=payload.reply_to_sender,
        reply_to_content=payload.reply_to_content,
        msg_type=payload.msg_type or "text",
        audio_data=payload.audio_data,
        audio_duration=payload.audio_duration,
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
                "reply_to_sender": msg.reply_to_sender,
                "reply_to_content": msg.reply_to_content,
                "msg_type": msg.msg_type,
                "audio_data": msg.audio_data,
                "audio_duration": msg.audio_duration,
                "created_at": msg.created_at.isoformat(),
            },
        },
    )
    return msg


@app.delete("/rooms/{room_slug}/messages/{message_id}")
async def delete_room_message(
    room_slug: str,
    message_id: int,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    msg = session.exec(
        select(ChatMessage).where(
            ChatMessage.id == message_id,
            ChatMessage.room_slug == room_slug,
        )
    ).first()
    if not msg:
        raise HTTPException(status_code=404, detail="Message not found.")
    if msg.sender.lower() != current_user.display_name.lower():
        raise HTTPException(status_code=403, detail="You can only delete your own messages.")

    session.delete(msg)
    session.commit()

    await manager.broadcast(
        room_slug,
        {"type": "delete", "id": message_id},
    )
    return {"status": "deleted", "id": message_id}


# ========== LIVE WEBSOCKET ENDPOINTS (GLOBAL RINGING, CALL LINKS & ROOM CHAT) ==========

SIGNALING_TYPES = {
    "call-offer",
    "call-ringing",
    "call-answer",
    "call-ice",
    "call-reject",
    "call-end",
    "call-ready",
    "call-audio",
    "call-video",
}


def resolve_user_from_token(raw_token: str) -> User | None:
    if not raw_token:
        return None
    with Session(engine) as session:
        user_session = session.exec(
            select(UserSession).where(UserSession.token_hash == hash_token(raw_token))
        ).first()
        if not user_session or _is_expired(user_session.expires_at):
            return None
        return session.get(User, user_session.user_id)


@app.websocket("/ws/user")
async def user_signal_websocket(websocket: WebSocket, token: str = ""):
    user = resolve_user_from_token(token)
    if not user:
        await websocket.close(code=4401)
        return

    await user_signals.connect(user.phone, websocket)
    try:
        while True:
            raw = await websocket.receive_text()
            try:
                data = json.loads(raw)
            except json.JSONDecodeError:
                continue

            msg_type = data.get("type")
            if msg_type == "ping":
                await websocket.send_text('{"type":"pong"}')
                continue

            to_phone_raw = data.get("to_phone") or ""
            if msg_type not in SIGNALING_TYPES or not to_phone_raw:
                continue

            try:
                target_phone = normalize_phone(to_phone_raw)
            except HTTPException:
                continue

            with Session(engine) as session:
                target_user = find_user_by_phone(session, target_phone)
                canonical_target = target_user.phone if target_user else target_phone

            relay = {
                **data,
                "to_phone": canonical_target,
                "from": user.display_name,
                "from_phone": user.phone,
            }
            delivered = await user_signals.send_to_phone(canonical_target, relay)

            if msg_type == "call-offer":
                if delivered:
                    await websocket.send_text(
                        json.dumps({"type": "call-ringing", "to_phone": canonical_target})
                    )
                elif not target_user:
                    await websocket.send_text(
                        json.dumps({"type": "call-unregistered", "to_phone": canonical_target})
                    )
                else:
                    # Wake up sleeping phone via Web Push if subscribed
                    with Session(engine) as session:
                        call_label = "video" if data.get("callType") == "video" else "voice"
                        send_web_push_to_phone(
                            session,
                            canonical_target,
                            title=f"Incoming BioChat {call_label} call",
                            body=f"{user.display_name} ({user.phone}) is calling you",
                            url="/",
                        )
                    await websocket.send_text(
                        json.dumps({"type": "call-offline", "to_phone": canonical_target})
                    )
    except WebSocketDisconnect:
        user_signals.disconnect(user.phone, websocket)


@app.websocket("/ws/call-link/{code}")
async def call_link_websocket(websocket: WebSocket, code: str, username: str = "Guest"):
    room_key = f"link_{code.strip()}"
    await manager.connect(room_key, websocket, username)
    try:
        while True:
            raw = await websocket.receive_text()
            try:
                data = json.loads(raw)
            except json.JSONDecodeError:
                continue

            msg_type = data.get("type")
            if msg_type == "ping":
                await websocket.send_text('{"type":"pong"}')
                continue
            if msg_type in SIGNALING_TYPES:
                relay = {**data, "from": data.get("from") or username}
                await manager.broadcast(room_key, relay, exclude=websocket)
    except WebSocketDisconnect:
        await manager.disconnect(room_key, websocket)


@app.websocket("/ws/{room_slug}")
async def websocket_endpoint(websocket: WebSocket, room_slug: str, username: str = "Guest"):
    await manager.connect(room_slug, websocket, username)
    try:
        while True:
            raw = await websocket.receive_text()
            try:
                data = json.loads(raw)
            except json.JSONDecodeError:
                continue

            msg_type = data.get("type")
            if msg_type == "ping":
                await websocket.send_text('{"type":"pong"}')
                continue
            if msg_type == "typing":
                await manager.broadcast(
                    room_slug,
                    {"type": "typing", "username": data.get("username") or username},
                    exclude=websocket,
                )
            elif msg_type == "recording":
                await manager.broadcast(
                    room_slug,
                    {
                        "type": "recording",
                        "username": data.get("username") or username,
                        "active": bool(data.get("active", True)),
                    },
                    exclude=websocket,
                )
            elif msg_type in SIGNALING_TYPES:
                relay = {**data, "from": data.get("from") or username}
                await manager.broadcast(room_slug, relay, exclude=websocket)
    except WebSocketDisconnect:
        await manager.disconnect(room_slug, websocket)


# ========== SERVE FRONTEND, PWA MANIFEST & SERVICE WORKER ON SAME ORIGIN ==========


NO_CACHE_HEADERS = {
    "Cache-Control": "no-cache, no-store, must-revalidate",
    "Pragma": "no-cache",
    "Expires": "0",
}


@app.api_route("/", methods=["GET", "HEAD"])
@app.get("/index.html")
def serve_index():
    return FileResponse(BASE_DIR / "index.html", headers=NO_CACHE_HEADERS)


@app.get("/style.css")
def serve_css():
    return FileResponse(BASE_DIR / "style.css", media_type="text/css", headers=NO_CACHE_HEADERS)


@app.get("/script.js")
def serve_js():
    return FileResponse(BASE_DIR / "script.js", media_type="application/javascript", headers=NO_CACHE_HEADERS)


@app.get("/sw.js")
def serve_sw():
    return FileResponse(BASE_DIR / "sw.js", media_type="application/javascript", headers=NO_CACHE_HEADERS)


@app.get("/manifest.json")
def serve_manifest():
    return FileResponse(BASE_DIR / "manifest.json", media_type="application/manifest+json")


@app.get("/icon.svg")
def serve_icon():
    return FileResponse(BASE_DIR / "icon.svg", media_type="image/svg+xml")


@app.get("/icon-192.png")
def serve_icon_192():
    return FileResponse(BASE_DIR / "icon-192.png", media_type="image/png")


@app.get("/icon-512.png")
def serve_icon_512():
    return FileResponse(BASE_DIR / "icon-512.png", media_type="image/png")


# ========== PLAY STORE & APP STORE COMPLIANCE ENDPOINTS ==========


@app.get("/.well-known/assetlinks.json")
def serve_assetlinks():
    """Android Digital Asset Links for Google Play Trusted Web Activity (TWA)."""
    package_name = get_env_value("ANDROID_PACKAGE_NAME")
    fingerprints_raw = get_env_value("ANDROID_SHA256_FINGERPRINT")
    if not package_name or not fingerprints_raw:
        return JSONResponse(content=[])

    fingerprints = [fp.strip() for fp in fingerprints_raw.split(",") if fp.strip()]
    return JSONResponse(
        content=[
            {
                "relation": ["delegate_permission/common.handle_all_urls"],
                "target": {
                    "namespace": "android_app",
                    "package_name": package_name,
                    "sha256_cert_fingerprints": fingerprints,
                },
            }
        ]
    )


PRIVACY_POLICY_HTML = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>BioChat Privacy Policy</title>
<style>
  body { font-family: Inter, system-ui, -apple-system, sans-serif; background: #F8FAFC; color: #0F172A; margin: 0; padding: 32px 18px; line-height: 1.65; }
  main { max-width: 740px; margin: 0 auto; background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 18px; padding: 32px; box-shadow: 0 10px 28px rgba(15,23,42,.06); }
  h1 { margin-top: 0; color: #1D4ED8; font-size: 1.8rem; }
  h2 { margin-top: 26px; font-size: 1.15rem; color: #0F172A; }
  p, li { color: #334155; font-size: 0.96rem; }
  a { color: #2563EB; text-decoration: none; font-weight: 600; }
  a:hover { text-decoration: underline; }
  .badge { display: inline-block; padding: 4px 10px; border-radius: 999px; background: #EFF6FF; color: #1D4ED8; font-size: 0.8rem; font-weight: 600; margin-bottom: 12px; }
</style>
</head>
<body>
<main>
  <span class="badge">BioChat Legal</span>
  <h1>BioChat Privacy Policy</h1>
  <p><strong>Effective Date:</strong> December 2026</p>
  <p>BioChat provides free, low-data Wi-Fi and internet messaging and voice/video calling. We collect only the minimum information required to operate the service.</p>

  <h2>1. Information We Collect</h2>
  <ul>
    <li><strong>Account Information:</strong> Your phone number, chosen display name, and a securely hashed password (never stored in plain text).</li>
    <li><strong>Contacts &amp; Messages:</strong> Contact names and phone numbers you add, chat messages you send, and recent call history (duration, time, call type).</li>
    <li><strong>Notifications (Optional):</strong> Browser push subscription endpoints if you opt in to incoming-call notifications.</li>
  </ul>

  <h2>2. Microphone, Camera &amp; Call Privacy</h2>
  <p>BioChat requests access to your <strong>microphone</strong> (for voice calls) and <strong>camera</strong> (only when you start or accept a video call). Audio and video streams are transmitted directly over WebRTC encrypted in transit with DTLS-SRTP. BioChat does <strong>not</strong> record or store call audio or video.</p>

  <h2>3. How We Use &amp; Share Data</h2>
  <ul>
    <li>We use your data strictly to deliver messages, connect calls, and sync your account across sessions.</li>
    <li>We <strong>never sell</strong> your phone number, contacts, or personal information to advertisers or third parties.</li>
  </ul>

  <h2>4. Deleting Your Account &amp; Data</h2>
  <p>You can permanently delete your BioChat account and associated data (profile, sessions, contacts, call links, call logs, and push subscriptions) at any time:</p>
  <ul>
    <li><strong>In the app:</strong> Tap your profile in the bottom-left sidebar and choose <em>Delete Account</em>.</li>
    <li><strong>On the web:</strong> Visit our <a href="/delete-account">Delete Account page</a>.</li>
  </ul>

  <p style="margin-top: 28px;"><a href="/">&larr; Back to BioChat</a></p>
</main>
</body>
</html>"""


DELETE_ACCOUNT_HTML = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Delete BioChat Account</title>
<style>
  body { font-family: Inter, system-ui, -apple-system, sans-serif; background: #F8FAFC; color: #0F172A; margin: 0; padding: 32px 18px; display: grid; place-items: center; min-height: 100vh; box-sizing: border-box; }
  main { width: 100%; max-width: 440px; background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 18px; padding: 28px; box-shadow: 0 10px 28px rgba(15,23,42,.08); }
  h1 { margin: 0 0 8px; font-size: 1.45rem; color: #DC2626; }
  p { color: #475569; font-size: 0.92rem; line-height: 1.5; }
  form { display: flex; flex-direction: column; gap: 12px; margin-top: 18px; }
  input { padding: 12px 14px; border-radius: 10px; border: 1px solid #CBD5E1; font-size: 0.95rem; }
  button { padding: 12px; border: none; border-radius: 10px; background: #EF4444; color: #FFFFFF; font-size: 0.95rem; font-weight: 600; cursor: pointer; }
  button:disabled { opacity: 0.6; cursor: not-allowed; }
  .msg { margin-top: 12px; padding: 10px 12px; border-radius: 10px; font-size: 0.88rem; display: none; }
  .msg.err { display: block; background: #FEF2F2; color: #B91C1C; border: 1px solid #FECACA; }
  .msg.ok { display: block; background: #ECFDF5; color: #047857; border: 1px solid #A7F3D0; }
  a { display: inline-block; margin-top: 16px; color: #2563EB; text-decoration: none; font-size: 0.9rem; font-weight: 600; }
</style>
</head>
<body>
<main>
  <h1>Delete BioChat Account</h1>
  <p>Enter your registered phone number and password to permanently delete your BioChat account, saved contacts, sessions, call logs, and push subscriptions. This action cannot be undone.</p>
  <form id="del-form">
    <input type="tel" id="phone" placeholder="Phone number (e.g. +234 801 234 5678)" required>
    <input type="password" id="password" placeholder="Your password" minlength="6" required>
    <button type="submit" id="del-btn">Permanently Delete Account</button>
  </form>
  <div id="status" class="msg"></div>
  <a href="/">&larr; Back to BioChat</a>
</main>
<script>
document.getElementById("del-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const btn = document.getElementById("del-btn");
  const status = document.getElementById("status");
  status.className = "msg";
  btn.disabled = true;
  try {
    const res = await fetch("/auth/delete-account-web", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        phone: document.getElementById("phone").value.trim(),
        password: document.getElementById("password").value
      })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      status.textContent = data.detail || "Could not delete account.";
      status.className = "msg err";
    } else {
      localStorage.clear();
      status.textContent = "Your BioChat account and data have been permanently deleted.";
      status.className = "msg ok";
      document.getElementById("del-form").reset();
    }
  } catch (err) {
    status.textContent = "Network error. Please try again.";
    status.className = "msg err";
  } finally {
    btn.disabled = false;
  }
});
</script>
</body>
</html>"""


@app.get("/privacy", response_class=HTMLResponse)
def serve_privacy_policy():
    return HTMLResponse(content=PRIVACY_POLICY_HTML)


@app.get("/delete-account", response_class=HTMLResponse)
def serve_delete_account_page():
    return HTMLResponse(content=DELETE_ACCOUNT_HTML)


if __name__ == "__main__":
    import uvicorn

    port = int(os.getenv("PORT", "8000"))
    uvicorn.run(app, host="0.0.0.0", port=port)
