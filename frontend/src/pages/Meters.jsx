import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import PageHeader from "@/components/shared/PageHeader";
import DataTable from "@/components/shared/DataTable";
import StatusBadge from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import MeterFormDialog from "@/components/meters/MeterFormDialog";
import { toast } from "sonner";

export default function Meters() {
  const [showForm, setShowForm] = useState(false);
  const [editingMeter, setEditingMeter] = useState(null);
  const queryClient = useQueryClient();
  const tenantId = null;
const userLoading = false;

  const { data: meters = [], isLoading } = useQuery({
    queryKey: ["meters"],
    queryFn: () => base44.entities.Meter.list("-created_date"),
    enabled: !userLoading,
  });

  const createMutation = useMutation({
  mutationFn: (data) => {
    console.log("Creating meter:", data);
    return base44.entities.Meter.create(data);
  },

  onSuccess: (result) => {
    console.log("Meter created:", result);

    queryClient.invalidateQueries({ queryKey: ["meters"] });

    setShowForm(false);

    toast.success("Meter registered");
  },

  onError: (err) => {
    console.error(err);
    toast.error(`Save failed: ${err?.message}`);
  },
});

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => {
      console.log(`[Meters] UPDATE id=${id} payload:`, data);
      return base44.entities.Meter.update(id, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["meters"] });
      setShowForm(false);
      setEditingMeter(null);
      toast.success("Meter updated");
    },
    onError: (err) => { console.error(`[Meters] UPDATE failed:`, err); toast.error(`Update failed: ${err?.message}`); },
  });

  const columns = [
    { header: "Meter", render: (row) => (
      <div>
        <p className="font-medium font-mono">{row.meter_number}</p>
        <p className="text-xs text-muted-foreground">SN: {row.serial_number || "—"}</p>
      </div>
    )},
    { header: "Type", render: (row) => (
      <span className="text-sm capitalize">{row.meter_type?.replace(/_/g, " ")}</span>
    )},
    { header: "Manufacturer", render: (row) => (
      <span className="text-sm">{row.manufacturer || "—"}</span>
    )},
    { header: "Transformer", render: (row) => (
      <span className="text-sm">{row.transformer || "—"}</span>
    )},
    { header: "Firmware", render: (row) => (
      <span className="text-xs font-mono">{row.firmware_version || "—"}</span>
    )},
    { header: "Status", render: (row) => <StatusBadge status={row.status} /> },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Meter Management"
        description="Register and manage smart meters"
        actions={
          <Button onClick={() => { setEditingMeter(null); setShowForm(true); }} className="gap-2">
            <Plus className="w-4 h-4" /> Register Meter
          </Button>
        }
      />
      <DataTable
        columns={columns}
        data={meters}
        isLoading={isLoading}
        onRowClick={(row) => { setEditingMeter(row); setShowForm(true); }}
        emptyMessage="No meters registered yet"
      />
      <MeterFormDialog
        open={showForm}
        onClose={() => { setShowForm(false); setEditingMeter(null); }}
        meter={editingMeter}
        onSubmit={(data) => {
          if (editingMeter) updateMutation.mutate({ id: editingMeter.id, data });
          else createMutation.mutate(data);
        }}
        isLoading={createMutation.isPending || updateMutation.isPending}
      />
    </div>
  );
}