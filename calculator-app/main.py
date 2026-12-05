from fastapi import FastAPI, HTTPException
from sqlmodel import SQLModel, Session, select, create_engine, Field
from contextlib import asynccontextmanager
from fastapi.responses import Response
from pathlib import Path


BASE_DIR = Path(__file__).parent

def load_calculator_url_data() -> str:
    env_file = BASE_DIR / "env"
