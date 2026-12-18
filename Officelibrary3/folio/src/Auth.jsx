import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import './App.css'
import { api } from './api'

function Auth() {
  const navigate = useNavigate()

  const [isRegister, setIsRegister] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [department, setDepartment] = useState('Разработка')

  async function handleSubmit(event) {
    event.preventDefault()

    if (!email.trim() || !password.trim()) {
      alert('Заполните все поля')
      return
    }

    if (isRegister && !name.trim()) {
      alert('Введите ваше имя')
      return
    }

    try {
      let user

      if (isRegister) {
        user = await api.register({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password,
          department,
        })
      } else {
        user = await api.login(email.trim().toLowerCase(), password)
      }

      localStorage.setItem('folio_user', JSON.stringify(user))
      localStorage.setItem('userEmail', user.email)
      localStorage.setItem('userName', user.name)

      navigate(user.role === 'admin' ? '/admin' : '/profile')
    } catch (err) {
      alert(err.message)
    }
  }

  return (
    <div className="auth-page">

      <header className="auth-header">
        <Link to="/" className="auth-logo">
          folio.
        </Link>

        <span className="auth-brand">
          КОРПОРАТИВНАЯ БИБЛИОТЕКА
        </span>

        <nav className="auth-nav">
          <Link to="/">Каталог</Link>
          <Link to="/">Библиотека</Link>
          <Link to="/">Помощь</Link>
        </nav>

        <button
          className="auth-header-login"
          onClick={() => setIsRegister(false)}
        >
          Уже есть аккаунт? <strong>Log in ↗</strong>
        </button>
      </header>

      <main className="auth-main">

        <section className="auth-visual">
          <div className="auth-visual-title">
            Хорошее начало,
            

            новая прочитанная
            

            книга
          </div>

          <div className="auth-visual-image">
            <div className="auth-image-caption">
              <span>A SPACE TO KEEP GROWING</span>
              <span>HQ / LEVEL 02</span>
            </div>
          </div>
        </section>

        <section className="auth-form-section">

          <div className="auth-form-content">

            <div className="auth-tabs">
              <button
                className={isRegister ? 'active' : ''}
                onClick={() => setIsRegister(true)}
                type="button"
              >
                Создать аккаунт
              </button>

              <button
                className={!isRegister ? 'active' : ''}
                onClick={() => setIsRegister(false)}
                type="button"
              >
                Войти
              </button>
            </div>

            <p className="auth-description">
              {isRegister
                ? 'Создайте аккаунт в корпоративной библиотеке.'
                : 'Введите корпоративную почту и пароль.'}
            </p>

            <form className="auth-form" onSubmit={handleSubmit}>

              {isRegister && (
                <>
                  <label>Имя</label>
                  <input
                    type="text"
                    placeholder="Ваше имя"
                    value={name}
                    onChange={event => setName(event.target.value)}
                  />

                  <label>Отдел</label>
                  <input
                    type="text"
                    placeholder="Например: Разработка"
                    value={department}
                    onChange={event => setDepartment(event.target.value)}
                  />
                </>
              )}

              <label>Почта</label>
              <input
                type="email"
                placeholder="alex.morgan@company.com"
                value={email}
                onChange={event => setEmail(event.target.value)}
              />

              <label>Пароль</label>
              <input
                type="password"
                placeholder="Введите пароль"
                value={password}
                onChange={event => setPassword(event.target.value)}
              />

              <button className="auth-submit" type="submit">
                {isRegister ? 'Создать аккаунт' : 'Войти'}
                <span>→</span>
              </button>

            </form>

          </div>

        </section>

      </main>

      <footer className="auth-bottom">
        library@company.com
      </footer>

    </div>
  )
}

export default Auth


