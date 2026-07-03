import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import PageHeader from "@/components/shared/PageHeader";
import DataTable from "@/components/shared/DataTable";
import StatusBadge from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import TenantFormDialog from "@/components/tenants/TenantFormDialog";

export default function Tenants() {
  const [showForm, setShowForm] = useState(false);
  const [editingTenant, setEditingTenant] = useState(null);
  const queryClient = useQueryClient();

  const { data: tenants = [], isLoading } = useQuery({
    queryKey: ["tenants"],
    queryFn: () => base44.entities.Tenant.list("-created_date"),
    initialData: [],
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Tenant.create(data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["tenants"] }); setShowForm(false); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Tenant.update(id, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["tenants"] }); setShowForm(false); setEditingTenant(null); },
  });

  const columns = [
    { header: "Company", accessor: "company_name", render: (row) => (
      <div>
        <p className="font-medium">{row.company_name}</p>
        <p className="text-xs text-muted-foreground">{row.company_code}</p>
      </div>
    )},
    { header: "Type", accessor: "tenant_type", render: (row) => (
      <span className="text-sm capitalize">{row.tenant_type?.replace(/_/g, " ")}</span>
    )},
    { header: "Contact", accessor: "contact_name", render: (row) => (
      <div>
        <p className="text-sm">{row.contact_name}</p>
        <p className="text-xs text-muted-foreground">{row.contact_email}</p>
      </div>
    )},
    { header: "Modules", accessor: "enabled_modules", render: (row) => (
      <span className="text-sm text-muted-foreground">{row.enabled_modules?.length || 0} active</span>
    )},
    { header: "Status", accessor: "subscription_status", render: (row) => (
      <StatusBadge status={row.subscription_status} />
    )},
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tenant Management"
        description="Manage utility companies, estates, and meter operators"
        actions={
          <Button onClick={() => { setEditingTenant(null); setShowForm(true); }} className="gap-2">
            <Plus className="w-4 h-4" /> Add Tenant
          </Button>
        }
      />
      <DataTable
        columns={columns}
        data={tenants}
        isLoading={isLoading}
        onRowClick={(row) => { setEditingTenant(row); setShowForm(true); }}
        emptyMessage="No tenants registered yet"
      />
      <TenantFormDialog
        open={showForm}
        onClose={() => { setShowForm(false); setEditingTenant(null); }}
        tenant={editingTenant}
        onSubmit={(data) => {
          if (editingTenant) {
            updateMutation.mutate({ id: editingTenant.id, data });
          } else {
            createMutation.mutate(data);
          }
        }}
        isLoading={createMutation.isPending || updateMutation.isPending}
      />
    </div>
  );
}