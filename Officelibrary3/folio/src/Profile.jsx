import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import './App.css'
import { api } from './api'

const COVER_COLORS = [
  '#D9E4DC',
  '#E9DFD1',
  '#E5DCEB',
  '#E9E4D4',
  '#DCE3EB',
  '#EBE0DC'
]

function Profile() {
  const navigate = useNavigate()

  const [myBooks, setMyBooks] = useState([])
  const [allLoans, setAllLoans] = useState([])
  const [loading, setLoading] = useState(true)
  const [showHelp, setShowHelp] = useState(false)

  const currentUser = JSON.parse(
    localStorage.getItem('folio_user') || 'null'
  )

  useEffect(() => {
    if (!currentUser) {
      navigate('/login')
      return
    }

    api.getLoans(currentUser.id)
      .then(data => {
        setAllLoans(data)

        const active = data.filter(
          loan => loan.status === 'active'
        )

        setMyBooks(active)
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  function logout() {
    localStorage.removeItem('folio_user')
    localStorage.removeItem('userEmail')
    localStorage.removeItem('userName')
    navigate('/login')
  }

  if (!currentUser) return null

  const returnedBooks = allLoans.filter(
    loan => loan.status !== 'active'
  ).length

  const freeSlots = Math.max(0, 3 - myBooks.length)

  const roleName =
    currentUser.role === 'admin' ? 'Администратор' : 'Читатель'

  return (
    <div className="profile-page">

      <header className="profile-header">
        <Link className="profile-logo" to="/">
          folio.
        </Link>

        <span className="profile-brand">
          КОРПОРАТИВНАЯ БИБЛИОТЕКА
        </span>

        <nav className="profile-nav">
          <Link to="/">Каталог</Link>
          <Link className="active" to="/profile">Библиотека</Link>
          <Link to="/history">История</Link>

          {currentUser.role === 'admin' && (
            <Link to="/admin">Управление</Link>
          )}

          <button onClick={() => setShowHelp(true)}>
            Помощь
          </button>
        </nav>

        <button className="profile-logout-top" onClick={logout}>
          Выйти ↗
        </button>
      </header>

      <main className="profile-main">

        <div className="profile-eyebrow">
          ЛИЧНЫЙ КАБИНЕТ
        </div>

        <section className="profile-heading">
          <div>
            <h1>Моя библиотека</h1>
            <p>
              Что вы читаете сейчас и что брали раньше.
            </p>
          </div>

          <Link to="/" className="profile-catalog-link">
            Перейти в каталог ↗
          </Link>
        </section>

        <div className="profile-layout">

          <aside className="profile-sidebar">

            <div className="profile-avatar">
              {currentUser.name
                ? currentUser.name
                    .split(' ')
                    .map(part => part[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase()
                : 'FL'}
            </div>

            <h2>{currentUser.name}</h2>

            <p className="profile-email">
              {currentUser.email}
            </p>

            <span className="profile-reader-status">
              ● Активный читатель
            </span>

            <div className="profile-divider" />

            <div className="profile-info">
              <span>ОТДЕЛ</span>
              <strong>{currentUser.department || 'Не указан'}</strong>
            </div>

            <div className="profile-info">
              <span>РОЛЬ</span>
              <strong>{roleName}</strong>
            </div>

            <button
              className="profile-logout-button"
              onClick={logout}
            >
              Выйти из аккаунта ↗
            </button>

            <div className="profile-info-card">
              <div className="profile-info-icon">▤</div>

              <strong>Ваши книги всегда под рукой.</strong>

              <p>
                Можно взять ещё {freeSlots} {freeSlots === 1 ? 'книгу' : 'книги'} на 21 день.
              </p>

              <button onClick={() => setShowHelp(true)}>
                Правила выдачи ↗
              </button>
            </div>

          </aside>

          <section className="profile-content">

            <div className="profile-stats">

              <div className="profile-stat">
                <strong>
                  {String(myBooks.length).padStart(2, '0')}
                </strong>
                <span>ВЫДАНО</span>
              </div>

              <div className="profile-stat">
                <strong>
                  {String(returnedBooks).padStart(2, '0')}
                </strong>
                <span>ВОЗВРАЩЕНО</span>
              </div>

              <div className="profile-stat">
                <strong>
                  {String(freeSlots).padStart(2, '0')}
                </strong>
                <span>СВОБОДНЫЙ СЛОТ</span>
              </div>

            </div>

            <div className="profile-books-heading">
              <h2>Текущие выдачи</h2>

              <Link to="/">
                Каталог ↗
              </Link>
            </div>

            {loading ? (
              <div className="profile-empty">
                Загрузка выдач...
              </div>
            ) : myBooks.length === 0 ? (
              <div className="profile-empty">
                <h3>Пока нет активных выдач</h3>
                <p>
                  Выберите книгу в каталоге, чтобы оформить выдачу.
                </p>
                <Link to="/">
                  Перейти в каталог ↗
                </Link>
              </div>
            ) : (
              <div className="profile-books-list">

                {myBooks.map((loan, idx) => {
                  const isOverdue =
                    new Date(loan.due_at) < new Date()

                  const coverColor =
                    COVER_COLORS[idx % COVER_COLORS.length]

                  return (
                    <article
                      className="profile-book-card"
                      key={loan.id}
                    >

                      <div className="profile-book-top">

                        <div
                          className="profile-book-cover"
                          style={{ backgroundColor: coverColor }}
                        >
                          <span>FOLIO</span>
                          <strong>{loan.book_title}</strong>
                        </div>

                        <div className="profile-book-details">
                          <h3>{loan.book_title}</h3>

                          <p>{loan.book_author}</p>

                          <span>
                            {loan.book_inventory}
                          </span>
                        </div>

                        <div className={
                          isOverdue
                            ? 'profile-book-status overdue'
                            : 'profile-book-status'
                        }>
                          {isOverdue ? 'Просрочена' : 'На руках'}
                        </div>

                      </div>

                      <div className="profile-book-bottom">

                        <div>
                          <span>СТАТУС ВЫДАЧИ</span>
                          <strong>
                            {isOverdue ? 'Срок истёк' : 'Активная выдача'}
                          </strong>
                        </div>

                        <div className="profile-due-date">
                          <span>СРОК ВОЗВРАТА</span>
                          <strong>
                            {new Date(loan.due_at).toLocaleDateString('ru-RU')}
                          </strong>
                        </div>

                      </div>

                    </article>
                  )
                })}

              </div>
            )}

          </section>

        </div>

      </main>

      <footer className="profile-footer">
        <span>library@company.com</span>

        <button onClick={() => setShowHelp(true)}>
          Правила выдачи ↗
        </button>

        <span>Конфиденциальность</span>
      </footer>

      {showHelp && (
        <div
          className="overlay"
          onClick={() => setShowHelp(false)}
        >
          <div
            className="modal"
            onClick={event => event.stopPropagation()}
          >
            <button
              className="close"
              onClick={() => setShowHelp(false)}
            >
              ×
            </button>

            <div className="small-label">
              FOLIO / БИБЛИОТЕКА
            </div>

            <h2>Помощь и правила выдачи</h2>

            <p>Можно взять до 3 книг на 21 день.</p>
            <p>
              Продление доступно один раз, если книгу никто не ждёт.
            </p>
            <p>
              Возврат принимает библиотекарь или оформляется в личном кабинете.
            </p>
            <p>Вопросы: library@company.com</p>

            <button
              className="filter-button"
              onClick={() => setShowHelp(false)}
            >
              Закрыть
            </button>
          </div>
        </div>
      )}

    </div>
  )
}

export default Profile


