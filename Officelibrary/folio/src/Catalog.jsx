import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from './api'

function Catalog() {
  const [books, setBooks] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)
  const [category, setCategory] = useState('Все категории')
  const [availability, setAvailability] = useState('Все книги')
  const [showHelp, setShowHelp] = useState(false)
  const navigate = useNavigate()

  const currentUser = JSON.parse(localStorage.getItem('folio_user') || 'null')

  const loadBooks = async () => {
    try {
      const data = await api.getBooks()
      setBooks(data)
    } catch (err) {
      console.error('Ошибка загрузки книг:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadBooks()
  }, [])

  const categories = ['Все категории', ...new Set(books.map(b => b.category).filter(Boolean))]

  const filtered = books.filter(book => {
    const matchesSearch =
      `${book.title} ${book.author} ${book.category} ${book.code}`
        .toLowerCase()
        .includes(search.toLowerCase())

    const matchesCategory =
      category === 'Все категории' || book.category === category

    const matchesAvailability =
      availability === 'Все книги' || book.status === availability

    return matchesSearch && matchesCategory && matchesAvailability
  })

  async function handleBorrow(book) {
    if (!currentUser) {
      alert('Сначала войдите в свой корпоративный аккаунт.')
      navigate('/login')
      return
    }

    const confirmed = window.confirm(
      `Подтвердить выдачу книги «${book.title}»?\nСрок выдачи — 21 день.`
    )
    if (!confirmed) return

    try {
      await api.borrowBook(currentUser.id, book.id, 21)
      alert('Книга оформлена на вас! Посмотреть срок возврата можно в разделе «Библиотека».')
      setSelected(null)
      await loadBooks()
    } catch (err) {
      alert(err.message)
    }
  }

  return (
    <div className="app">
      <header className="header">
        <Link className="logo" to="/">folio<span>.</span></Link>
        <div className="header-center">КОРПОРАТИВНАЯ БИБЛИОТЕКА</div>
        <nav>
          <Link className="active" to="/">Каталог</Link>
          <Link to="/profile">Библиотека</Link>
          <Link to="/history">История</Link>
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
            <div className="small-label">КОРПОРАТИВНАЯ БИБЛИОТЕКА</div>
            <h1>Каталог<span>.</span></h1>
            <p>Книги для работы, новых идей и личного развития.</p>
          </div>
          <div className="date">28 НОЯБРЯ 2026</div>
        </section>

        <section className="filters">
          <div className="search-box">
            <span>⌕</span>
            <input
              placeholder="Название книги или автор"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <select
            className="filter-button"
            value={category}
            onChange={e => setCategory(e.target.value)}
          >
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>

          <select
            className="filter-button"
            value={availability}
            onChange={e => setAvailability(e.target.value)}
          >
            <option>Все книги</option>
            <option>Доступна</option>
            <option>Выдана</option>
          </select>
        </section>

        <div className="results-heading">
          <span>РЕЗУЛЬТАТЫ ПОИСКА / {filtered.length}</span>
          <span>КОЛЛЕКЦИЯ FOLIO</span>
        </div>

        {loading ? (
          <p>Загрузка каталога...</p>
        ) : (
          <div className="book-grid">
            {filtered.map(book => (
              <article className="book-card" key={book.id}>
                <div className="book-cover" style={{ backgroundColor: book.color }}>
                  <span>FOLIO</span>
                  <div className="cover-title">{book.title}</div>
                  <div className="cover-author">{book.author}</div>
                  <div className="cover-bottom">LIBRARY EDITION · 2026</div>
                </div>

                <div className="book-info">
                  <div className="book-category">{book.category}</div>
                  <h2>{book.title}</h2>
                  <p>{book.author}</p>
                  <div className="book-bottom">
                    <span>{book.code}</span>
                    <span className={book.status === 'Доступна' ? 'available' : 'unavailable'}>
                      {book.status}
                    </span>
                  </div>
                  <button className="details-button" onClick={() => setSelected(book)}>
                    Подробнее <span>↗</span>
                  </button>
                </div>
              </article>
            ))}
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

      {selected && (
        <div className="overlay" onClick={() => setSelected(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <button className="close" onClick={() => setSelected(null)}>×</button>

            <div className="small-label">FOLIO / БИБЛИОТЕКА</div>

            <h2>{selected.title}</h2>
            <p>{selected.author}</p>
            <p>Инвентарный номер: {selected.code}</p>
            <p>Категория: {selected.category}</p>
            {selected.description && <p>{selected.description}</p>}

            {selected.available ? (
              <button
                className="details-button"
                onClick={() => handleBorrow(selected)}
              >
                Запросить выдачу ↗
              </button>
            ) : (
              <p className="unavailable">
                Сейчас на руках ({selected.holder_name || 'выдана'})
              </p>
            )}

            <button
              className="filter-button"
              onClick={() => setSelected(null)}
            >
              Отмена
            </button>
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

export default Catalog
