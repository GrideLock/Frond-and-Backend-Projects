from fastapi import FastAPI, HTTPException, Depends
from sqlmodel import SQLModel, Session, select, create_engine, Field
from contextlib import asynccontextmanager
from pathlib import Path
from datetime import datetime, timezone
from fastapi.middleware.cors import CORSMiddleware


BASE_DIR = Path(__file__).parent

def load_calculator_url_data() -> str:
    env_file = BASE_DIR / ".env"
    if not env_file.exists():
        raise RuntimeError(".env file not found in calculator-app/")
    for line in env_file.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        if key.strip() == "DATABASE_URL":
            return value.strip().strip('"').strip('"')
    raise RuntimeError("DATABASE_URL not found in .env")

DATABASE_URL = load_calculator_url_data()
engine = create_engine(DATABASE_URL)

class calculationCreate(SQLModel):
    expression: str
    result: str

class calculation(calculationCreate, table=True):
    id: int | None = Field(default=None, primary_key=True)
    created_at: datetime = Field(default_factory=lambda:
        datetime.now(timezone.utc))
@asynccontextmanager
async def lifespan(app: FastAPI):
    SQLModel.metadata.create_all(engine)
    yield
    
app = FastAPI(lifespan=lifespan)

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
        
@app.get("/calculations", response_model=list[calculation])
def get_calculations(session: Session =Depends(get_session)):
    statement = select(calculation).order_by(calculation.id.desc())
    return session.exec(statement).all()

@app.post("/calculations", response_model=calculation)

def create_calculation(payload: calculationCreate,
                       session: Session = Depends(get_session),
                       ):
    if not payload.expression.strip() or not payload.result.strip():
        raise HTTPException(status_code=400, detail="Expression and result are required")
    calc = calculation(expression=payload.expression.strip(), result=payload.result.strip(),)
    session.add(calc)
    session.commit()
    session.refresh(calc)
    return calc


@app.delete("/calculations/{calc_id}")
def delete_calculation(calc_id: int, session: Session = Depends(get_session)):
    calc = session.get(calculation, calc_id)
    if not calc:
        raise HTTPException(status_code=404, detail="Calculation not found")
    session.delete(calc)
    session.commit()
    return {"deleted_id": calc_id}
