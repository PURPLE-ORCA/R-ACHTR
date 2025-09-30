import { Dashboard } from "../components/Dashboard";
import { useStudents } from "../lib/useStudents";

export function DashboardPage() {
  const { categorized, loading, error, refetch } = useStudents();

  if (loading) {
    return (
      <div className="min-h-screen bg-white p-4">
        <div className="container mx-auto">
          <div className="text-center py-8">
            <p className="text-muted-foreground">Loading students...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-white p-4">
        <div className="container mx-auto">
          <div className="text-center py-8">
            <p className="text-red-600">Error loading students: {error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white p-4">
      <div className="container mx-auto">
        <Dashboard
          overdue={categorized.overdue}
          dueSoon={categorized.dueSoon}
          current={categorized.current}
        />
      </div>
    </div>
  );
}