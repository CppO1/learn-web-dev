"""Настройки подключения к базе данных SQLite через SQLAlchemy."""

from typing import Generator
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base, Session

SQLALCHEMY_DATABASE_URL: str = "sqlite:///./OfficeLibrary.db"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()


def get_db() -> Generator[Session, None, None]:
    """Создает и закрывает сессию базы данных для каждого HTTP-запроса."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
