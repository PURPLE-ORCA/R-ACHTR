import React, { useState, useEffect } from 'react';
import { supabase } from './supabase';

export function useStudents() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchStudents();

    // Set up real-time subscriptions for students table
    const studentsChannel = supabase
      .channel('public:students')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'students'
        },
        (payload) => {
          console.log('Students table change:', payload);
          fetchStudents();
        }
      )
      .subscribe();

    // Set up real-time subscriptions for payments table
    const paymentsChannel = supabase
      .channel('public:payments')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'payments'
        },
        (payload) => {
          console.log('Payments table change:', payload);
          fetchStudents();
        }
      )
      .subscribe();

    // Cleanup subscriptions on unmount
    return () => {
      studentsChannel.unsubscribe();
      paymentsChannel.unsubscribe();
    };
  }, []);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch active students with their latest payment information
      const { data, error } = await supabase
        .from('students')
        .select(`
          id,
          full_name,
          grade,
          monthly_fee,
          joined_on,
          is_canceled,
          payments (
            id,
            due_date,
            paid_at
          )
        `)
        .eq('is_canceled', false)
        .order('full_name');

      if (error) {
        throw error;
      }

      // Process students to include only the next upcoming payment
      const processedStudents = data.map(student => {
        // Find the next unpaid payment (earliest due_date that is not paid)
        const unpaidPayments = student.payments
          .filter(payment => !payment.paid_at)
          .sort((a, b) => new Date(a.due_date) - new Date(b.due_date));

        const nextPayment = unpaidPayments.length > 0 ? unpaidPayments[0] : null;

        return {
          ...student,
          nextPayment
        };
      });

      setStudents(processedStudents);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching students:', err);
    } finally {
      setLoading(false);
    }
  };

  const categorizeStudents = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const sevenDaysFromNow = new Date(today);
    sevenDaysFromNow.setDate(today.getDate() + 7);

    return {
      overdue: students.filter(student =>
        student.nextPayment &&
        new Date(student.nextPayment.due_date) < today
      ),
      dueSoon: students.filter(student =>
        student.nextPayment &&
        new Date(student.nextPayment.due_date) >= today &&
        new Date(student.nextPayment.due_date) <= sevenDaysFromNow
      ),
      current: students.filter(student =>
        student.nextPayment &&
        new Date(student.nextPayment.due_date) > sevenDaysFromNow
      )
    };
  };

  return {
    students,
    loading,
    error,
    refetch: fetchStudents,
    categorized: categorizeStudents()
  };
}