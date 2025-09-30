import { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { supabase } from './lib/supabase'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './components/ui/table'
import { Badge } from './components/ui/badge'
import AddStudentPage from './pages/AddStudentPage'

function StudentsPage() {
  const [students, setStudents] = useState([])

  useEffect(() => {
    fetchStudents()
  }, [])

  const fetchStudents = async () => {
    const { data: studentsData, error } = await supabase
      .from('students')
      .select('*')
      .eq('is_canceled', false)

    if (error) {
      console.error('Error fetching students:', error)
      return
    }

    const studentsWithStatus = await Promise.all(
      studentsData.map(async (student) => {
        const { data: payments } = await supabase
          .from('payments')
          .select('*')
          .eq('student_id', student.id)
          .order('due_date', { ascending: false })
          .limit(1)

        const latestPayment = payments?.[0]
        let status = 'No Payment'

        if (latestPayment) {
          if (latestPayment.paid_at) {
            status = 'Paid'
          } else {
            const dueDate = new Date(latestPayment.due_date)
            const today = new Date()
            const diffTime = dueDate - today
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

            if (diffDays < 0) status = 'Overdue'
            else if (diffDays <= 7) status = 'Due Soon'
            else status = 'Current'
          }
        }

        return { ...student, status }
      })
    )

    setStudents(studentsWithStatus)
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Students</h1>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Grade</TableHead>
            <TableHead>Monthly Fee</TableHead>
            <TableHead>Payment Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {students.map((student) => (
            <TableRow key={student.id}>
              <TableCell>{student.full_name}</TableCell>
              <TableCell>{student.grade}</TableCell>
              <TableCell>{student.monthly_fee}</TableCell>
              <TableCell>
                <Badge
                  variant={
                    student.status === 'Overdue'
                      ? 'destructive'
                      : student.status === 'Due Soon'
                      ? 'secondary'
                      : 'default'
                  }
                >
                  {student.status}
                </Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<StudentsPage />} />
        <Route path="/add-student" element={<AddStudentPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
