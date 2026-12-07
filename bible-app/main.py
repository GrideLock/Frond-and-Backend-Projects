import os
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from pathlib import Path

from fastapi import Depends, FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlmodel import Field, Session, SQLModel, create_engine, select

BASE_DIR = Path(__file__).parent


def load_database_url() -> str:
    # 1. Check real environment variable first (used by Render / Railway / cloud hosts)
    env_url = os.getenv("DATABASE_URL")
    if env_url:
        url = env_url.strip().strip('"').strip("'")
    else:
        # 2. Fall back to local .env file
        env_file = BASE_DIR / ".env"
        if not env_file.exists():
            raise RuntimeError(
                "DATABASE_URL not set and .env file not found in bible-app/"
            )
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
            raise RuntimeError("DATABASE_URL not found in .env")

    # Ensure SQLAlchemy uses psycopg v3 driver when postgresql:// is provided
    if url.startswith("postgresql://"):
        url = url.replace("postgresql://", "postgresql+psycopg://", 1)
    elif url.startswith("postgres://"):
        url = url.replace("postgres://", "postgresql+psycopg://", 1)

    return url


DATABASE_URL = load_database_url()

# Cloud Postgres hosts (Supabase, Neon, Render) require SSL; localhost does not
is_local_db = any(host in DATABASE_URL for host in ("localhost", "127.0.0.1"))
connect_args = {} if is_local_db else {"sslmode": "require"}
engine = create_engine(DATABASE_URL, pool_pre_ping=True, connect_args=connect_args)

VALID_TYPES = {"bookmark", "highlight", "note"}
VALID_COLORS = {"yellow", "green", "blue", "pink"}


class StudyItemCreate(SQLModel):
    item_type: str
    reference: str
    book: str
    chapter: int
    verse: int
    text: str
    color: str | None = None
    note: str | None = None


class StudyItemUpdate(SQLModel):
    note: str | None = None
    color: str | None = None


class StudyItem(StudyItemCreate, table=True):
    id: int | None = Field(default=None, primary_key=True)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


@asynccontextmanager
async def lifespan(app: FastAPI):
    SQLModel.metadata.create_all(engine)
    yield


app = FastAPI(title="JC-Bible API", lifespan=lifespan)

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


@app.get("/health")
def health_check():
    return {"status": "ok", "app": "JC-Bible API"}


@app.get("/study-items", response_model=list[StudyItem])
def get_study_items(
    item_type: str | None = Query(default=None),
    book: str | None = Query(default=None),
    chapter: int | None = Query(default=None),
    session: Session = Depends(get_session),
):
    statement = select(StudyItem)
    if item_type:
        if item_type not in VALID_TYPES:
            raise HTTPException(status_code=400, detail="Invalid item_type")
        statement = statement.where(StudyItem.item_type == item_type)
    if book:
        statement = statement.where(StudyItem.book == book)
    if chapter is not None:
        statement = statement.where(StudyItem.chapter == chapter)

    statement = statement.order_by(StudyItem.updated_at.desc())
    return session.exec(statement).all()


@app.post("/study-items", response_model=StudyItem)
def create_study_item(
    payload: StudyItemCreate,
    session: Session = Depends(get_session),
):
    item_type = payload.item_type.strip().lower()
    if item_type not in VALID_TYPES:
        raise HTTPException(
            status_code=400,
            detail="item_type must be 'bookmark', 'highlight', or 'note'",
        )

    if item_type == "highlight":
        if not payload.color or payload.color not in VALID_COLORS:
            raise HTTPException(status_code=400, detail="Valid highlight color is required")
        # Update existing highlight color on the same verse instead of duplicating
        existing = session.exec(
            select(StudyItem).where(
                StudyItem.item_type == "highlight",
                StudyItem.reference == payload.reference.strip(),
            )
        ).first()
        if existing:
            existing.color = payload.color
            existing.updated_at = datetime.now(timezone.utc)
            session.add(existing)
            session.commit()
            session.refresh(existing)
            return existing

    if item_type == "bookmark":
        existing = session.exec(
            select(StudyItem).where(
                StudyItem.item_type == "bookmark",
                StudyItem.reference == payload.reference.strip(),
            )
        ).first()
        if existing:
            return existing

    if item_type == "note" and (not payload.note or not payload.note.strip()):
        raise HTTPException(status_code=400, detail="Note text cannot be empty")

    item = StudyItem(
        item_type=item_type,
        reference=payload.reference.strip(),
        book=payload.book.strip(),
        chapter=payload.chapter,
        verse=payload.verse,
        text=payload.text.strip(),
        color=payload.color,
        note=payload.note.strip() if payload.note else None,
    )
    session.add(item)
    session.commit()
    session.refresh(item)
    return item


@app.patch("/study-items/{item_id}", response_model=StudyItem)
def update_study_item(
    item_id: int,
    payload: StudyItemUpdate,
    session: Session = Depends(get_session),
):
    item = session.get(StudyItem, item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Study item not found")

    if payload.note is not None:
        cleaned = payload.note.strip()
        if not cleaned:
            raise HTTPException(status_code=400, detail="Note text cannot be empty")
        item.note = cleaned

    if payload.color is not None:
        if payload.color not in VALID_COLORS:
            raise HTTPException(status_code=400, detail="Invalid highlight color")
        item.color = payload.color

    item.updated_at = datetime.now(timezone.utc)
    session.add(item)
    session.commit()
    session.refresh(item)
    return item


@app.delete("/study-items/{item_id}")
def delete_study_item(item_id: int, session: Session = Depends(get_session)):
    item = session.get(StudyItem, item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Study item not found")
    session.delete(item)
    session.commit()
    return {"deleted_id": item_id}
