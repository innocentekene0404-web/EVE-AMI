import React from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import PageHeader from "@/components/shared/PageHeader";
import DataTable from "@/components/shared/DataTable";
import { format } from "date-fns";

export default function AuditLogs() {
  const { data: logs = [], isLoading } = useQuery({
    queryKey: ["audit-logs"],
    queryFn: () => base44.entities.AuditLog.list("-created_date", 50),
    initialData: [],
  });

  const columns = [
    { header: "User", render: (row) => <span className="text-sm font-medium">{row.user_name}</span> },
    { header: "Action", render: (row) => <span className="text-sm capitalize">{row.action?.replace(/_/g, " ")}</span> },
    { header: "Entity", render: (row) => <span className="text-sm">{row.entity_type || "—"}</span> },
    { header: "Details", render: (row) => <span className="text-xs text-muted-foreground truncate max-w-[200px] block">{row.details || "—"}</span> },
    { header: "IP Address", render: (row) => <span className="text-xs font-mono">{row.ip_address || "—"}</span> },
    { header: "Timestamp", render: (row) => (
      <span className="text-xs text-muted-foreground">
        {row.created_date ? format(new Date(row.created_date), "MMM d, yyyy HH:mm") : "—"}
      </span>
    )},
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Audit Logs" description="Track all system activities and user actions" />
      <DataTable columns={columns} data={logs} isLoading={isLoading} emptyMessage="No audit logs found" />
    </div>
  );
}