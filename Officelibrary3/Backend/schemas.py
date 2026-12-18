"""Pydantic-схемы для валидации входящих запросов и формирования ответов API."""

from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field


# Пользователи и Авторизация
class UserCreate(BaseModel):
    """Схема регистрации нового сотрудника."""
    name: str = Field(..., min_length=2, max_length=100)
    email: str = Field(..., min_length=5, max_length=120)
    password: str = Field(..., min_length=4, max_length=100)
    department: str = Field(default="Разработка", max_length=100)


class UserLogin(BaseModel):
    """Схема входа в систему."""
    email: str
    password: str


class UserResponse(BaseModel):
    """Схема данных пользователя в ответе API."""
    id: int
    name: str
    email: str
    department: str
    role: str
    active_loans_count: int = 0
    total_loans_count: int = 0

    class Config:
        from_attributes = True


# Книги(Book)
class BookCreate(BaseModel):
    """Схема добавления новой книги администратором."""
    title: str = Field(..., min_length=1, max_length=200)
    author: str = Field(..., min_length=1, max_length=150)
    genre: str = Field(default="Бизнес", max_length=80)
    year: Optional[int] = Field(default=2024, ge=1400, le=2100)
    description: str = Field(default="", max_length=2000)
    inventory: str = Field(..., min_length=2, max_length=50)


class BookUpdate(BaseModel):
    """Схема редактирования информации о книге."""
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    author: Optional[str] = Field(None, min_length=1, max_length=150)
    genre: Optional[str] = None
    year: Optional[int] = Field(None, ge=1400, le=2100)
    description: Optional[str] = None
    inventory: Optional[str] = None
    available: Optional[bool] = None


class BookResponse(BaseModel):
    """Схема карточки книги для каталога и админки."""
    id: int
    title: str
    author: str
    genre: str
    year: Optional[int]
    description: str
    inventory: str
    rating: float
    available: bool
    holder_name: Optional[str] = None

    class Config:
        from_attributes = True


# Выдачи (Loan)
class LoanCreate(BaseModel):
    """Схема оформления выдачи книги."""
    user_id: int
    book_id: int
    days: int = Field(default=14, ge=1, le=60)


class RateBookRequest(BaseModel):
    """Схема оценки прочитанной книги."""
    rating: int = Field(..., ge=1, le=5)


class LoanResponse(BaseModel):
    """Схема записи о выдаче книги."""
    id: int
    user_id: int
    user_name: str
    book_id: int
    book_title: str
    book_author: str
    book_genre: str
    book_inventory: str
    taken_at: datetime
    due_at: datetime
    returned_at: Optional[datetime]
    status: str
    user_rating: Optional[int]

    class Config:
        from_attributes = True
