import { Badge } from "@/components/ui/badge";

export function PriceBadge({ price }) {
  return (
    <Badge variant="secondary" className="text-sm font-medium">
      {price} DH
    </Badge>
  );
}