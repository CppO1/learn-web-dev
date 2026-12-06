import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { api } from './api'

function Admin() {
  const [loans, setLoans] = useState([])
  const [search, setSearch] = useState('')
  const [onlyOverdue, setOnlyOverdue] = useState(false)
  const [showHelp, setShowHelp] = useState(false)

  const loadLoans = async () => {
    try {
      const data = await api.getLoans()
      const activeLoans = data
        .filter(l => l.status === 'active')
        .map(l => {
          const isOverdue = new Date(l.due_at) < new Date()
          return {
            ...l,
            name: l.user_name,
            title: l.book_title,
            code: l.book_inventory,
            issued: new Date(l.taken_at).toLocaleDateString('ru-RU'),
            due: new Date(l.due_at).toLocaleDateString('ru-RU'),
            statusText: isOverdue ? 'Просрочка' : 'На руках',
          }
        })
      setLoans(activeLoans)
    } catch (err) {
      console.error(err)
    }
  }

  useEffect(() => {
    loadLoans()
  }, [])

  async function returnBook(loanId) {
    const confirmed = window.confirm('Подтвердить получение книги?')
    if (!confirmed) return

    try {
      await api.returnBook(loanId)
      alert('Возврат принят!')
      await loadLoans()
    } catch (err) {
      alert(err.message)
    }
  }

  const filtered = loans.filter(book => {
    const matchesSearch =
      `${book.name} ${book.title} ${book.code}`
        .toLowerCase()
        .includes(search.toLowerCase())

    const matchesStatus =
      !onlyOverdue || book.statusText.includes('Просрочка')

    return matchesSearch && matchesStatus
  })

  const overdueCount = loans.filter(book =>
    book.statusText.includes('Просрочка')
  ).length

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
          <Link to="/profile">Библиотека</Link>
          <Link to="/history">История</Link>
          <Link className="active" to="/admin">Управление</Link>
          <button
            type="button"
            className="nav-help"
            onClick={() => setShowHelp(true)}
          >
            Помощь
          </button>
        </nav>

        <span className="user-button">Администратор</span>
      </header>

      <main className="main">
        <div className="eyebrow">FOLIO / УПРАВЛЕНИЕ</div>

        <section className="intro">
          <div>
            <div className="small-label">УПРАВЛЕНИЕ БИБЛИОТЕКОЙ</div>
            <h1>Выдачи<span>.</span></h1>
            <p>
              Выдавайте книги коллегам и отмечайте возвращённые экземпляры.
            </p>
          </div>
        </section>

        <div className="admin-tabs">
          <Link to="/admin/books">Книги</Link>
          <span className="selected-tab">Выдачи</span>
          <Link to="/admin/readers">Читатели</Link>
        </div>

        <div className="admin-stats">
          <div>
            <strong>{loans.length}</strong>
            <span>Текущие</span>
          </div>

          <div>
            <strong>{overdueCount}</strong>
            <span>Просрочки</span>
          </div>
        </div>

        <section className="filters">
          <div className="search-box">
            <span>⌕</span>
            <input
              placeholder="Читатель, книга или номер"
              value={search}
              onChange={event => setSearch(event.target.value)}
            />
          </div>

          <button
            className="filter-button"
            onClick={() => setOnlyOverdue(!onlyOverdue)}
          >
            {onlyOverdue ? 'Показать все' : 'Только просрочки'}
          </button>
        </section>

        <div className="results-heading admin-grid-5">
          <span>ЧИТАТЕЛЬ</span>
          <span>КНИГА / НОМЕР</span>
          <span>ВЫДАНО</span>
          <span>ВЕРНУТЬ ДО</span>
          <span>ДЕЙСТВИЕ</span>
        </div>

        {filtered.map(book => (
          <div className="admin-row admin-grid-5" key={book.id}>
            <div>
              <strong>{book.name}</strong>
              <p>{book.statusText}</p>
            </div>

            <div>
              <strong>{book.title}</strong>
              <p>{book.code}</p>
            </div>

            <span>{book.issued}</span>
            <span>{book.due}</span>

            <button
              className="return-button"
              onClick={() => returnBook(book.id)}
            >
              Принять возврат
            </button>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="empty">
            <h2>Выдачи не найдены</h2>
          </div>
        )}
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

export default Admin
