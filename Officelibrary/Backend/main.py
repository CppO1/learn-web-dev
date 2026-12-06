"""Точка входа FastAPI приложения корпоративной библиотеки OfficeLibrary."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import models
from database import engine
from routers import auth, books, loans

models.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="OfficeLibrary (folio.) API",
    description="REST API корпоративной библиотеки для сотрудников",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(books.router)
app.include_router(loans.router)


@app.get("/", tags=["Система"])
def read_root() -> dict[str, str]:
    """Проверка работоспособности API."""
    return {"status": "ok", "message": "Бэкенд OfficeLibrary работает!"}
