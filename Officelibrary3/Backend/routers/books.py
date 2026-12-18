"""Маршруты для работы с каталогом книг и фондом библиотеки."""

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
import models
import schemas
from database import get_db

router = APIRouter(prefix="/books", tags=["Книги"])


def _serialize_book(book: models.Book) -> schemas.BookResponse:
    """Преобразует ORM-объект книги в схему ответа с указанием текущего держателя."""
    active_loan = next((l for l in book.loans if l.status == "active"), None)
    holder_name = active_loan.user.name if active_loan and active_loan.user else None
    return schemas.BookResponse(
        id=book.id,
        title=book.title,
        author=book.author,
        genre=book.genre,
        year=book.year,
        description=book.description or "",
        inventory=book.inventory,
        rating=round(book.rating, 1),
        available=book.available,
        holder_name=holder_name,
    )


@router.get("", response_model=List[schemas.BookResponse])
def get_books(
    search: Optional[str] = None,
    genre: Optional[str] = None,
    only_available: bool = False,
    db: Session = Depends(get_db),
) -> List[schemas.BookResponse]:
    """Возвращает список всех книг с поддержкой поиска и фильтрации."""
    query = db.query(models.Book)
    if genre and genre != "Все":
        query = query.filter(models.Book.genre == genre)
    if only_available:
        query = query.filter(models.Book.available.is_(True))

    books = query.order_by(models.Book.id.desc()).all()
    if search:
        s = search.lower().strip()
        books = [
            b for b in books
            if s in b.title.lower() or s in b.author.lower() or s in b.inventory.lower()
        ]
    return [_serialize_book(b) for b in books]


@router.post("", response_model=schemas.BookResponse, status_code=status.HTTP_201_CREATED)
def create_book(book_data: schemas.BookCreate, db: Session = Depends(get_db)) -> schemas.BookResponse:
    """Добавляет новую книгу в фонд библиотеки (доступно администратору)."""
    existing = db.query(models.Book).filter(models.Book.inventory == book_data.inventory).first()
    if existing:
        raise HTTPException(
            status_code=400,
            detail=f"Книга с инвентарным номером {book_data.inventory} уже существует",
        )

    new_book = models.Book(
        title=book_data.title,
        author=book_data.author,
        genre=book_data.genre,
        year=book_data.year,
        description=book_data.description,
        inventory=book_data.inventory,
        rating=5.0,
        rating_count=1,
        available=True,
    )
    db.add(new_book)
    db.commit()
    db.refresh(new_book)
    return _serialize_book(new_book)


@router.put("/{book_id}", response_model=schemas.BookResponse)
def update_book(
    book_id: int, book_data: schemas.BookUpdate, db: Session = Depends(get_db)
) -> schemas.BookResponse:
    """Обновляет данные о книге в каталоге."""
    book = db.query(models.Book).filter(models.Book.id == book_id).first()
    if not book:
        raise HTTPException(status_code=404, detail="Книга не найдена")

    update_fields = book_data.model_dump(exclude_unset=True)
    for key, value in update_fields.items():
        setattr(book, key, value)

    db.commit()
    db.refresh(book)
    return _serialize_book(book)


@router.delete("/{book_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_book(book_id: int, db: Session = Depends(get_db)) -> None:
    """Удаляет книгу из каталога, если она не находится на руках."""
    book = db.query(models.Book).filter(models.Book.id == book_id).first()
    if not book:
        raise HTTPException(status_code=404, detail="Книга не найдена")
    if not book.available:
        raise HTTPException(status_code=400, detail="Нельзя удалить книгу, которая сейчас выдана читателю")

    db.delete(book)
    db.commit()
