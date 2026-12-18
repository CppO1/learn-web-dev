import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import './App.css'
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

  const currentUser = JSON.parse(
    localStorage.getItem('folio_user') || 'null'
  )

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

  const categories = [
    'Все категории',
    ...new Set(books.map(b => b.category).filter(Boolean))
  ]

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

      alert(
        'Книга оформлена на вас! Посмотреть срок возврата можно в разделе «Библиотека».'
      )

      setSelected(null)
      await loadBooks()
    } catch (err) {
      alert(err.message)
    }
  }

  return (
    <div className="catalog-page">

      <header className="profile-header">
        <Link className="profile-logo" to="/">
          folio.
        </Link>

        <span className="profile-brand">
          КОРПОРАТИВНАЯ БИБЛИОТЕКА
        </span>

        <nav className="profile-nav">
          <Link className="active" to="/">Каталог</Link>
          <Link to="/profile">Библиотека</Link>
          <Link to="/history">История</Link>

          {currentUser?.role === 'admin' && (
            <Link to="/admin">Управление</Link>
          )}

          <button
            type="button"
            onClick={() => setShowHelp(true)}
          >
            Помощь
          </button>
        </nav>

        {currentUser ? (
          <Link to="/profile" className="catalog-user">
            {currentUser.name}
          </Link>
        ) : (
          <Link to="/login" className="catalog-user">
            Войти
          </Link>
        )}
      </header>

      <main className="catalog-main">

        <div className="catalog-eyebrow">
          FOLIO / БИБЛИОТЕКА
        </div>

        <section className="catalog-intro">
          <div className="small-label">
            КОРПОРАТИВНАЯ БИБЛИОТЕКА
          </div>

          <h1>
            Каталог<span>.</span>
          </h1>

          <p>
            Книги для работы, новых идей и личного развития.
          </p>

          <div className="catalog-date">
            КОЛЛЕКЦИЯ FOLIO
          </div>
        </section>

        <section className="catalog-filters">

          <div className="catalog-search">
            <span>⌕</span>

            <input
              placeholder="Название книги или автор"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <select
            className="catalog-select"
            value={category}
            onChange={e => setCategory(e.target.value)}
          >
            {categories.map(cat => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            className="catalog-select"
            value={availability}
            onChange={e => setAvailability(e.target.value)}
          >
            <option>Все книги</option>
            <option>Доступна</option>
            <option>Выдана</option>
          </select>

        </section>

        <div className="catalog-results-heading">
          <span>
            РЕЗУЛЬТАТЫ ПОИСКА / {filtered.length}
          </span>

          <span>
            КОЛЛЕКЦИЯ FOLIO
          </span>
        </div>

        {loading ? (
          <div className="catalog-message">
            Загрузка каталога...
          </div>
        ) : (
          <div className="catalog-table-wrapper">

            <table className="catalog-table">
              <thead>
                <tr>
                  <th>КНИГА</th>
                  <th>ГОД</th>
                  <th>ЖАНР</th>
                  <th>РЕЙТИНГ</th>
                  <th>ИНВЕНТАРНЫЙ НОМЕР</th>
                  <th>СТАТУС</th>
                  <th></th>
                </tr>
              </thead>

              <tbody>
                {filtered.map(book => (
                  <tr key={book.id}>

                    <td className="catalog-book">
                      <strong>{book.title}</strong>
                      <span>{book.author}</span>
                    </td>

                    <td>{book.year || '—'}</td>

                    <td>{book.category}</td>

                    <td className="catalog-rating">
                      ★ {Number(book.rating).toFixed(1)}
                    </td>

                    <td className="catalog-inventory">
                      {book.code}
                    </td>

                    <td>
                      <span
                        className={
                          book.available
                            ? 'catalog-status available'
                            : 'catalog-status unavailable'
                        }
                      >
                        {book.status}
                      </span>
                    </td>

                    <td>
                      <Link
                        to={`/book/${book.id}`}
                        className="catalog-details"
                        style={{ textDecoration: 'none' }}
                      >
                        Подробнее ↗
                      </Link>
                    </td>

                  </tr>
                ))}

                {filtered.length === 0 && (
                  <tr>
                    <td colSpan="7" className="catalog-empty">
                      <strong>Книги не найдены</strong>
                      <p>
                        Попробуйте изменить поисковый запрос
                        или фильтры.
                      </p>
                    </td>
                  </tr>
                )}

              </tbody>
            </table>

          </div>
        )}

      </main>

      <footer className="profile-footer">
        <span>library@company.com</span>

        <button onClick={() => setShowHelp(true)}>
          Правила выдачи ↗
        </button>

        <span>Конфиденциальность</span>
      </footer>

      {selected && (
        <div
          className="overlay"
          onClick={() => setSelected(null)}
        >
          <div
            className="modal"
            onClick={e => e.stopPropagation()}
          >
            <button
              className="close"
              onClick={() => setSelected(null)}
            >
              ×
            </button>

            <div className="small-label">
              FOLIO / БИБЛИОТЕКА
            </div>

            <h2>{selected.title}</h2>

            <p>{selected.author}</p>
            <p>Инвентарный номер: {selected.code}</p>
            <p>Категория: {selected.category}</p>

            {selected.description && (
              <p>{selected.description}</p>
            )}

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
        <div
          className="overlay"
          onClick={() => setShowHelp(false)}
        >
          <div
            className="modal"
            onClick={e => e.stopPropagation()}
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

export default Catalog



