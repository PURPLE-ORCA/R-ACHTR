import { useState } from 'react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './ui/table';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { CheckCircle, X } from 'lucide-react';
import { supabase } from '../lib/supabase';

export function StudentsTable({ students, onStudentUpdate }) {
  const [loading, setLoading] = useState(false);

  const getStatusBadge = (student) => {
    if (!student.nextPayment) {
      return <Badge variant="outline">Aucun paiement</Badge>;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dueDate = new Date(student.nextPayment.due_date);

    if (dueDate < today) {
      return <Badge variant="destructive">En Retard</Badge>;
    } else if (dueDate <= new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000)) {
      return <Badge variant="secondary">Échéance Prochaine</Badge>;
    } else {
      return <Badge variant="outline">Actuel</Badge>;
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    return format(new Date(dateString), 'dd/MM/yyyy', { locale: fr });
  };

  const handleMarkPaid = async (student) => {
    if (!student.nextPayment || !student.nextPayment.id) {
      console.error('Invalid payment data:', student.nextPayment);
      return;
    }

    setLoading(true);
    try {
      // Mark current payment as paid
      const { error: updateError } = await supabase
        .from('payments')
        .update({ paid_at: new Date().toISOString() })
        .eq('id', student.nextPayment.id);

      if (updateError) throw updateError;

      // Create next payment (1 month later)
      const nextDueDate = new Date(student.nextPayment.due_date);
      nextDueDate.setMonth(nextDueDate.getMonth() + 1);

      const { error: insertError } = await supabase
        .from('payments')
        .insert({
          student_id: student.id,
          due_date: nextDueDate.toISOString(),
          paid_at: null
        });

      if (insertError) throw insertError;

      onStudentUpdate();
    } catch (error) {
      console.error('Error marking payment as paid:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelStudent = async (studentId) => {
    setLoading(true);
    try {
      const { error } = await supabase
        .from('students')
        .update({ is_canceled: true })
        .eq('id', studentId);

      if (error) throw error;

      onStudentUpdate();
    } catch (error) {
      console.error('Error canceling student:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full">
      <Table>
        <TableHeader>
          <TableRow className="border-b">
            <TableHead className="text-left font-semibold">Nom</TableHead>
            <TableHead className="text-left font-semibold">Classe</TableHead>
            <TableHead className="text-left font-semibold">Montant du Paiement</TableHead>
            <TableHead className="text-left font-semibold">Date d'Échéance</TableHead>
            <TableHead className="text-left font-semibold">Statut</TableHead>
            <TableHead className="text-left font-semibold">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {students.map((student, index) => (
            <TableRow
              key={student.id}
              className={`${
                index % 2 === 0 ? 'bg-gray-50' : 'bg-white'
              } hover:bg-gray-100 transition-colors`}
            >
              <TableCell className="font-medium">{student.full_name}</TableCell>
              <TableCell>{student.grade}</TableCell>
              <TableCell>{student.monthly_fee} DH</TableCell>
              <TableCell>
                {student.nextPayment ? formatDate(student.nextPayment.due_date) : '-'}
              </TableCell>
              <TableCell>{getStatusBadge(student)}</TableCell>
              <TableCell>
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleMarkPaid(student)}
                    disabled={loading || !student.nextPayment}
                    className="h-8 w-8 text-green-600 hover:text-green-700 hover:bg-green-50"
                  >
                    <CheckCircle className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleCancelStudent(student.id)}
                    disabled={loading}
                    className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}