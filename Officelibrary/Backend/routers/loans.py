"""Маршруты для управления выдачей, возвратом книг и историей чтений."""

from datetime import datetime, timedelta
from typing import List, Optional, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
import models
import schemas
from database import get_db

router = APIRouter(prefix="/loans", tags=["Выдача и История"])


def _serialize_loan(loan: models.Loan) -> schemas.LoanResponse:
    """Формирует полный объект выдачи с данными о книге и читателе."""
    return schemas.LoanResponse(
        id=loan.id,
        user_id=loan.user_id,
        user_name=loan.user.name if loan.user else "Неизвестный",
        book_id=loan.book_id,
        book_title=loan.book.title if loan.book else "Удаленная книга",
        book_author=loan.book.author if loan.book else "",
        book_genre=loan.book.genre if loan.book else "",
        book_inventory=loan.book.inventory if loan.book else "",
        taken_at=loan.taken_at,
        due_at=loan.due_at,
        returned_at=loan.returned_at,
        status=loan.status,
        user_rating=loan.user_rating,
    )


@router.get("", response_model=List[schemas.LoanResponse])
def get_loans(
    user_id: Optional[int] = None,
    status_filter: Optional[str] = None,
    db: Session = Depends(get_db),
) -> List[schemas.LoanResponse]:
    """Возвращает историю выдач (всех или конкретного сотрудника)."""
    query = db.query(models.Loan)
    if user_id is not None:
        query = query.filter(models.Loan.user_id == user_id)
    if status_filter:
        query = query.filter(models.Loan.status == status_filter)

    loans = query.order_by(models.Loan.taken_at.desc()).all()
    return [_serialize_loan(l) for l in loans]


@router.post("", response_model=schemas.LoanResponse, status_code=status.HTTP_201_CREATED)
def borrow_book(loan_data: schemas.LoanCreate, db: Session = Depends(get_db)) -> schemas.LoanResponse:
    """Оформляет выдачу свободной книги сотруднику."""
    user = db.query(models.User).filter(models.User.id == loan_data.user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Пользователь не найден")

    book = db.query(models.Book).filter(models.Book.id == loan_data.book_id).first()
    if not book:
        raise HTTPException(status_code=404, detail="Книга не найдена")
    if not book.available:
        raise HTTPException(status_code=400, detail="Эта книга уже выдана другому сотруднику")

    now = datetime.utcnow()
    new_loan = models.Loan(
        user_id=user.id,
        book_id=book.id,
        taken_at=now,
        due_at=now + timedelta(days=loan_data.days),
        status="active",
    )
    book.available = False

    db.add(new_loan)
    db.commit()
    db.refresh(new_loan)
    return _serialize_loan(new_loan)


@router.post("/{loan_id}/return", response_model=schemas.LoanResponse)
def return_book(loan_id: int, db: Session = Depends(get_db)) -> schemas.LoanResponse:
    """Фиксирует возврат книги в библиотеку."""
    loan = db.query(models.Loan).filter(models.Loan.id == loan_id).first()
    if not loan:
        raise HTTPException(status_code=404, detail="Запись о выдаче не найдена")
    if loan.status == "returned":
        raise HTTPException(status_code=400, detail="Книга уже возвращена")

    loan.status = "returned"
    loan.returned_at = datetime.utcnow()
    if loan.book:
        loan.book.available = True

    db.commit()
    db.refresh(loan)
    return _serialize_loan(loan)


@router.post("/{loan_id}/rate", response_model=schemas.LoanResponse)
def rate_loan_book(
    loan_id: int, rate_data: schemas.RateBookRequest, db: Session = Depends(get_db)
) -> schemas.LoanResponse:
    """Сохраняет оценку сотрудника и пересчитывает средний рейтинг книги."""
    loan = db.query(models.Loan).filter(models.Loan.id == loan_id).first()
    if not loan or not loan.book:
        raise HTTPException(status_code=404, detail="Выдача или книга не найдена")

    book = loan.book
    if loan.user_rating is None:
        total_score = book.rating * book.rating_count + rate_data.rating
        book.rating_count += 1
        book.rating = total_score / book.rating_count
    else:
        total_score = book.rating * book.rating_count - loan.user_rating + rate_data.rating
        book.rating = total_score / book.rating_count

    loan.user_rating = rate_data.rating
    db.commit()
    db.refresh(loan)
    return _serialize_loan(loan)


@router.get("/stats/summary")
def get_admin_stats(db: Session = Depends(get_db)) -> Dict[str, Any]:
    """Возвращает сводную статистику для главной страницы панели администратора."""
    total_books = db.query(models.Book).count()
    available_books = db.query(models.Book).filter(models.Book.available.is_(True)).count()
    active_loans = db.query(models.Loan).filter(models.Loan.status == "active").count()
    total_readers = db.query(models.User).count()

    return {
        "total_books": total_books,
        "available_books": available_books,
        "issued_books": total_books - available_books,
        "active_loans": active_loans,
        "total_readers": total_readers,
    }
