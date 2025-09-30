import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { format, addMonths } from 'date-fns';
import { CalendarIcon } from 'lucide-react';
import { z } from 'zod';
import { cn } from '../lib/utils';
import { supabase } from '../lib/supabase';

// Shadcn UI Components
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from './ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from './ui/popover';
import { Button } from './ui/button';
import { Input } from './ui/input';
import {
  RadioGroup,
  RadioGroupItem,
} from './ui/radio-group';
import { Calendar } from './ui/calendar';

// Zod validation schema for the add student form
export const addStudentFormSchema = z.object({
  full_name: z
    .string()
    .min(1, 'Le nom complet est requis')
    .min(2, 'Le nom doit contenir au moins 2 caractères')
    .max(100, 'Le nom ne peut pas dépasser 100 caractères'),

  grade: z
    .string()
    .min(1, 'La classe est requise')
    .refine(
      (value) => {
        const validGrades = [
          '1er primaire', '2ème primaire', '3ème primaire', '4ème primaire', '5ème primaire', '6ème primaire',
          '1ère année collège', '2ème année collège', '3ème année collège',
          '1ère année lycée', '2ème année lycée', '1ère bac'
        ];
        return validGrades.includes(value);
      },
      'Veuillez sélectionner une classe valide'
    ),

  monthly_fee: z
    .number()
    .min(1, 'Le montant mensuel est requis')
    .refine(
      (value) => [100, 120, 150, 200, 250].includes(value),
      'Le montant doit être l\'un des suivants : 100, 120, 150, 200, 250'
    ),

  joined_on: z
    .date({
      required_error: 'La date d\'inscription est requise',
      invalid_type_error: 'Veuillez entrer une date valide'
    }),

  first_due_date: z
    .date({
      required_error: 'La première date d\'échéance est requise',
      invalid_type_error: 'Veuillez entrer une date valide'
    })
    .refine(
      (date, ctx) => {
        // Get the joined_on date from the form data
        const joinedOn = ctx.parent?.joined_on;
        if (joinedOn && date <= joinedOn) {
          return false;
        }
        return true;
      },
      'La première date d\'échéance doit être après la date d\'inscription'
    )
});

const gradeOptions = [
  '1er primaire', '2ème primaire', '3ème primaire', '4ème primaire', '5ème primaire', '6ème primaire',
  '1ère année collège', '2ème année collège', '3ème année collège',
  '1ère année lycée', '2ème année lycée', '1ère bac'
];

const monthlyFeeOptions = [
  { value: 100, label: '100 DH' },
  { value: 120, label: '120 DH' },
  { value: 150, label: '150 DH' },
  { value: 200, label: '200 DH' },
  { value: 250, label: '250 DH' }
];

const AddStudentPageForm = ({ student, onSuccess }) => {
  const [submissionError, setSubmissionError] = useState(null);

  const form = useForm({
    resolver: zodResolver(addStudentFormSchema),
    defaultValues: {
      full_name: student?.full_name || '',
      grade: student?.grade || '',
      monthly_fee: student?.monthly_fee || 100,
      joined_on: student?.joined_on ? new Date(student.joined_on) : new Date(),
      first_due_date: student?.first_due_date ? new Date(student.first_due_date) : new Date(),
    },
  });

  const onSubmit = async (data) => {
    try {
      // Generate UUID for the student
      const studentId = crypto.randomUUID();

      // Prepare student data for Supabase
      const studentData = {
        id: studentId,
        full_name: data.full_name,
        grade: data.grade,
        monthly_fee: data.monthly_fee,
        joined_on: data.joined_on.toISOString(),
        is_canceled: false
      };

      // Insert student record into Supabase
      const { data: student, error: studentError } = await supabase
        .from('students')
        .insert(studentData)
        .select()
        .single();

      if (studentError) {
        console.error('Error creating student:', studentError);
        throw new Error('Erreur lors de la création de l\'élève');
      }

      // Generate UUID for the payment
      const paymentId = crypto.randomUUID();

      // Prepare payment data for Supabase
      const paymentData = {
        id: paymentId,
        student_id: studentId,
        due_date: data.first_due_date.toISOString(),
        paid_at: null
      };

      // Insert initial payment record into Supabase
      const { error: paymentError } = await supabase
        .from('payments')
        .insert(paymentData);

      if (paymentError) {
        console.error('Error creating payment:', paymentError);
        throw new Error('Erreur lors de la création du paiement initial');
      }

      // Call success callback if provided
      if (onSuccess) {
        onSuccess(data);
      }

    } catch (error) {
      console.error('Form submission error:', error);
      setSubmissionError(error.message || 'Erreur lors de la création de l\'élève');
      throw error; // Re-throw to let react-hook-form handle the error
    }
  };

  // Auto-calculate first_due_date when joined_on changes
  useEffect(() => {
    const joinedOnValue = form.watch('joined_on');
    if (joinedOnValue) {
      const calculatedDate = addMonths(joinedOnValue, 1);
      form.setValue('first_due_date', calculatedDate, { shouldValidate: true });
    }
  }, [form.watch('joined_on')]);

  return (
    <div className="w-full max-w-md mx-auto p-6 bg-white">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {/* Full Name Field */}
          <FormField
            control={form.control}
            name="full_name"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-black">Nom Complet</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Entrez le nom complet de l'élève"
                    className="bg-white border-gray-300 text-black placeholder:text-gray-500"
                    {...field}
                  />
                </FormControl>
                <FormMessage className="text-red-600" />
              </FormItem>
            )}
          />

          {/* Grade Field */}
          <FormField
            control={form.control}
            name="grade"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-black">Classe</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger className="bg-white border-gray-300 text-black">
                      <SelectValue placeholder="Sélectionnez la classe" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent className="bg-white border-gray-300">
                    {gradeOptions.map((grade) => (
                      <SelectItem key={grade} value={grade} className="text-black hover:bg-gray-100">
                        {grade}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage className="text-red-600" />
              </FormItem>
            )}
          />

          {/* Monthly Fee Field */}
          <FormField
            control={form.control}
            name="monthly_fee"
            render={({ field }) => (
              <FormItem className="space-y-3">
                <FormLabel className="text-black">Montant Mensuel</FormLabel>
                <FormControl>
                  <RadioGroup
                    onValueChange={(value) => field.onChange(parseInt(value))}
                    defaultValue={field.value.toString()}
                    className="flex flex-col space-y-2"
                  >
                    {monthlyFeeOptions.map((option) => (
                      <div key={option.value} className="flex items-center space-x-2">
                        <RadioGroupItem
                          value={option.value.toString()}
                          id={option.value.toString()}
                          className="border-gray-300 text-black"
                        />
                        <label
                          htmlFor={option.value.toString()}
                          className="text-sm font-medium leading-none text-black cursor-pointer"
                        >
                          {option.label}
                        </label>
                      </div>
                    ))}
                  </RadioGroup>
                </FormControl>
                <FormMessage className="text-red-600" />
              </FormItem>
            )}
          />

          {/* Joined On Field */}
          <FormField
            control={form.control}
            name="joined_on"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel className="text-black">Date d'Inscription</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full pl-3 text-left font-normal bg-white border-gray-300 text-black hover:bg-gray-50",
                          !field.value && "text-gray-500"
                        )}
                      >
                        {field.value ? (
                          format(field.value, "dd/MM/yyyy")
                        ) : (
                          <span>Sélectionnez une date</span>
                        )}
                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0 bg-white border-gray-300" align="start">
                    <Calendar
                      mode="single"
                      selected={field.value}
                      onSelect={field.onChange}
                      disabled={(date) =>
                        date > new Date() || date < new Date("1900-01-01")
                      }
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
                <FormMessage className="text-red-600" />
              </FormItem>
            )}
          />

          {/* First Due Date Field */}
          <FormField
            control={form.control}
            name="first_due_date"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel className="text-black">Première Date d'Échéance</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full pl-3 text-left font-normal bg-white border-gray-300 text-black hover:bg-gray-50",
                          !field.value && "text-gray-500"
                        )}
                      >
                        {field.value ? (
                          format(field.value, "dd/MM/yyyy")
                        ) : (
                          <span>Sélectionnez une date</span>
                        )}
                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0 bg-white border-gray-300" align="start">
                    <Calendar
                      mode="single"
                      selected={field.value}
                      onSelect={field.onChange}
                      disabled={(date) =>
                        date < new Date("1900-01-01")
                      }
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
                <FormMessage className="text-red-600" />
              </FormItem>
            )}
          />

          {/* Submit Button */}
          <Button
            type="submit"
            className="w-full bg-black text-white hover:bg-gray-800"
            disabled={form.formState.isSubmitting}
          >
            {form.formState.isSubmitting ? 'Enregistrement...' : 'Enregistrer'}
          </Button>
        </form>
      </Form>

      {/* Error Display */}
      {submissionError && (
        <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md">
          <p className="text-red-600 text-sm">{submissionError}</p>
        </div>
      )}
    </div>
  );
};

export default AddStudentPageForm;