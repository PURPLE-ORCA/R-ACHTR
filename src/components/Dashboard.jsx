import { StudentGrid } from "./StudentGrid";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "./ui/tabs";

export function Dashboard({ overdue, dueSoon, current }) {
  return (
    <>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-black">Dashboard</h1>
        <p className="text-muted-foreground">
          Track student payments at a glance
        </p>
      </div>

      <Tabs defaultValue="overdue" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overdue">
            En Retard ({overdue.length})
          </TabsTrigger>
          <TabsTrigger value="due-soon">
            Échéance Prochaine ({dueSoon.length})
          </TabsTrigger>
          <TabsTrigger value="current">
            Actuel ({current.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overdue" className="mt-6">
          <div>
            <h2 className="text-lg font-semibold mb-4 text-black">
              En Retard
            </h2>
            {overdue.length > 0 ? (
              <StudentGrid students={overdue} />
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
              Échéance Prochaine
            </h2>
            {dueSoon.length > 0 ? (
              <StudentGrid students={dueSoon} />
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
              Actuel
            </h2>
            {current.length > 0 ? (
              <StudentGrid students={current} />
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <p>No current payments</p>
                <p className="text-sm mt-1">No payments are scheduled for more than 7 days from now</p>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </>
  );
}