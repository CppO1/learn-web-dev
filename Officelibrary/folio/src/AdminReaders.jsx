import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import './App.css'
import { api } from './api'

function AdminReaders() {
  const [search, setSearch] = useState('')
  const [readers, setReaders] = useState([])
  const [showHelp, setShowHelp] = useState(false)

  useEffect(() => {
    api.getUsers()
      .then(setReaders)
      .catch(console.error)
  }, [])

  const filteredReaders = readers.filter(reader =>
    `${reader.name} ${reader.email} ${reader.department}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  return (
    <div className="app">
      <header className="header">
        <Link className="logo" to="/">folio<span>.</span></Link>
        <div className="header-center">КОРПОРАТИВНАЯ БИБЛИОТЕКА</div>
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
            <h1>Читатели<span>.</span></h1>
            <p>Зарегистрированные сотрудники компании.</p>
          </div>
        </section>

        <div className="admin-tabs">
          <Link to="/admin/books">Книги</Link>
          <Link to="/admin">Выдачи</Link>
          <span className="selected-tab">Читатели</span>
        </div>

        <section className="filters">
          <div className="search-box">
            <span>⌕</span>
            <input
              type="text"
              placeholder="Поиск по имени, почте или отделу"
              value={search}
              onChange={event => setSearch(event.target.value)}
            />
          </div>
        </section>

        <div className="results-heading admin-grid-5">
          <span>СОТРУДНИК</span>
          <span>ПОЧТА</span>
          <span>ОТДЕЛ</span>
          <span>РОЛЬ</span>
          <span>НА РУКАХ</span>
        </div>

        {filteredReaders.map(reader => (
          <div className="admin-row admin-grid-5" key={reader.id}>
            <div>
              <strong>{reader.name}</strong>
            </div>
            <span>{reader.email}</span>
            <span>{reader.department}</span>
            <span>{reader.role === 'admin' ? 'Администратор' : 'Читатель'}</span>
            <span className="available">{reader.active_loans_count} кн.</span>
          </div>
        ))}

        {filteredReaders.length === 0 && (
          <div className="empty">
            <h2>Читатели не найдены</h2>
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

export default AdminReaders
