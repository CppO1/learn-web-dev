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
    `${reader.name} ${reader.email} ${reader.department || ''}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  const adminCount = readers.filter(
    reader => reader.role === 'admin'
  ).length

  return (
    <div className="admin-page">
      <header className="profile-header">
        <Link className="profile-logo" to="/">folio.</Link>

        <span className="profile-brand">
          КОРПОРАТИВНАЯ БИБЛИОТЕКА
        </span>

        <nav className="profile-nav">
          <Link to="/">Каталог</Link>
          <Link to="/profile">Библиотека</Link>
          <Link to="/history">История</Link>
          <Link className="active" to="/admin">Управление</Link>

          <button
            type="button"
            onClick={() => setShowHelp(true)}
          >
            Помощь
          </button>
        </nav>

        <span className="admin-user">Администратор</span>
      </header>

      <main className="admin-main">
        <div className="admin-eyebrow">
          FOLIO / УПРАВЛЕНИЕ
        </div>

        <section className="admin-intro">
          <div>
            <div className="small-label">
              УПРАВЛЕНИЕ БИБЛИОТЕКОЙ
            </div>

            <h1>Читатели<span>.</span></h1>

            <p>Зарегистрированные сотрудники компании.</p>
          </div>
        </section>

        <div className="admin-tabs">
          <Link to="/admin/books">Книги</Link>
          <Link to="/admin">Выдачи</Link>
          <span className="selected-tab">Читатели</span>
        </div>

        <section className="admin-stats">
          <div className="admin-stat-card">
            <span>ВСЕ ЧИТАТЕЛИ</span>
            <strong>{readers.length}</strong>
            <p>Зарегистрированные сотрудники</p>
          </div>

          <div className="admin-stat-card">
            <span>АДМИНИСТРАТОРЫ</span>
            <strong>{adminCount}</strong>
            <p>Пользователи с правами управления</p>
          </div>
        </section>

        <section className="admin-content">
          <div className="admin-section-heading">
            <div>
              <div className="small-label">
                БАЗА ПОЛЬЗОВАТЕЛЕЙ
              </div>

              <h2>Список читателей</h2>
            </div>

            <span className="admin-record-count">
              {filteredReaders.length} ЗАПИСЕЙ
            </span>
          </div>

          <div className="admin-filters">
            <div className="admin-search">
              <span>⌕</span>

              <input
                type="text"
                placeholder="Поиск по имени, почте или отделу"
                value={search}
                onChange={event => setSearch(event.target.value)}
              />
            </div>
          </div>

          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>СОТРУДНИК</th>
                  <th>ЭЛЕКТРОННАЯ ПОЧТА</th>
                  <th>ОТДЕЛ</th>
                  <th>РОЛЬ</th>
                  <th>НА РУКАХ</th>
                </tr>
              </thead>

              <tbody>
                {filteredReaders.map(reader => (
                  <tr key={reader.id}>
                    <td className="admin-reader-cell">
                      <strong>{reader.name}</strong>
                    </td>

                    <td>{reader.email}</td>

                    <td>{reader.department || '—'}</td>

                    <td>
                      <span className={`reader-role ${reader.role === 'admin' ? 'reader-role-admin' : ''}`}>
                        {reader.role === 'admin' ? 'Администратор' : 'Читатель'}
                      </span>
                    </td>

                    <td>
                      <span className="reader-loans">
                        {reader.active_loans_count ?? 0} кн.
                      </span>
                    </td>
                  </tr>
                ))}

                {filteredReaders.length === 0 && (
                  <tr>
                    <td colSpan="5">
                      <div className="admin-empty">
                        <strong>Читатели не найдены</strong>
                        <p>Попробуйте изменить поисковый запрос.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="admin-bottom-note">
            <span>FOLIO / БАЗА ЧИТАТЕЛЕЙ</span>
            <span>Зарегистрированные сотрудники компании</span>
          </div>
        </section>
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



