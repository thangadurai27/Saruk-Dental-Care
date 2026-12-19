import { Badge } from "@/components/ui/badge";
import { getServiceStatusMeta } from "@/lib/services";
import type { ServiceStatus } from "@/types/database";

export function ServiceStatusBadge({
  status,
  className,
}: {
  status: ServiceStatus;
  className?: string;
}) {
  const meta = getServiceStatusMeta(status);
  return (
    <Badge variant={meta.variant} className={className}>
      {meta.label}
    </Badge>
  );
}
