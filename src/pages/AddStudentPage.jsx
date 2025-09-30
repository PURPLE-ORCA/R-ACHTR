import React from 'react';
import AddStudentPageForm from '../components/AddStudentPageForm';

const AddStudentPage = () => {
  // Placeholder onSuccess callback that logs success message to console
  const handleFormSuccess = (data) => {
    console.log('Student added successfully:', data);
    // TODO: Implement navigation or other success handling
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <AddStudentPageForm onSuccess={handleFormSuccess} />
      </div>
    </div>
  );
};

export default AddStudentPage;