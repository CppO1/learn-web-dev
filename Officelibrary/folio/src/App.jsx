import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import './App.css'
import Catalog from './Catalog'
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
        <Route path="/" element={<Catalog />} />
        <Route path="/login" element={<Auth />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/history" element={<History />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/admin/readers" element={<AdminReaders />} />
        <Route path="/admin/books" element={<AdminBooks />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
