"""Маршруты для регистрации, авторизации и управления читателями."""

import hashlib
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
import models
import schemas
from database import get_db

router = APIRouter(prefix="/auth", tags=["Авторизация и Пользователи"])


def hash_password(password: str) -> str:
    """Возвращает SHA-256 хеш пароля."""
    return hashlib.sha256(password.encode("utf-8")).hexdigest()


@router.post("/register", response_model=schemas.UserResponse, status_code=status.HTTP_201_CREATED)
def register_user(user_data: schemas.UserCreate, db: Session = Depends(get_db)) -> schemas.UserResponse:
    """Регистрирует нового сотрудника в системе."""
    existing = db.query(models.User).filter(models.User.email == user_data.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Пользователь с таким email уже существует")

    new_user = models.User(
        name=user_data.name,
        email=user_data.email,
        password_hash=hash_password(user_data.password),
        department=user_data.department,
        role="reader",
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return schemas.UserResponse(
        id=new_user.id,
        name=new_user.name,
        email=new_user.email,
        department=new_user.department,
        role=new_user.role,
    )


@router.post("/login", response_model=schemas.UserResponse)
def login_user(credentials: schemas.UserLogin, db: Session = Depends(get_db)) -> schemas.UserResponse:
    """Проверяет учетные данные и возвращает профиль сотрудника."""
    user = db.query(models.User).filter(models.User.email == credentials.email).first()
    if not user or user.password_hash != hash_password(credentials.password):
        raise HTTPException(status_code=401, detail="Неверный email или пароль")

    active_count = sum(1 for l in user.loans if l.status == "active")
    return schemas.UserResponse(
        id=user.id,
        name=user.name,
        email=user.email,
        department=user.department,
        role=user.role,
        active_loans_count=active_count,
        total_loans_count=len(user.loans),
    )


@router.get("/users", response_model=List[schemas.UserResponse])
def get_all_readers(db: Session = Depends(get_db)) -> List[schemas.UserResponse]:
    """Возвращает список всех читателей для панели администратора."""
    users = db.query(models.User).all()
    result: List[schemas.UserResponse] = []
    for u in users:
        active_count = sum(1 for l in u.loans if l.status == "active")
        result.append(
            schemas.UserResponse(
                id=u.id,
                name=u.name,
                email=u.email,
                department=u.department,
                role=u.role,
                active_loans_count=active_count,
                total_loans_count=len(u.loans),
            )
        )
    return result
