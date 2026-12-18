import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { api } from './api'
import './App.css'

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
    <div className="admin-page">

      <header className="profile-header">
        <Link className="profile-logo" to="/">
          folio.
        </Link>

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

        <span className="admin-user">
          Администратор
        </span>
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

            <h1>
              Выдачи<span>.</span>
            </h1>

            <p>
              Управляйте выдачами книг и контролируйте сроки возврата.
            </p>
          </div>
        </section>

        <div className="admin-tabs">
          <Link to="/admin/books">
            Книги
          </Link>

          <span className="selected-tab">
            Выдачи
          </span>

          <Link to="/admin/readers">
            Читатели
          </Link>
        </div>

        <section className="admin-stats">

          <div className="admin-stat-card">
            <span>ТЕКУЩИЕ ВЫДАЧИ</span>
            <strong>{loans.length}</strong>
            <p>Книги на руках у читателей</p>
          </div>

          <div className="admin-stat-card">
            <span>ПРОСРОЧКИ</span>
            <strong className={overdueCount > 0 ? 'overdue-number' : ''}>
              {overdueCount}
            </strong>
            <p>Требуют внимания</p>
          </div>

        </section>

        <section className="admin-content">

          <div className="admin-section-heading">
            <div>
              <div className="small-label">
                АКТИВНОСТЬ БИБЛИОТЕКИ
              </div>

              <h2>Активные выдачи</h2>
            </div>

            <span className="admin-record-count">
              {filtered.length} ЗАПИСЕЙ
            </span>
          </div>

          <div className="admin-filters">

            <div className="admin-search">
              <span>⌕</span>

              <input
                type="text"
                placeholder="Поиск по читателю, книге или номеру"
                value={search}
                onChange={event => setSearch(event.target.value)}
              />
            </div>

            <button
              className={`admin-filter-button ${onlyOverdue ? 'filter-active' : ''}`}
              onClick={() => setOnlyOverdue(!onlyOverdue)}
            >
              {onlyOverdue ? 'Показать все' : 'Только просрочки'}
            </button>

          </div>

          <div className="admin-table-wrapper">

            <table className="admin-table">

              <thead>
                <tr>
                  <th>ЧИТАТЕЛЬ</th>
                  <th>КНИГА / НОМЕР</th>
                  <th>ВЫДАНО</th>
                  <th>ВЕРНУТЬ ДО</th>
                  <th>СТАТУС</th>
                  <th>ДЕЙСТВИЕ</th>
                </tr>
              </thead>

              <tbody>

                {filtered.map(book => (
                  <tr key={book.id}>

                    <td className="admin-reader-cell">
                      <strong>{book.name}</strong>
                    </td>

                    <td className="admin-book-cell">
                      <strong>{book.title}</strong>
                      <span>{book.code}</span>
                    </td>

                    <td>
                      {book.issued}
                    </td>

                    <td>
                      {book.due}
                    </td>

                    <td>
                      <span className={`admin-status ${book.statusText === 'Просрочка' ? 'status-overdue' : 'status-active'}`}>
                        {book.statusText}
                      </span>
                    </td>

                    <td>
                      <button
                        className="admin-return-button"
                        onClick={() => returnBook(book.id)}
                      >
                        Принять возврат
                      </button>
                    </td>

                  </tr>
                ))}

                {filtered.length === 0 && (
                  <tr>
                    <td colSpan="6">
                      <div className="admin-empty">
                        <strong>Выдачи не найдены</strong>
                        <p>
                          Попробуйте изменить поисковый запрос или фильтр.
                        </p>
                      </div>
                    </td>
                  </tr>
                )}

              </tbody>

            </table>

          </div>

          <div className="admin-bottom-note">
            <span>FOLIO / АДМИНИСТРИРОВАНИЕ</span>
            <span>Контроль выдачи и возврата книг</span>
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

export default Admin