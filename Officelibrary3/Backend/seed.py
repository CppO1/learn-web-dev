"""Скрипт начального заполнения базы данных тестовыми пользователями и книгами."""

from datetime import datetime, timedelta
from database import SessionLocal, engine
import models
from routers.auth import hash_password

models.Base.metadata.create_all(bind=engine)
db = SessionLocal()

if db.query(models.User).count() == 0:
    admin = models.User(
        name="Анна Смирнова (Админ)",
        email="admin@folio.ru",
        password_hash=hash_password("admin123"),
        department="HR и Развитие",
        role="admin",
    )
    reader = models.User(
        name="Иван Петров",
        email="user@folio.ru",
        password_hash=hash_password("user123"),
        department="Разработка",
        role="reader",
    )
    db.add_all([admin, reader])
    db.commit()
    print("Созданы тестовые аккаунты: admin@folio.ru / admin123 и user@folio.ru / user123")

if db.query(models.Book).count() == 0:
    test_books = [
        models.Book(
            title="Мыслить системно",
            author="Донелла Х. Медоуз",
            genre="Системы и стратегия",
            year=2008,
            description="Практическое руководство по распознаванию связей между сложными проблемами.",
            inventory="FOL-TS-001",
            rating=4.8,
            rating_count=5,
            available=True,
        ),
        models.Book(
            title="Дизайн повседневных вещей",
            author="Дон Норман",
            genre="Дизайн",
            year=2013,
            description="Книга о том, как создавать понятные и удобные вещи.",
            inventory="FOL-DE-002",
            rating=4.7,
            rating_count=4,
            available=True,
        ),
        models.Book(
            title="Глубокая работа",
            author="Кэл Ньюпорт",
            genre="Продуктивность",
            year=2016,
            description="Практики концентрации и эффективной работы.",
            inventory="FOL-DW-001",
            rating=4.9,
            rating_count=6,
            available=False,
        ),
        models.Book(
            title="Хорошая стратегия, плохая стратегия",
            author="Ричард Румельт",
            genre="Бизнес",
            year=2011,
            description="О том, как отличать настоящую стратегию от пустых обещаний.",
            inventory="FOL-GS-002",
            rating=4.6,
            rating_count=3,
            available=True,
        ),
        models.Book(
            title="Творческий акт",
            author="Рик Рубин",
            genre="Творчество",
            year=2023,
            description="Размышления о творчестве и поиске вдохновения.",
            inventory="FOL-CA-001",
            rating=4.8,
            rating_count=4,
            available=True,
        ),
    ]
    db.add_all(test_books)
    db.commit()

    # Создадим 1 активную выдачу для книги №3, чтобы в админке и профиле сразу были живые данные
    user = db.query(models.User).filter(models.User.email == "user@folio.ru").first()
    book3 = db.query(models.Book).filter(models.Book.inventory == "FOL-DW-001").first()
    if user and book3:
        loan = models.Loan(
            user_id=user.id,
            book_id=book3.id,
            taken_at=datetime.utcnow() - timedelta(days=3),
            due_at=datetime.utcnow() + timedelta(days=11),
            status="active",
        )
        db.add(loan)
        db.commit()
    print("База данных успешно заполнена книгами!")

db.close()
