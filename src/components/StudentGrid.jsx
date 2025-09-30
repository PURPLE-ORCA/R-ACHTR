import { StudentCard } from "./StudentCard";

export function StudentGrid({ students, refetch }) {
  if (!students || students.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No students found
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {students.map((student) => (
        <StudentCard key={student.id} student={student} onUpdate={refetch} />
      ))}
    </div>
  );
}