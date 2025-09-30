import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PriceBadge } from "./PriceBadge";
import { CheckCircle, X } from "lucide-react";

export function StudentCard({ student }) {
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
          <Button size="sm" className="flex-1">
            <CheckCircle className="w-4 h-4 mr-2" />
            Mark Paid
          </Button>
          <Button size="sm" variant="outline" className="flex-1">
            <X className="w-4 h-4 mr-2" />
            Cancel Student
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}