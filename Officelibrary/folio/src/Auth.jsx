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
      <Link to="/" className="logo">
        folio<span>.</span>
      </Link>

      <div className="auth-card">
        <div className="small-label">FOLIO / БИБЛИОТЕКА</div>

        <h1>
          {isRegister ? 'Создать аккаунт' : 'Добро пожаловать'}
          <span>.</span>
        </h1>

        <p>
          {isRegister
            ? 'Зарегистрируйтесь в корпоративной библиотеке.'
            : 'Войдите в корпоративную библиотеку (админ: admin@folio.ru / admin123, читатель: user@folio.ru / user123).'}
        </p>

        <form onSubmit={handleSubmit}>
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

          <label>Корпоративная почта</label>
          <input
            type="email"
            placeholder="name@company.com"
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

          <button type="submit">
            {isRegister ? 'Зарегистрироваться ↗' : 'Войти в библиотеку ↗'}
          </button>
        </form>

        <div className="auth-footer">
          {isRegister ? 'Уже есть аккаунт?' : 'Нет аккаунта?'}

          <button
            type="button"
            onClick={() => setIsRegister(!isRegister)}
          >
            {isRegister ? 'Войти' : 'Зарегистрироваться'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default Auth

