import { useState, useEffect } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { api } from './api'
import './App.css'

const EXTRA_BOOK_META = {
  'Мыслить системно': {
    subtitle: 'Руководство',
    publisher: 'Chelsea Green',
    pages: 240,
    location: 'Центральная библиотека · 2 этаж · Полка В-04',
    aboutFull:
      'Донелла Медоуз объясняет инструменты системного мышления на простых примерах. Она рассказывает о запасах, потоках, обратных связях и закономерностях, которые формируют всё — от рабочей нагрузки команды до экономики в целом. Книга написана ясно и доступно, поэтому читатель может перейти от отдельных событий к пониманию лежащих в их основе структур.',
    takeaways: [
      'Распознавать обратные связи и непредвиденные последствия',
      'Найти точки, где небольшое изменение может привести к значимым результатам',
      'Принимать более точные решения в сложных организациях',
    ],
  },
  'Дизайн повседневных вещей': {
    subtitle: 'Классика UX и проектирования',
    publisher: 'МИФ',
    pages: 384,
    location: 'Центральная библиотека · 2 этаж · Полка Д-01',
    aboutFull:
      'Дон Норман разбирает, почему одними предметами и интерфейсами пользоваться интуитивно понятно, а другие вызывают постоянные ошибки. Книга учит проектировать продукты с опорой на человеческую психологию, ментальные модели и понятную обратную связь.',
    takeaways: [
      'Проектировать интуитивно понятные интерфейсы и продукты',
      'Учитывать ментальные модели пользователей при создании сценариев',
      'Снижать количество ошибок за счёт продуманных ограничений и подсказок',
    ],
  },
  'Глубокая работа': {
    subtitle: 'Правила фокуса в отвлекающемся мире',
    publisher: 'МИФ',
    pages: 272,
    location: 'Центральная библиотека · 2 этаж · Полка П-03',
    aboutFull:
      'Кэл Ньюпорт показывает, почему способность долго концентрироваться без отвлечений стала главным конкурентным преимуществом в интеллектуальной работе. Внутри — практические ритуалы и стратегии планирования дня.',
    takeaways: [
      'Выстраивать рабочие блоки без мессенджеров и переключения контекста',
      'Отличать глубокую работу от поверхностной рутины',
      'Осваивать сложные навыки быстрее за счёт сфокусированной практики',
    ],
  },
  'Хорошая стратегия, плохая стратегия': {
    subtitle: 'В чём отличие и почему это важно',
    publisher: 'МИФ',
    pages: 448,
    location: 'Центральная библиотека · 2 этаж · Полка Б-02',
    aboutFull:
      'Ричард Румельт разбирает разницу между настоящей стратегией, которая опирается на диагностику ключевой проблемы и сфокусированные действия, и набором красивых лозунгов без реального плана.',
    takeaways: [
      'Отличать реальную стратегию от пустых целей и лозунгов',
      'Формулировать ядро стратегии: диагноз, направляющую политику и действия',
      'Находить скрытые точки рычага в бизнесе и продукте',
    ],
  },
  'Творческий акт': {
    subtitle: 'Способ бытия',
    publisher: 'Бомбора',
    pages: 416,
    location: 'Центральная библиотека · 2 этаж · Полка Т-05',
    aboutFull:
      'Рик Рубин делится наблюдениями о природе креативности, внимательности к миру и преодолении творческих тупиков. Книга помогает по-новому взглянуть на процесс создания идей в любой профессии.',
    takeaways: [
      'Развивать наблюдательность и находить идеи в повседневных деталях',
      'Преодолевать страх чистого листа и перфекционизм',
      'Выстраивать устойчивую практику создания нового',
    ],
  },
}

function BookDetail() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [book, setBook] = useState(null)
  const [copies, setCopies] = useState([])
  const [loans, setLoans] = useState([])
  const [loading, setLoading] = useState(true)
  const [borrowing, setBorrowing] = useState(false)
  const [showHelp, setShowHelp] = useState(false)

  const currentUser = JSON.parse(localStorage.getItem('folio_user') || 'null')

  const loadData = async () => {
    try {
      const [allBooks, allLoans] = await Promise.all([
        api.getBooks(),
        api.getLoans().catch(() => []),
      ])

      const found = allBooks.find(b => String(b.id) === String(id))
      setBook(found || null)
      setLoans(allLoans)

      if (found) {
        const sameTitleCopies = allBooks.filter(
          b => b.title.trim().toLowerCase() === found.title.trim().toLowerCase()
        )
        setCopies(sameTitleCopies.length > 0 ? sameTitleCopies : [found])
      }
    } catch (err) {
      console.error('Ошибка загрузки книги:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [id])

  async function handleBorrow(targetBook) {
    if (!currentUser) {
      alert('Сначала войдите в свой корпоративный аккаунт.')
      navigate('/login')
      return
    }

    const confirmed = window.confirm(
      `Подтвердить выдачу книги «${targetBook.title}» (${targetBook.code})?\nСрок выдачи — 21 день.`
    )
    if (!confirmed) return

    setBorrowing(true)
    try {
      await api.borrowBook(currentUser.id, targetBook.id, 21)
      alert('Книга оформлена на вас! Посмотреть срок возврата можно в разделе «Библиотека».')
      await loadData()
    } catch (err) {
      alert(err.message)
    } finally {
      setBorrowing(false)
    }
  }

  if (loading) {
    return (
      <div className="catalog-page">
        <header className="profile-header">
          <Link className="profile-logo" to="/">folio.</Link>
          <span className="profile-brand">КОРПОРАТИВНАЯ БИБЛИОТЕКА</span>
        </header>
        <main className="catalog-main">
          <div className="catalog-message">Загрузка карточки книги...</div>
        </main>
      </div>
    )
  }

  if (!book) {
    return (
      <div className="catalog-page">
        <header className="profile-header">
          <Link className="profile-logo" to="/">folio.</Link>
          <span className="profile-brand">КОРПОРАТИВНАЯ БИБЛИОТЕКА</span>
        </header>
        <main className="catalog-main">
          <div className="catalog-empty">
            <strong>Книга не найдена</strong>
            <p>Возможно, она была удалена из каталога.</p>
            <Link to="/" className="btn-primary" style={{ marginTop: 16 }}>
              Вернуться в каталог
            </Link>
          </div>
        </main>
      </div>
    )
  }

  const meta = EXTRA_BOOK_META[book.title] || {
    subtitle: book.category,
    publisher: 'Корпоративный фонд',
    pages: 280,
    location: 'Центральная библиотека · 2 этаж · Полка А-01',
    aboutFull:
      book.description ||
      'Издание из корпоративной библиотеки folio. Доступно для заказа сотрудниками компании на срок до 21 дня.',
    takeaways: [
      'Системный разбор ключевых идей и практических кейсов',
      'Инструменты, применимые в ежедневной командной работе',
      'Рекомендовано коллегами корпоративной библиотеки folio.',
    ],
  }

  const availableCopies = copies.filter(c => c.available)
  const firstAvailableCopy = availableCopies[0] || null
  const reviewsCount = Math.max(4, Math.round(book.rating * 5))

  return (
    <div className="catalog-page">
      <header className="profile-header">
        <Link className="profile-logo" to="/">folio.</Link>
        <span className="profile-brand">КОРПОРАТИВНАЯ БИБЛИОТЕКА</span>

        <nav className="profile-nav">
          <Link className="active" to="/">Каталог</Link>
          <Link to="/profile">Библиотека</Link>
          <Link to="/history">История</Link>
          {currentUser?.role === 'admin' && <Link to="/admin">Управление</Link>}
          <button type="button" onClick={() => setShowHelp(true)}>Помощь</button>
        </nav>

        {currentUser ? (
          <Link to="/profile" className="catalog-user">{currentUser.name}</Link>
        ) : (
          <Link to="/login" className="catalog-user">
            Уже есть аккаунт? <strong>Log in ↗</strong>
          </Link>
        )}
      </header>

      <main className="book-detail-main">
        {/* Хлебные крошки */}
        <div className="book-breadcrumbs">
          <div className="book-breadcrumbs-left">
            <Link to="/">← Каталог</Link>
            <span>/</span>
            <span>{book.category}</span>
            <span>/</span>
            <strong>{book.title}</strong>
          </div>
          <span className="book-catalog-number">
            НОМЕР В КАТАЛОГЕ {String(book.id).padStart(4, '0')}
          </span>
        </div>

        {/* Верхняя 3-колоночная секция */}
        <section className="book-detail-hero">
          {/* Колонка 1: Обложка */}
          <div className="book-cover-column">
            <div className="book-large-cover">
              <div className="book-large-cover-header">
                <h2>{book.title}</h2>
                <span>{meta.subtitle.toUpperCase()}</span>
              </div>

              <div className="book-cover-art">
                <svg viewBox="0 0 180 180" fill="none">
                  <ellipse cx="90" cy="90" rx="72" ry="48" stroke="#171717" strokeWidth="1" />
                  <ellipse cx="90" cy="90" rx="58" ry="68" transform="rotate(-25 90 90)" stroke="#171717" strokeWidth="1" />
                  <ellipse cx="90" cy="90" rx="68" ry="38" transform="rotate(35 90 90)" stroke="#171717" strokeWidth="1" />
                  <circle cx="90" cy="90" r="44" stroke="#171717" strokeWidth="1" />
                </svg>
              </div>

              <div className="book-large-cover-footer">
                {book.author}
              </div>
            </div>

            <div className="book-physical-meta">
              <span>☷</span>
              <span>Мягкая обложка · {meta.pages} страниц · Русский</span>
            </div>
          </div>

          {/* Колонка 2: Информация о книге */}
          <div className="book-info-column">
            <div className="book-info-eyebrow">{book.category}</div>
            <h1>{book.title}</h1>
            <p className="book-info-subtitle">{meta.subtitle}</p>
            <p className="book-info-author">{book.author}</p>

            <div className="book-rating-line">
              <span>☆ {Number(book.rating).toFixed(1)}</span>
              <span>/ 5 · {reviewsCount} оценки коллег</span>
            </div>

            <p className="book-description">
              {book.description || meta.aboutFull}
            </p>

            <div className="book-meta-grid">
              <div>
                <span>ГОД ИЗДАНИЯ</span>
                <strong>{book.year || 2023}</strong>
              </div>
              <div>
                <span>ИЗДАТЕЛЬ</span>
                <strong>{meta.publisher}</strong>
              </div>
            </div>
          </div>

          {/* Колонка 3: Блок выдачи */}
          <div className="book-availability-column">
            <div
              className={`book-availability-badge ${
                availableCopies.length > 0 ? 'available' : 'unavailable'
              }`}
            >
              {availableCopies.length > 0
                ? '• Доступна для выдачи'
                : '• Все экземпляры выданы'}
            </div>

            <div className="book-availability-count">
              <strong>{String(availableCopies.length).padStart(2, '0')}</strong>
              <span>/ {String(copies.length).padStart(2, '0')}</span>
            </div>

            <p className="book-availability-summary">
              {availableCopies.length} доступны · {copies.length} экземпляра всего
            </p>

            <ul className="book-availability-facts">
              <li> Срок выдачи — 21 день</li>
              <li> {meta.location}</li>
            </ul>

            {firstAvailableCopy ? (
              <button
                type="button"
                className="btn-primary book-borrow-btn"
                disabled={borrowing}
                onClick={() => handleBorrow(firstAvailableCopy)}
              >
                {borrowing ? 'Оформление...' : 'Взять книгу'}
                <span>→</span>
              </button>
            ) : (
              <div className="book-unavailable-note">
                Нет доступных экземпляров
              </div>
            )}

            <p className="book-availability-hint">
              Выберите доступный экземпляр ниже. После подтверждения выдачи книгу
              можно получить у библиотекаря.
            </p>
          </div>
        </section>

        {/* Секция 01 / О книге и 02 / О чём книга */}
        <section className="book-about-grid">
          <div className="book-about-block">
            <span className="book-section-index">01 / О КНИГЕ</span>
            <h2>О книге</h2>
            <p>{meta.aboutFull}</p>
          </div>

          <div className="book-about-block">
            <span className="book-section-index">02 / О ЧЁМ КНИГА</span>
            <h2>Главные идеи</h2>
            <ul className="book-takeaways">
              {meta.takeaways.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>
        </section>

        {/* Таблица экземпляров */}
        <section className="book-copies-section">
          <div className="book-copies-heading">
            <h2>Экземпляры и доступность</h2>
            <p>Каждый физический экземпляр имеет уникальный инвентарный номер</p>
          </div>

          <div className="catalog-table-wrapper">
            <table className="catalog-table">
              <thead>
                <tr>
                  <th>ИНВЕНТАРНЫЙ №</th>
                  <th>СТАТУС</th>
                  <th>МЕСТОНАХОЖДЕНИЕ</th>
                  <th>ВЫДАЧА / ВОЗВРАТ</th>
                </tr>
              </thead>
              <tbody>
                {copies.map(copy => {
                  const activeLoan = loans.find(
                    l => l.book_id === copy.id && l.status === 'active'
                  )

                  return (
                    <tr key={copy.id}>
                      <td>
                        <strong>{copy.code || `FOL-${String(copy.id).padStart(4, '0')}`}</strong>
                      </td>
                      <td>
                        <span
                          className={`catalog-status ${
                            copy.available ? 'available' : 'unavailable'
                          }`}
                        >
                          {copy.available ? 'Доступен' : 'Выдан'}
                        </span>
                      </td>
                      <td>
                        {meta.location.replace(' · 2 этаж', '')}
                      </td>
                      <td>
                        {copy.available ? (
                          <span className="catalog-inventory">—</span>
                        ) : (
                          <span className="catalog-inventory">
                            {activeLoan?.due_date
                              ? `До ${activeLoan.due_date}`
                              : 'Срок уточняется'}
                          </span>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      <footer className="profile-footer">
        <span>library@company.com</span>
        <button type="button" onClick={() => setShowHelp(true)}>
          Правила выдачи ↗
        </button>
        <span>Политика конфиденциальности</span>
      </footer>

      {showHelp && (
        <div className="overlay" onClick={() => setShowHelp(false)}>
          <div className="modal" onClick={event => event.stopPropagation()}>
            <button className="close" onClick={() => setShowHelp(false)}>×</button>
            <span className="small-label">FOLIO / БИБЛИОТЕКА</span>
            <h2>Помощь и правила выдачи</h2>
            <p>Можно взять до 3 книг на 21 день.</p>
            <p>Продление доступно один раз, если книгу никто не ждёт.</p>
            <p>Возврат принимает библиотекарь или оформляется в личном кабинете.</p>
            <p>Вопросы: library@company.com</p>
            <button className="filter-button" onClick={() => setShowHelp(false)}>
              Закрыть
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default BookDetail