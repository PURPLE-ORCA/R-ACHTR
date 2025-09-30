import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { DashboardPage } from './pages/DashboardPage'
import AddStudentPage from './pages/AddStudentPage'
import { StudentsPage } from './pages/StudentsPage'
import NavigationDock from './components/NavigationDock'

function App() {
  return (
    <BrowserRouter>
      <div className="pb-20">
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/add-student" element={<AddStudentPage />} />
          <Route path="/students" element={<StudentsPage />} />
        </Routes>
        <NavigationDock />
      </div>
    </BrowserRouter>
  )
}

export default App
