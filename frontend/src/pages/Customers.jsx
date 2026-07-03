import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import PageHeader from "@/components/shared/PageHeader";
import DataTable from "@/components/shared/DataTable";
import StatusBadge from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Plus, Upload } from "lucide-react";
import { toast } from "sonner";
import CustomerFormDialog from "@/components/customers/CustomerFormDialog";
import BulkImportDialog from "@/components/shared/BulkImportDialog";
import { useTenantContext } from "@/hooks/useTenantId";

const CUSTOMER_IMPORT_COLUMNS = [
  { key: "customer_name", label: "customer_name", required: true },
  { key: "customer_number", label: "customer_number", required: true },
  { key: "meter_number", label: "meter_number" },
  { key: "phone_number", label: "phone_number" },
  { key: "email", label: "email" },
  { key: "address", label: "address" },
  { key: "customer_type", label: "customer_type" },
  { key: "tariff_class", label: "tariff_class" },
  { key: "account_status", label: "account_status" },
];

export default function Customers() {
  const [showForm, setShowForm] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [importOpen, setImportOpen] = useState(false);
  const queryClient = useQueryClient();
  const { tenantId, userLoading } = useTenantContext();

  const { data: customers = [], isLoading } = useQuery({
    queryKey: ["customers"],
    queryFn: () => base44.entities.Customer.list("-created_date"),
    enabled: !userLoading,
  });

  const createMutation = useMutation({
    mutationFn: (data) => {
      if (!tenantId) throw new Error("tenant_id not loaded");
      const payload = { ...data, tenant_id: tenantId };
      console.log(`[Customers] CREATE payload:`, payload);
      return base44.entities.Customer.create(payload);
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["customers"] }); setShowForm(false); toast.success("Customer registered"); },
    onError: (err) => toast.error(`Save failed: ${err?.message || "Unknown error"}`),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Customer.update(id, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["customers"] }); setShowForm(false); setEditingCustomer(null); toast.success("Customer updated"); },
    onError: (err) => toast.error(`Update failed: ${err?.message || "Unknown error"}`),
  });

  const columns = [
    { header: "Customer", render: (row) => (
      <div>
        <p className="font-medium">{row.customer_name}</p>
        <p className="text-xs text-muted-foreground">{row.customer_number}</p>
      </div>
    )},
    { header: "Type", render: (row) => (
      <span className="text-sm capitalize">{row.customer_type}</span>
    )},
    { header: "Meter", render: (row) => (
      <span className="text-sm font-mono">{row.meter_number || "—"}</span>
    )},
    { header: "Contact", render: (row) => (
      <div>
        <p className="text-sm">{row.phone_number}</p>
        <p className="text-xs text-muted-foreground">{row.email}</p>
      </div>
    )},
    { header: "Tariff", render: (row) => (
      <span className="text-sm">{row.tariff_class || "—"}</span>
    )},
    { header: "Status", render: (row) => <StatusBadge status={row.account_status} /> },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customer Management"
        description="Manage registered customers and sub-customers"
        actions={
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setImportOpen(true)} className="gap-2">
              <Upload className="w-4 h-4" /> Import
            </Button>
            <Button onClick={() => { setEditingCustomer(null); setShowForm(true); }} className="gap-2">
              <Plus className="w-4 h-4" /> Add Customer
            </Button>
          </div>
        }
      />
      <DataTable
        columns={columns}
        data={customers}
        isLoading={isLoading}
        onRowClick={(row) => { setEditingCustomer(row); setShowForm(true); }}
        emptyMessage="No customers registered yet"
      />
      <CustomerFormDialog
        open={showForm}
        onClose={() => { setShowForm(false); setEditingCustomer(null); }}
        customer={editingCustomer}
        customers={customers}
        onSubmit={(data) => {
          if (editingCustomer) updateMutation.mutate({ id: editingCustomer.id, data });
          else createMutation.mutate(data);
        }}
        isLoading={createMutation.isPending || updateMutation.isPending}
      />
      <BulkImportDialog
        open={importOpen}
        onClose={() => setImportOpen(false)}
        entityName="Customer"
        columns={CUSTOMER_IMPORT_COLUMNS}
        onImport={async (rows) => {
          if (!tenantId) throw new Error("tenant_id not loaded — cannot import Customers");
          let success = 0, failed = 0, duplicates = 0;
          const errors = [];
          console.log(`[Customers] Import starting: ${rows.length} rows, tenant_id="${tenantId}"`);
          const existing = await base44.entities.Customer.list("-created_date", 5000);
          const existingNums = new Set(existing.map(c => c.customer_number));
          for (const row of rows) {
            if (existingNums.has(row.customer_number)) {
              duplicates++;
              errors.push(`Customer ${row.customer_number} already exists (skipped)`);
              continue;
            }
            const payload = { ...row, account_status: row.account_status || "active", customer_type: row.customer_type || "residential", tenant_id: tenantId };
            console.log(`[Customers] Importing row:`, payload);
            const res = await base44.entities.Customer.create(payload)
              .then(r => { console.log(`[Customers] Import OK id=${r?.id}`); return "ok"; })
              .catch(e => { console.error(`[Customers] Import row FAILED:`, e); return e?.message || "error"; });
            if (res === "ok") { success++; existingNums.add(row.customer_number); }
            else { failed++; errors.push(`Customer ${row.customer_number}: ${res}`); }
          }
          queryClient.invalidateQueries({ queryKey: ["customers"] });
          return { total: rows.length, success, failed, duplicates, errors };
        }}
        templateFileName="customer_import_template.csv"
      />
    </div>
  );
}