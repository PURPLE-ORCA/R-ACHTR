import { StudentGrid } from "../components/StudentGrid";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "../components/ui/tabs";
import { useStudents } from "../lib/useStudents";

export function DashboardPage() {
  const { categorized, loading, error } = useStudents();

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
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-black">Dashboard</h1>
          <p className="text-muted-foreground">
            Track student payments at a glance
          </p>
        </div>

        <Tabs defaultValue="overdue" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overdue">
              Overdue ({categorized.overdue.length})
            </TabsTrigger>
            <TabsTrigger value="due-soon">
              Due Soon ({categorized.dueSoon.length})
            </TabsTrigger>
            <TabsTrigger value="current">
              Current ({categorized.current.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overdue" className="mt-6">
            <div>
              <h2 className="text-lg font-semibold mb-4 text-black">
                Overdue Payments
              </h2>
              {categorized.overdue.length > 0 ? (
                <StudentGrid students={categorized.overdue} />
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <p>No overdue payments</p>
                  <p className="text-sm mt-1">All students are up to date!</p>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="due-soon" className="mt-6">
            <div>
              <h2 className="text-lg font-semibold mb-4 text-black">
                Due Soon
              </h2>
              {categorized.dueSoon.length > 0 ? (
                <StudentGrid students={categorized.dueSoon} />
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <p>No payments due soon</p>
                  <p className="text-sm mt-1">No payments are due within 7 days</p>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="current" className="mt-6">
            <div>
              <h2 className="text-lg font-semibold mb-4 text-black">
                Current
              </h2>
              {categorized.current.length > 0 ? (
                <StudentGrid students={categorized.current} />
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <p>No current payments</p>
                  <p className="text-sm mt-1">No payments are scheduled for more than 7 days from now</p>
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}