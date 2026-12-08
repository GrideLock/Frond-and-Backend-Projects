import json
import os
import urllib.error
import urllib.parse
import urllib.request
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from pathlib import Path

from fastapi import Depends, FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from sqlmodel import Field, Session, SQLModel, create_engine, select

BASE_DIR = Path(__file__).parent
API_BIBLE_BASE = "https://rest.api.bible/v1"


def load_env_var(var_name: str, required: bool = True) -> str:
    # 1. Check real environment variable first (Render / Railway / cloud hosts)
    env_val = os.getenv(var_name)
    if env_val:
        return env_val.strip().strip('"').strip("'")

    # 2. Fall back to local .env file
    env_file = BASE_DIR / ".env"
    if env_file.exists():
        for line in env_file.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, value = line.split("=", 1)
            if key.strip() == var_name:
                return value.strip().strip('"').strip("'")

    if required:
        raise RuntimeError(f"{var_name} not set in environment or bible-app/.env")
    return ""


def load_database_url() -> str:
    url = load_env_var("DATABASE_URL", required=True)
    if url.startswith("postgresql://"):
        url = url.replace("postgresql://", "postgresql+psycopg://", 1)
    elif url.startswith("postgres://"):
        url = url.replace("postgres://", "postgresql+psycopg://", 1)
    return url


DATABASE_URL = load_database_url()
is_local_db = any(host in DATABASE_URL for host in ("localhost", "127.0.0.1"))
connect_args = {} if is_local_db else {"sslmode": "require"}
engine = create_engine(DATABASE_URL, pool_pre_ping=True, connect_args=connect_args)

VALID_TYPES = {"bookmark", "highlight", "note"}
VALID_COLORS = {"yellow", "green", "blue", "pink"}

# Only allow Kifuliiru, Swahili, and French Bibles
ALLOWED_LANGUAGES = [
    {
        "key": "kifuliiru",
        "label": "Kifuliiru",
        "codes": {"flr"},
        "keywords": ("fuliiru", "kifuliiru", "fuliru"),
    },
    {
        "key": "swahili",
        "label": "Kiswahili (Swahili)",
        "codes": {"swh", "swa", "swc"},
        "keywords": ("swahili", "kiswahili"),
    },
    {
        "key": "french",
        "label": "Français (French)",
        "codes": {"fra", "fre"},
        "keywords": ("french", "français", "francais"),
    },
]

_bibles_cache: dict | None = None
_books_cache: dict[str, list[dict]] = {}


def get_api_bible_key() -> str:
    key = load_env_var("API_BIBLE_KEY", required=False)
    if not key or key == "YOUR_API_BIBLE_KEY":
        raise HTTPException(
            status_code=503,
            detail="API_BIBLE_KEY is not configured. Add API_BIBLE_KEY=your_key to bible-app/.env",
        )
    return key


def api_bible_get(path: str, params: dict | None = None) -> dict:
    api_key = get_api_bible_key()
    url = f"{API_BIBLE_BASE}{path}"
    if params:
        query_str = urllib.parse.urlencode(params)
        url = f"{url}?{query_str}"

    req = urllib.request.Request(
        url,
        headers={
            "api-key": api_key,
            "Accept": "application/json",
            "User-Agent": "JC-Bible-App/1.0",
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=20) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode("utf-8", errors="ignore")
        raise HTTPException(
            status_code=exc.code,
            detail=f"API.Bible error ({exc.code}): {detail or exc.reason}",
        )
    except urllib.error.URLError as exc:
        raise HTTPException(
            status_code=502,
            detail=f"Could not reach API.Bible: {exc.reason}",
        )


def classify_allowed_language(bible_obj: dict) -> str | None:
    lang = bible_obj.get("language") or {}
    code = str(lang.get("id") or "").strip().lower()
    name = f"{lang.get('name', '')} {lang.get('nameLocal', '')} {bible_obj.get('name', '')}".lower()

    for group in ALLOWED_LANGUAGES:
        if code in group["codes"]:
            return group["key"]
        if any(kw in name for kw in group["keywords"]):
            return group["key"]
    return None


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
    has_key = bool(load_env_var("API_BIBLE_KEY", required=False))
    return {"status": "ok", "app": "JC-Bible API", "api_bible_configured": has_key}


# ========== API.BIBLE PROXY ROUTES (KIFULIIRU, SWAHILI, FRENCH ONLY) ==========


@app.get("/api/bibles")
def list_filtered_bibles():
    global _bibles_cache
    if _bibles_cache is not None:
        return _bibles_cache

    raw = api_bible_get("/bibles")
    grouped: dict[str, list[dict]] = {g["key"]: [] for g in ALLOWED_LANGUAGES}

    for b in raw.get("data", []):
        lang_key = classify_allowed_language(b)
        if not lang_key:
            continue
        lang = b.get("language") or {}
        grouped[lang_key].append(
            {
                "id": b.get("id"),
                "name": b.get("name") or b.get("nameLocal") or b.get("id"),
                "nameLocal": b.get("nameLocal") or b.get("name") or "",
                "abbreviation": b.get("abbreviationLocal") or b.get("abbreviation") or "",
                "description": b.get("description") or "",
                "languageKey": lang_key,
                "languageName": lang.get("nameLocal") or lang.get("name") or lang_key,
                "scriptDirection": (lang.get("scriptDirection") or "LTR").lower(),
            }
        )

    for key in grouped:
        grouped[key].sort(key=lambda item: item["name"].lower())

    result = {
        "languages": [
            {
                "key": g["key"],
                "label": g["label"],
                "count": len(grouped[g["key"]]),
            }
            for g in ALLOWED_LANGUAGES
        ],
        "biblesByLanguage": grouped,
    }
    _bibles_cache = result
    return result


@app.get("/api/bibles/{bible_id}/books")
def get_bible_books(bible_id: str):
    if bible_id in _books_cache:
        return {"books": _books_cache[bible_id]}

    raw = api_bible_get(f"/bibles/{urllib.parse.quote(bible_id)}/books", {"include-chapters": "true"})
    books = []
    for book in raw.get("data", []):
        chapters = []
        for ch in book.get("chapters", []):
            num = str(ch.get("number") or "").strip()
            if not num or num.lower() == "intro":
                continue
            chapters.append(
                {
                    "id": ch.get("id"),
                    "number": num,
                    "reference": ch.get("reference") or f"{book.get('name')} {num}",
                }
            )
        if chapters:
            books.append(
                {
                    "id": book.get("id"),
                    "name": book.get("name") or book.get("nameLong") or book.get("id"),
                    "abbreviation": book.get("abbreviation") or book.get("id"),
                    "chapters": chapters,
                }
            )

    _books_cache[bible_id] = books
    return {"books": books}


@app.get("/api/bibles/{bible_id}/chapters/{chapter_id}")
def get_bible_chapter(bible_id: str, chapter_id: str):
    raw = api_bible_get(
        f"/bibles/{urllib.parse.quote(bible_id)}/chapters/{urllib.parse.quote(chapter_id)}",
        {
            "content-type": "html",
            "include-notes": "false",
            "include-titles": "true",
            "include-chapter-numbers": "false",
            "include-verse-numbers": "true",
            "include-verse-spans": "false",
        },
    )
    data = raw.get("data") or {}
    return {
        "id": data.get("id"),
        "bibleId": data.get("bibleId"),
        "bookId": data.get("bookId"),
        "number": data.get("number"),
        "reference": data.get("reference"),
        "verseCount": data.get("verseCount"),
        "content": data.get("content") or "",
        "copyright": data.get("copyright") or "",
    }


@app.get("/api/bibles/{bible_id}/search")
def search_bible(bible_id: str, query: str = Query(..., min_length=1)):
    raw = api_bible_get(
        f"/bibles/{urllib.parse.quote(bible_id)}/search",
        {
            "query": query.strip(),
            "limit": 12,
            "sort": "relevance",
        },
    )
    data = raw.get("data") or {}
    return {
        "query": data.get("query") or query,
        "total": data.get("total") or 0,
        "verses": data.get("verses") or [],
        "passages": data.get("passages") or [],
    }


# ========== POSTGRESQL STUDY ITEMS (BOOKMARKS, HIGHLIGHTS, NOTES) ==========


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


# ========== SERVE FRONTEND ON SAME ORIGIN ==========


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
