import { useState, useMemo } from 'react';
import { Search } from 'lucide-react';
import { Input } from '../components/ui/input';
import { StudentsTable } from '../components/StudentsTable';
import { useStudents } from '../lib/useStudents';

export function StudentsPage() {
  const { students, loading, error, refetch } = useStudents();
  const [searchTerm, setSearchTerm] = useState('');

  // Filter students based on search term
  const filteredStudents = useMemo(() => {
    if (!searchTerm.trim()) {
      return students;
    }

    const searchLower = searchTerm.toLowerCase().trim();
    return students.filter(student =>
      student.full_name.toLowerCase().includes(searchLower)
    );
  }, [students, searchTerm]);

  const handleStudentUpdate = () => {
    refetch();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white p-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center h-64">
            <div className="text-gray-500">Chargement des étudiants...</div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-white p-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center h-64">
            <div className="text-red-500">
              Erreur lors du chargement: {error}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header with search */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-black mb-2">
                Tous les élèves
              </h1>
              <p className="text-gray-600">
                {filteredStudents.length} élève{filteredStudents.length > 1 ? 's' : ''} trouvé{filteredStudents.length > 1 ? 's' : ''}
              </p>
            </div>

            {/* Search input */}
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                type="text"
                placeholder="Rechercher par nom..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-gray-50 border-gray-200 focus:bg-white"
              />
            </div>
          </div>
        </div>

        {/* Students table */}
        {filteredStudents.length > 0 ? (
          <StudentsTable
            students={filteredStudents}
            onStudentUpdate={handleStudentUpdate}
          />
        ) : (
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="text-gray-400 text-lg mb-2">
                {searchTerm ? 'Aucun élève trouvé' : 'Aucun élève'}
              </div>
              <div className="text-gray-500 text-sm">
                {searchTerm
                  ? 'Essayez de modifier votre recherche'
                  : 'Ajoutez votre premier élève pour commencer'
                }
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}