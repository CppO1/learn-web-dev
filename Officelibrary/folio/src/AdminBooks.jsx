import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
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
            <h1>Книги<span>.</span></h1>
            <p>Каталог книг и библиотечных экземпляров.</p>
          </div>

          <button
            className="filter-button"
            onClick={() => setShowForm(true)}
          >
            + Добавить книгу
          </button>
        </section>

        <div className="admin-tabs">
          <span className="selected-tab">Книги</span>
          <Link to="/admin">Выдачи</Link>
          <Link to="/admin/readers">Читатели</Link>
        </div>

        <div className="admin-stats">
          <div>
            <strong>{books.length}</strong>
            <span>Всего книг</span>
          </div>

          <div>
            <strong>
              {books.filter(book => book.status === 'Доступна').length}
            </strong>
            <span>Доступны</span>
          </div>

          <div>
            <strong>
              {books.filter(book => book.status === 'Выдана').length}
            </strong>
            <span>На руках</span>
          </div>
        </div>

        <section className="filters">
          <div className="search-box">
            <span>⌕</span>
            <input
              placeholder="Название, автор или инвентарный номер"
              value={search}
              onChange={event => setSearch(event.target.value)}
            />
          </div>
        </section>

        <div className="results-heading admin-grid-5">
          <span>НАЗВАНИЕ / АВТОР</span>
          <span>КАТЕГОРИЯ</span>
          <span>ИНВ. НОМЕР</span>
          <span>СТАТУС</span>
          <span>ДЕЙСТВИЕ</span>
        </div>

        {filteredBooks.map(book => (
          <div className="admin-row admin-grid-5" key={book.id}>
            <div>
              <strong>{book.title}</strong>
              <p>{book.author}</p>
            </div>

            <span>{book.category}</span>
            <span>{book.code}</span>
            <span className={book.available ? 'available' : 'unavailable'}>{book.status}</span>

            <button
              className="return-button"
              onClick={() => deleteBook(book.id)}
            >
              Удалить
            </button>
          </div>
        ))}

        {filteredBooks.length === 0 && (
          <div className="empty">
            <h2>Книги не найдены</h2>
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

      {showForm && (
        <div className="overlay" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={event => event.stopPropagation()}>
            <button
              className="close"
              onClick={() => setShowForm(false)}
            >
              ×
            </button>

            <div className="small-label">FOLIO / КАТАЛОГ</div>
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

              <button type="submit" className="filter-button">
                Добавить книгу
              </button>
            </form>
          </div>
        </div>
      )}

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

export default AdminBooks
