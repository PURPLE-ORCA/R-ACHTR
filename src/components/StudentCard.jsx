import React, { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PriceBadge } from "./PriceBadge";
import { CheckCircle, X, Loader2 } from "lucide-react";
import { supabase } from "../lib/supabase";
import { addMonths, format } from "date-fns";

export function StudentCard({ student, onUpdate }) {
  const [isMarkingPaid, setIsMarkingPaid] = useState(false);
  const [isCanceling, setIsCanceling] = useState(false);
  const [markPaidError, setMarkPaidError] = useState(null);
  const [cancelStudentError, setCancelStudentError] = useState(null);

  const handleMarkPaid = async () => {
    setIsMarkingPaid(true);
    setMarkPaidError(null);

    try {
      // Find the current payment for this student
      const { data: currentPayment, error: fetchError } = await supabase
        .from('payments')
        .select('*')
        .eq('student_id', student.id)
        .is('paid_at', null)
        .order('due_date', { ascending: true })
        .limit(1)
        .single();

      if (fetchError) {
        console.error('Fetch error details:', fetchError);
        throw new Error('Erreur lors de la récupération du paiement');
      }

      // Mark current payment as paid
      const { error: updateError } = await supabase
        .from('payments')
        .update({ paid_at: new Date().toISOString() })
        .eq('id', currentPayment.id);

      if (updateError) {
        console.error('Update error details:', updateError);
        throw new Error('Erreur lors de la validation du paiement');
      }

      // Create next payment (1 month later)
      const nextDueDate = addMonths(new Date(currentPayment.due_date), 1);
      const { error: createError } = await supabase
        .from('payments')
        .insert({
          id: crypto.randomUUID(),
          student_id: student.id,
          due_date: nextDueDate.toISOString(),
          paid_at: null
        });

      if (createError) {
        console.error('Create error details:', createError);
        throw new Error('Erreur lors de la création du prochain paiement');
      }

      // Call success callback if provided
      if (onUpdate) {
        onUpdate();
      }

    } catch (error) {
      console.error('Error marking student as paid:', error);
      setMarkPaidError(error.message || 'Erreur lors de la validation du paiement');
    } finally {
      setIsMarkingPaid(false);
    }
  };

  const handleCancelStudent = async () => {
    setIsCanceling(true);
    setCancelStudentError(null);

    try {
      const { error } = await supabase
        .from('students')
        .update({ is_canceled: true })
        .eq('id', student.id);

      if (error) {
        console.error('Cancel error details:', error);
        throw new Error('Erreur lors de l\'annulation de l\'élève');
      }

      // Call success callback if provided
      if (onUpdate) {
        onUpdate();
      }

    } catch (error) {
      console.error('Error canceling student:', error);
      setCancelStudentError(error.message || 'Erreur lors de l\'annulation de l\'élève');
    } finally {
      setIsCanceling(false);
    }
  };

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="font-semibold text-lg">{student.full_name}</h3>
            <p className="text-sm text-muted-foreground">{student.grade}</p>
          </div>
          <PriceBadge price={student.monthly_fee} />
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="flex gap-2">
          <Button
            size="sm"
            className="flex-1"
            onClick={handleMarkPaid}
            disabled={isMarkingPaid || isCanceling}
          >
            {isMarkingPaid ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <CheckCircle className="w-4 h-4 mr-2" />
            )}
            {isMarkingPaid ? 'Validation...' : 'Marquer Payé'}
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="flex-1"
            onClick={handleCancelStudent}
            disabled={isMarkingPaid || isCanceling}
          >
            {isCanceling ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <X className="w-4 h-4 mr-2" />
            )}
            {isCanceling ? 'Annulation...' : 'Annuler Élève'}
          </Button>
        </div>

        {/* Error Displays */}
        {markPaidError && (
          <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded-md">
            <p className="text-red-600 text-xs">{markPaidError}</p>
          </div>
        )}

        {cancelStudentError && (
          <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded-md">
            <p className="text-red-600 text-xs">{cancelStudentError}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}