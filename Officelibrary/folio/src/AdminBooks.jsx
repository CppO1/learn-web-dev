import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import './App.css'
import { api } from './api'

function AdminBooks() {
  const [books, setBooks] = useState([])
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [showHelp, setShowHelp] = useState(false)
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [category, setCategory] = useState('')
  const [inventory, setInventory] = useState('')

  const loadBooks = async () => {
    try {
      const data = await api.getBooks()
      setBooks(data)
    } catch (err) {
      console.error(err)
    }
  }

  useEffect(() => {
    loadBooks()
  }, [])

  async function addBook(event) {
    event.preventDefault()

    const codeToUse = inventory.trim() || `FOL-NEW-${Date.now().toString().slice(-4)}`

    try {
      await api.addBook({
        title,
        author,
        genre: category || 'Бизнес',
        year: 2026,
        inventory: codeToUse,
        description: '',
      })

      setTitle('')
      setAuthor('')
      setCategory('')
      setInventory('')
      setShowForm(false)

      await loadBooks()
    } catch (err) {
      alert(err.message)
    }
  }

  async function deleteBook(id) {
    if (!window.confirm('Удалить эту книгу из каталога?')) return

    try {
      await api.deleteBook(id)
      await loadBooks()
    } catch (err) {
      alert(err.message)
    }
  }

  const filteredBooks = books.filter(book =>
    `${book.title} ${book.author} ${book.code}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  const availableCount = books.filter(
    book => book.status === 'Доступна'
  ).length

  const borrowedCount = books.filter(
    book => book.status === 'Выдана'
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
              Книги<span>.</span>
            </h1>

            <p>
              Каталог книг и библиотечных экземпляров.
            </p>
          </div>

          <button
            type="button"
            className="filter-button"
            onClick={() => setShowForm(true)}
          >
            + Добавить книгу
          </button>
        </section>

        <div className="admin-tabs">
          <span className="selected-tab">
            Книги
          </span>

          <Link to="/admin">
            Выдачи
          </Link>

          <Link to="/admin/readers">
            Читатели
          </Link>
        </div>

        <section className="admin-stats">

          <div className="admin-stat-card">
            <span>ВСЕ КНИГИ</span>
            <strong>{books.length}</strong>
            <p>Всего записей в каталоге</p>
          </div>

          <div className="admin-stat-card">
            <span>ДОСТУПНЫ</span>
            <strong>{availableCount}</strong>
            <p>Можно получить в библиотеке</p>
          </div>

          <div className="admin-stat-card">
            <span>НА РУКАХ</span>
            <strong>{borrowedCount}</strong>
            <p>Сейчас выданы читателям</p>
          </div>

        </section>

        <section className="admin-content">

          <div className="admin-section-heading">
            <div>
              <div className="small-label">
                КАТАЛОГ FOLIO
              </div>

              <h2>Библиотечный фонд</h2>
            </div>

            <span className="admin-record-count">
              {filteredBooks.length} ЗАПИСЕЙ
            </span>
          </div>

          <div className="admin-filters">
            <div className="admin-search">
              <span>⌕</span>

              <input
                type="text"
                placeholder="Название, автор или инвентарный номер"
                value={search}
                onChange={event => setSearch(event.target.value)}
              />
            </div>
          </div>

          <div className="admin-table-wrapper">

            <table className="admin-table">
              <thead>
                <tr>
                  <th>НАЗВАНИЕ / АВТОР</th>
                  <th>КАТЕГОРИЯ</th>
                  <th>ИНВ. НОМЕР</th>
                  <th>СТАТУС</th>
                  <th>ДЕЙСТВИЕ</th>
                </tr>
              </thead>

              <tbody>
                {filteredBooks.map(book => (
                  <tr key={book.id}>

                    <td className="admin-book-cell">
                      <strong>{book.title}</strong>
                      <p>{book.author}</p>
                    </td>

                    <td>
                      {book.category}
                    </td>

                    <td>
                      {book.code}
                    </td>

                    <td>
                      <span className={`admin-status ${book.available ? 'status-active' : 'status-overdue'}`}>
                        {book.status}
                      </span>
                    </td>

                    <td>
                      <button
                        type="button"
                        className="admin-return-button"
                        onClick={() => deleteBook(book.id)}
                      >
                        Удалить
                      </button>
                    </td>

                  </tr>
                ))}

                {filteredBooks.length === 0 && (
                  <tr>
                    <td colSpan="5">
                      <div className="admin-empty">
                        <strong>Книги не найдены</strong>
                        <p>
                          Попробуйте изменить поисковый запрос
                          или добавить новую книгу.
                        </p>
                      </div>
                    </td>
                  </tr>
                )}

              </tbody>
            </table>

          </div>

          <div className="admin-bottom-note">
            <span>FOLIO / БИБЛИОТЕЧНЫЙ ФОНД</span>
            <span>Управление каталогом книг</span>
          </div>

        </section>

      </main>

      <footer className="profile-footer">
        <span>library@company.com</span>

        <button
          type="button"
          onClick={() => setShowHelp(true)}
        >
          Правила выдачи ↗
        </button>

        <span>Конфиденциальность</span>
      </footer>

      {showForm && (
        <div
          className="overlay"
          onClick={() => setShowForm(false)}
        >
          <div
            className="modal"
            onClick={event => event.stopPropagation()}
          >
            <button
              className="close"
              onClick={() => setShowForm(false)}
            >
              ×
            </button>

            <div className="small-label">
              FOLIO / КАТАЛОГ
            </div>

            <h2>Новая книга</h2>

            <form onSubmit={addBook} className="book-form">

              <label>Название книги</label>
              <input
                value={title}
                onChange={event => setTitle(event.target.value)}
                required
                placeholder="Введите название"
              />

              <label>Автор</label>
              <input
                value={author}
                onChange={event => setAuthor(event.target.value)}
                required
                placeholder="Введите автора"
              />

              <label>Категория</label>
              <input
                value={category}
                onChange={event => setCategory(event.target.value)}
                required
                placeholder="Например, Дизайн"
              />

              <label>Инвентарный номер (необязательно)</label>
              <input
                value={inventory}
                onChange={event => setInventory(event.target.value)}
                placeholder="Например, FOL-DES-05"
              />

              <button
                type="submit"
                className="filter-button"
              >
                Добавить книгу
              </button>

            </form>
          </div>
        </div>
      )}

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

export default AdminBooks



