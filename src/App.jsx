import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { DashboardPage } from './pages/DashboardPage'
import AddStudentPage from './pages/AddStudentPage'
import { StudentsPage } from './pages/StudentsPage'
import { FloatingDock } from './components/ui/floating-dock'
import { IconHome2, IconUserPlus, IconUsers } from '@tabler/icons-react'

function App() {
  const items = [
    {
      to: '/',
      icon: IconHome2,
      label: 'Tableau de bord'
    },
    {
      to: '/add-student',
      icon: IconUserPlus,
      label: 'Ajouter un élève'
    },
    {
      to: '/students',
      icon: IconUsers,
      label: 'Tous les élèves'
    }
  ]

  return (
    <BrowserRouter>
      <div className="pb-20">
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/add-student" element={<AddStudentPage />} />
          <Route path="/students" element={<StudentsPage />} />
        </Routes>
        <FloatingDock items={items} />
      </div>
    </BrowserRouter>
  )
}

export default App
