import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { api } from './api'

function History() {
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [showHelp, setShowHelp] = useState(false)

  const currentUser = JSON.parse(localStorage.getItem('folio_user') || 'null')

  useEffect(() => {
    const userId = currentUser?.role === 'admin' ? null : currentUser?.id
    api.getLoans(userId)
      .then(data => setHistory(data.filter(l => l.status === 'returned')))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="app">
      <header className="header">
        <Link className="logo" to="/">folio<span>.</span></Link>
        <div className="header-center">КОРПОРАТИВНАЯ БИБЛИОТЕКА</div>
        <nav>
          <Link to="/">Каталог</Link>
          <Link to="/profile">Библиотека</Link>
          <Link className="active" to="/history">История</Link>
          {currentUser?.role === 'admin' && <Link to="/admin">Управление</Link>}
          <button
            type="button"
            className="nav-help"
            onClick={() => setShowHelp(true)}
          >
            Помощь
          </button>
        </nav>
        {currentUser ? (
          <Link to="/profile" className="user-button">{currentUser.name}</Link>
        ) : (
          <Link to="/login" className="user-button">Войти</Link>
        )}
      </header>

      <main className="main">
        <div className="eyebrow">FOLIO / БИБЛИОТЕКА</div>

        <section className="intro">
          <div>
            <div className="small-label">АРХИВ БИБЛИОТЕКИ</div>
            <h1>История выдач<span>.</span></h1>
            <p>Завершённые выдачи и возвращённые книги.</p>
          </div>
        </section>

        <div className="results-heading history-heading">
          <span>ЧИТАТЕЛЬ</span>
          <span>КНИГА / ИНВ. НОМЕР</span>
          <span>ВЫДАНО</span>
          <span>ВОЗВРАЩЕНО</span>
          <span>СТАТУС</span>
        </div>

        {loading ? (
          <p>Загрузка...</p>
        ) : history.length === 0 ? (
          <div className="empty">
            <h2>История возвратов пока пуста</h2>
          </div>
        ) : (
          history.map(item => (
            <div className="history-row" key={item.id}>
              <div>
                <strong>{item.user_name}</strong>
              </div>

              <div>
                <strong>{item.book_title}</strong>
                <p>{item.book_inventory}</p>
              </div>

              <span>{new Date(item.taken_at).toLocaleDateString('ru-RU')}</span>
              <span>{item.returned_at ? new Date(item.returned_at).toLocaleDateString('ru-RU') : '—'}</span>
              <span className="available">Возвращено</span>
            </div>
          ))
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

export default History
