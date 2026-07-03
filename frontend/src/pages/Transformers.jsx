import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import PageHeader from "@/components/shared/PageHeader";
import DataTable from "@/components/shared/DataTable";
import StatusBadge from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Plus, Search, Zap, Upload, FileSpreadsheet } from "lucide-react";
import { toast } from "sonner";
import BulkImportDialog from "@/components/shared/BulkImportDialog";
import { useTenantContext } from "@/hooks/useTenantId";

const defaultForm = {
  transformer_name: "", transformer_code: "", capacity_kva: "",
  location: "", gps_lat: "", gps_lng: "", feeder: "",
  status: "active", notes: ""
};

export default function Transformers() {
  const qc = useQueryClient();
  const { tenantId, userLoading } = useTenantContext();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(defaultForm);

  const { data: transformers = [], isLoading } = useQuery({
    queryKey: ["transformers"],
    queryFn: () => base44.entities.Transformer.list(),
    enabled: !userLoading,
  });

  // Use unified "meters" query key
  const { data: meters = [] } = useQuery({
    queryKey: ["meters"],
    queryFn: () => base44.entities.Meter.list(),
    enabled: !userLoading,
  });

  const saveMutation = useMutation({
    mutationFn: (data) => {
      if (editing) {
        console.log(`[Transformers] UPDATE id=${editing.id}`, data);
        return base44.entities.Transformer.update(editing.id, data);
      }
      if (!tenantId) throw new Error("tenant_id not loaded");
      const payload = { ...data, tenant_id: tenantId };
      console.log(`[Transformers] CREATE payload:`, payload);
      return base44.entities.Transformer.create(payload);
    },
    onSuccess: (result) => {
      console.log(`[Transformers] Save OK id=${result?.id} tenant_id=${result?.tenant_id}`);
      qc.invalidateQueries({ queryKey: ["transformers"] });
      toast.success(editing ? "Transformer updated" : "Transformer created");
      setDialogOpen(false);
      setEditing(null);
      setForm(defaultForm);
    },
    onError: (err) => { console.error(`[Transformers] Save FAILED:`, err); toast.error(`Save failed: ${err?.message || "Unknown error"}`); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Transformer.delete(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["transformers"] }); toast.success("Deleted"); },
    onError: (err) => toast.error(`Delete failed: ${err?.message || "Unknown error"}`),
  });

  const [importOpen, setImportOpen] = useState(false);
  const openCreate = () => { setEditing(null); setForm(defaultForm); setDialogOpen(true); };
  const openEdit = (t) => { setEditing(t); setForm({ ...t }); setDialogOpen(true); };

  const filtered = transformers.filter(t => {
    const matchSearch = !search ||
      t.transformer_name?.toLowerCase().includes(search.toLowerCase()) ||
      t.transformer_code?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "all" || t.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const getLinkedMeters = (t) =>
    meters.filter(m => m.transformer === t.transformer_code || m.transformer === t.transformer_name).length;

  const columns = [
    { header: "Name", render: r => <span className="font-medium">{r.transformer_name}</span> },
    { header: "Code", render: r => <span className="font-mono text-xs">{r.transformer_code}</span> },
    { header: "Capacity (kVA)", render: r => r.capacity_kva ? `${r.capacity_kva} kVA` : "-" },
    { header: "Feeder", accessor: "feeder" },
    { header: "Location", accessor: "location" },
    { header: "Linked Meters", render: r => <span className="font-semibold text-primary">{getLinkedMeters(r)}</span> },
    { header: "Status", render: r => <StatusBadge status={r.status} /> },
    {
      header: "Actions",
      render: r => (
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={e => { e.stopPropagation(); openEdit(r); }}>Edit</Button>
          <Button size="sm" variant="destructive" onClick={e => { e.stopPropagation(); deleteMutation.mutate(r.id); }}>Delete</Button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Transformer Management"
        description="Register and manage distribution transformers"
        actions={
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setImportOpen(true)}><Upload className="w-4 h-4" /> Import</Button>
            <Button onClick={openCreate}><Plus className="w-4 h-4 mr-2" />Add Transformer</Button>
          </div>
        }
      />

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input className="pl-9" placeholder="Search transformers..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-36"><SelectValue placeholder="Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="inactive">Inactive</SelectItem>
            <SelectItem value="faulty">Faulty</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <DataTable columns={columns} data={filtered} isLoading={isLoading} emptyMessage="No transformers registered" />

      <BulkImportDialog
        open={importOpen}
        onClose={() => setImportOpen(false)}
        entityName="Transformer"
        columns={[
          { key: "transformer_name", label: "transformer_name", required: true },
          { key: "transformer_code", label: "transformer_code", required: true },
          { key: "capacity_kva", label: "capacity_kva", transform: v => v ? parseFloat(v) : undefined },
          { key: "feeder", label: "feeder" },
          { key: "location", label: "location" },
          { key: "status", label: "status" },
        ]}
        onImport={async (rows) => {
          if (!tenantId) throw new Error("tenant_id not loaded — cannot import Transformers");
          let success = 0, failed = 0, duplicates = 0;
          const errors = [];
          console.log(`[Transformers] Import: ${rows.length} rows, tenant_id="${tenantId}"`);
          const existing = await base44.entities.Transformer.list("-created_date", 5000);
          const existingCodes = new Set(existing.map(t => t.transformer_code));
          for (const row of rows) {
            if (existingCodes.has(row.transformer_code)) {
              duplicates++;
              errors.push(`Transformer ${row.transformer_code} already exists (skipped)`);
              continue;
            }
            const payload = { ...row, status: row.status || "active", tenant_id: tenantId };
            console.log(`[Transformers] Import row:`, payload);
            const res = await base44.entities.Transformer.create(payload)
              .then(r => { console.log(`[Transformers] Import OK id=${r?.id}`); return "ok"; })
              .catch(e => { console.error(`[Transformers] Import FAILED:`, e); return e?.message || "error"; });
            if (res === "ok") { success++; existingCodes.add(row.transformer_code); }
            else { failed++; errors.push(`${row.transformer_code}: ${res}`); }
          }
          qc.invalidateQueries({ queryKey: ["transformers"] });
          return { total: rows.length, success, failed, duplicates, errors };
        }}
        templateFileName="transformer_import_template.csv"
      />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-primary" />
              {editing ? "Edit Transformer" : "New Transformer"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Transformer Name *</Label>
                <Input value={form.transformer_name} onChange={e => setForm(p => ({ ...p, transformer_name: e.target.value }))} placeholder="e.g. TR-LAG-001" />
              </div>
              <div>
                <Label>Transformer Code *</Label>
                <Input value={form.transformer_code} onChange={e => setForm(p => ({ ...p, transformer_code: e.target.value }))} placeholder="e.g. TR001" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Capacity (kVA)</Label>
                <Input type="number" value={form.capacity_kva} onChange={e => setForm(p => ({ ...p, capacity_kva: e.target.value }))} />
              </div>
              <div>
                <Label>Feeder</Label>
                <Input value={form.feeder} onChange={e => setForm(p => ({ ...p, feeder: e.target.value }))} placeholder="e.g. FDR-01" />
              </div>
            </div>
            <div>
              <Label>Location</Label>
              <Input value={form.location} onChange={e => setForm(p => ({ ...p, location: e.target.value }))} placeholder="Physical location" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>GPS Latitude</Label>
                <Input type="number" value={form.gps_lat} onChange={e => setForm(p => ({ ...p, gps_lat: e.target.value }))} step="0.000001" />
              </div>
              <div>
                <Label>GPS Longitude</Label>
                <Input type="number" value={form.gps_lng} onChange={e => setForm(p => ({ ...p, gps_lng: e.target.value }))} step="0.000001" />
              </div>
            </div>
            <div>
              <Label>Status</Label>
              <Select value={form.status} onValueChange={v => setForm(p => ({ ...p, status: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                  <SelectItem value="faulty">Faulty</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={() => saveMutation.mutate(form)} disabled={!form.transformer_name || !form.transformer_code || saveMutation.isPending}>
              {saveMutation.isPending ? "Saving..." : editing ? "Update" : "Create"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}