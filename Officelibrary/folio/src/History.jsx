import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { api } from './api'
import './App.css'

function History() {
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [showHelp, setShowHelp] = useState(false)

  const currentUser = JSON.parse(
    localStorage.getItem('folio_user') || 'null'
  )

  const isAdmin = currentUser?.role === 'admin'

  useEffect(() => {
    const userId = isAdmin ? null : currentUser?.id

    api.getLoans(userId)
      .then(data => {
        setHistory(data.filter(item => item.status === 'returned'))
      })
      .catch(error => console.error(error))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="history-page">

      <header className="profile-header">
        <Link className="profile-logo" to="/">folio.</Link>

        <span className="profile-brand">
          КОРПОРАТИВНАЯ БИБЛИОТЕКА
        </span>

        <nav className="profile-nav">
          <Link to="/">Каталог</Link>
          <Link to="/profile">Библиотека</Link>
          <Link className="active" to="/history">История</Link>

          {isAdmin && <Link to="/admin">Управление</Link>}

          <button onClick={() => setShowHelp(true)}>
            Помощь
          </button>
        </nav>

        {currentUser ? (
          <Link to="/profile" className="history-user">
            {currentUser.name}
          </Link>
        ) : (
          <Link to="/login" className="history-user">
            Войти ↗
          </Link>
        )}
      </header>

      <main className="history-main">

        <div className="history-eyebrow">
          FOLIO / БИБЛИОТЕКА
        </div>

        <section className="history-intro">
          <div>
            <div className="small-label">АРХИВ БИБЛИОТЕКИ</div>

            <h1>История выдач</h1>

            <p>
              Завершённые выдачи и возвращённые книги.
            </p>
          </div>

          <div className="history-total">
            <strong>{history.length}</strong>
            <span>ВОЗВРАЩЁННЫХ КНИГ</span>
          </div>
        </section>

        <div className="history-table-wrapper">
          <table className="history-table">

            <thead>
              <tr>
                {isAdmin && <th>ЧИТАТЕЛЬ</th>}
                <th>КНИГА / ИНВ. НОМЕР</th>
                <th>ВЫДАНО</th>
                <th>ВОЗВРАЩЕНО</th>
                <th>СТАТУС</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={isAdmin ? 5 : 4}
                    className="history-message"
                  >
                    Загрузка истории...
                  </td>
                </tr>
              ) : history.length === 0 ? (
                <tr>
                  <td
                    colSpan={isAdmin ? 5 : 4}
                    className="history-message"
                  >
                    <strong>История возвратов пока пуста</strong>
                    <p>
                      Здесь появятся книги после их возвращения.
                    </p>
                  </td>
                </tr>
              ) : (
                history.map(item => (
                  <tr key={item.id}>

                    {isAdmin && (
                      <td className="history-reader">
                        <strong>{item.user_name}</strong>
                      </td>
                    )}

                    <td className="history-book">
                      <strong>{item.book_title}</strong>
                      <span>{item.book_inventory}</span>
                    </td>

                    <td>
                      {new Date(item.taken_at).toLocaleDateString('ru-RU')}
                    </td>

                    <td>
                      {item.returned_at
                        ? new Date(item.returned_at).toLocaleDateString('ru-RU')
                        : '—'}
                    </td>

                    <td>
                      <span className="history-status">
                        Возвращено
                      </span>
                    </td>

                  </tr>
                ))
              )}
            </tbody>

          </table>
        </div>

        <div className="history-bottom-note">
          <span>АРХИВ ВЫДАЧ</span>
          <span>Завершённые выдачи, новые сверху.</span>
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

export default History 



