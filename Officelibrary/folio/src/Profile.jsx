import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import './App.css'
import { api } from './api'

const COVER_COLORS = ['#D9E4DC', '#E9DFD1', '#E5DCEB', '#E9E4D4', '#DCE3EB', '#EBE0DC']

function Profile() {
  const navigate = useNavigate()
  const [myBooks, setMyBooks] = useState([])
  const [loading, setLoading] = useState(true)
  const [showHelp, setShowHelp] = useState(false)

  const currentUser = JSON.parse(localStorage.getItem('folio_user') || 'null')

  useEffect(() => {
    if (!currentUser) {
      navigate('/login')
      return
    }

    api.getLoans(currentUser.id)
      .then(data => {
        const active = data.filter(l => l.status === 'active')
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

  return (
    <div className="app">
      <header className="header">
        <Link className="logo" to="/">
          folio<span>.</span>
        </Link>

        <div className="header-center">
          КОРПОРАТИВНАЯ БИБЛИОТЕКА
        </div>

        <nav>
          <Link to="/">Каталог</Link>
          <Link className="active" to="/profile">Библиотека</Link>
          <Link to="/history">История</Link>
          {currentUser.role === 'admin' && <Link to="/admin">Управление</Link>}
          <button
            type="button"
            className="nav-help"
            onClick={() => setShowHelp(true)}
          >
            Помощь
          </button>
        </nav>

        <button className="user-button" onClick={logout}>
          Выйти
        </button>
      </header>

      <main className="main">
        <div className="eyebrow">FOLIO / ЛИЧНЫЙ КАБИНЕТ</div>

        <section className="intro">
          <div>
            <div className="small-label">МОЯ БИБЛИОТЕКА</div>
            <h1>
              Привет, {currentUser.name}<span>.</span>
            </h1>
            <p>{currentUser.email} · {currentUser.department}</p>
            <p>История и текущие выдачи.</p>
          </div>
        </section>

        <section className="profile-section">
          <div className="results-heading">
            <span>КНИГИ НА РУКАХ / {myBooks.length}</span>
            <span>СРОК ВОЗВРАТА</span>
          </div>

          {loading ? (
            <p>Загрузка...</p>
          ) : myBooks.length === 0 ? (
            <div className="empty">
              <h2>У вас пока нет взятых книг</h2>
            </div>
          ) : (
            myBooks.map((loan, idx) => {
              const isOverdue = new Date(loan.due_at) < new Date()
              const coverColor = COVER_COLORS[idx % COVER_COLORS.length]
              return (
                <div className="profile-book" key={loan.id}>
                  <div className="mini-book-cover" style={{ backgroundColor: coverColor }}>
                    <span>FOLIO</span>
                    <strong>{loan.book_title}</strong>
                  </div>

                  <div>
                    <h2>{loan.book_title}</h2>
                    <p>{loan.book_author} · {loan.book_inventory}</p>
                  </div>

                  <div className={isOverdue ? 'overdue' : 'available'}>
                    {isOverdue ? 'Просрочена' : 'На руках'}
                  </div>

                  <div className="book-date">
                    {new Date(loan.due_at).toLocaleDateString('ru-RU')}
                  </div>
                </div>
              )
            })
          )}
        </section>
      </main>

      <footer>
        <span>library@company.com</span>
        <button
          type="button"
          className="footer-link-btn"
          onClick={() => setShowHelp(true)}
        >
          Правила выдачи ↗
        </button>
        <span>Конфиденциальность</span>
      </footer>

      {showHelp && (
        <div className="overlay" onClick={() => setShowHelp(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <button className="close" onClick={() => setShowHelp(false)}>
              ×
            </button>

            <div className="small-label">FOLIO / БИБЛИОТЕКА</div>
            <h2>Помощь и правила выдачи</h2>

            <p>Можно взять до 3 книг на 21 день.</p>
            <p>Продление доступно один раз, если книгу никто не ждёт.</p>
            <p>Возврат принимает библиотекарь или оформляется в личном кабинете.</p>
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
