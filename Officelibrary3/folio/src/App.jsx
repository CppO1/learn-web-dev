import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import './App.css'

// Страницы приложения
import Catalog from './Catalog'
import BookDetail from './BookDetail'
import Auth from './Auth'
import Profile from './Profile'
import History from './History'
import Admin from './Admin'
import AdminBooks from './AdminBooks'
import AdminReaders from './AdminReaders'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Каталог — главная страница */}
        <Route path="/" element={<Catalog />} />

        {/* Карточка книги по id */}
        <Route path="/book/:id" element={<BookDetail />} />

        {/* Авторизация / регистрация */}
        <Route path="/login" element={<Auth />} />

        {/* Личный кабинет */}
        <Route path="/profile" element={<Profile />} />

        {/* История выдач */}
        <Route path="/history" element={<History />} />

        {/* Админка — обзор */}
        <Route path="/admin" element={<Admin />} />

        {/* Админка — читатели */}
        <Route path="/admin/readers" element={<AdminReaders />} />

        {/* Админка — книги */}
        <Route path="/admin/books" element={<AdminBooks />} />

        {/* Любой неизвестный адрес → на главную */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App