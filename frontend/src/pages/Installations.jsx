import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import PageHeader from "@/components/shared/PageHeader";
import DataTable from "@/components/shared/DataTable";
import StatusBadge from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import InstallationFormDialog from "@/components/installations/InstallationFormDialog";
import { format } from "date-fns";

export default function Installations() {
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const queryClient = useQueryClient();

  const { data: installations = [], isLoading } = useQuery({
    queryKey: ["installations"],
    queryFn: () => base44.entities.Installation.list("-created_date"),
    initialData: [],
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Installation.create(data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["installations"] }); setShowForm(false); },
  });

  const columns = [
    { header: "Installer", render: (row) => <span className="text-sm font-medium">{row.installer_name || "—"}</span> },
    { header: "Meter ID", render: (row) => <span className="text-sm font-mono">{row.meter_id || "—"}</span> },
    { header: "Transformer", render: (row) => <span className="text-sm">{row.transformer_name || "—"}</span> },
    { header: "Date", render: (row) => (
      <span className="text-sm">{row.installation_date ? format(new Date(row.installation_date), "MMM d, yyyy") : "—"}</span>
    )},
    { header: "GPS", render: (row) => (
      <span className="text-xs font-mono text-muted-foreground">
        {row.gps_lat && row.gps_lng ? `${row.gps_lat.toFixed(4)}, ${row.gps_lng.toFixed(4)}` : "—"}
      </span>
    )},
    { header: "Status", render: (row) => <StatusBadge status={row.status} /> },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Installation Management"
        description="Track and manage meter installations"
        actions={
          <Button onClick={() => { setEditing(null); setShowForm(true); }} className="gap-2">
            <Plus className="w-4 h-4" /> New Installation
          </Button>
        }
      />
      <DataTable
        columns={columns}
        data={installations}
        isLoading={isLoading}
        onRowClick={(row) => { setEditing(row); setShowForm(true); }}
        emptyMessage="No installations recorded"
      />
      <InstallationFormDialog
        open={showForm}
        onClose={() => { setShowForm(false); setEditing(null); }}
        installation={editing}
        onSubmit={(data) => createMutation.mutate(data)}
        isLoading={createMutation.isPending}
      />
    </div>
  );
}