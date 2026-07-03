import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import PageHeader from "@/components/shared/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Search, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useTenantId } from "@/hooks/useTenantId";

function ParamTable({ data, isLoading, columns, onEdit, onDelete }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b bg-muted/30">
            {columns.map((c, i) => (
              <th key={i} className="text-left p-3 text-xs uppercase font-semibold text-muted-foreground">{c.header}</th>
            ))}
            <th className="text-left p-3 text-xs uppercase font-semibold text-muted-foreground">Actions</th>
          </tr>
        </thead>
        <tbody>
          {isLoading ? (
            <tr><td colSpan={columns.length + 1} className="text-center py-8 text-muted-foreground">Loading...</td></tr>
          ) : data.length === 0 ? (
            <tr><td colSpan={columns.length + 1} className="text-center py-8 text-muted-foreground">No records found</td></tr>
          ) : (
            data.map(row => (
              <tr key={row.id} className="border-b hover:bg-muted/20">
                {columns.map((c, i) => <td key={i} className="p-3">{c.render ? c.render(row) : row[c.accessor]}</td>)}
                <td className="p-3">
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => onEdit(row)}><Pencil className="w-3 h-3" /></Button>
                    <Button size="sm" variant="destructive" onClick={() => onDelete(row.id)}><Trash2 className="w-3 h-3" /></Button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

function MeterTypesTab() {
  const qc = useQueryClient();
  const tenantId = useTenantId();
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ type_name: "", type_code: "", description: "", phases: "", manufacturer: "", status: "active" });

  const { data: items = [], isLoading } = useQuery({ queryKey: ["meter-types"], queryFn: () => base44.entities.MeterType.list() });

  const saveMutation = useMutation({
    mutationFn: (d) => editing ? base44.entities.MeterType.update(editing.id, d) : base44.entities.MeterType.create({ ...d, tenant_id: tenantId }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["meter-types"] }); toast.success("Saved"); setDialogOpen(false); setEditing(null); setForm({ type_name: "", type_code: "", description: "", phases: "", manufacturer: "", status: "active" }); },
    onError: (err) => toast.error(`Save failed: ${err?.message || "Unknown error"}`),
  });
  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.MeterType.delete(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["meter-types"] }); toast.success("Deleted"); },
  });

  const filtered = items.filter(i => !search || i.type_name?.toLowerCase().includes(search.toLowerCase()) || i.type_code?.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-4">
      <div className="flex gap-3">
        <div className="relative flex-1"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" /><Input className="pl-9" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search..." /></div>
        <Button onClick={() => { setEditing(null); setForm({ type_name: "", type_code: "", description: "", phases: "", manufacturer: "", status: "active" }); setDialogOpen(true); }}><Plus className="w-4 h-4 mr-1" />Add</Button>
      </div>
      <Card>
        <ParamTable data={filtered} isLoading={isLoading}
          columns={[
            { header: "Type Name", accessor: "type_name" },
            { header: "Code", accessor: "type_code" },
            { header: "Phases", accessor: "phases" },
            { header: "Manufacturer", accessor: "manufacturer" },
            { header: "Status", render: r => <span className="capitalize">{r.status}</span> },
          ]}
          onEdit={r => { setEditing(r); setForm({ ...r }); setDialogOpen(true); }}
          onDelete={id => deleteMutation.mutate(id)}
        />
      </Card>
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? "Edit Meter Type" : "New Meter Type"}</DialogTitle></DialogHeader>
          <div className="space-y-3 py-2">
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Type Name *</Label><Input value={form.type_name} onChange={e => setForm(p => ({ ...p, type_name: e.target.value }))} /></div>
              <div><Label>Type Code *</Label><Input value={form.type_code} onChange={e => setForm(p => ({ ...p, type_code: e.target.value }))} /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Phases</Label><Input type="number" value={form.phases} onChange={e => setForm(p => ({ ...p, phases: e.target.value }))} /></div>
              <div><Label>Manufacturer</Label><Input value={form.manufacturer} onChange={e => setForm(p => ({ ...p, manufacturer: e.target.value }))} /></div>
            </div>
            <div><Label>Description</Label><Input value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} /></div>
          </div>
          <div className="flex justify-end gap-3"><Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button><Button onClick={() => saveMutation.mutate(form)} disabled={!form.type_name || saveMutation.isPending}>{saveMutation.isPending ? "Saving..." : "Save"}</Button></div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function TariffSchemesTab() {
  const qc = useQueryClient();
  const tenantId = useTenantId();
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ scheme_name: "", scheme_code: "", tariff_class: "", rate_per_kwh: "", fixed_charge: "", currency: "NGN", effective_date: "", status: "active" });

  const { data: items = [], isLoading } = useQuery({ queryKey: ["tariff-schemes"], queryFn: () => base44.entities.TariffScheme.list() });

  const saveMutation = useMutation({
    mutationFn: (d) => editing ? base44.entities.TariffScheme.update(editing.id, d) : base44.entities.TariffScheme.create({ ...d, tenant_id: tenantId }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["tariff-schemes"] }); toast.success("Saved"); setDialogOpen(false); setEditing(null); },
    onError: (err) => toast.error(`Save failed: ${err?.message || "Unknown error"}`),
  });
  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.TariffScheme.delete(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["tariff-schemes"] }); toast.success("Deleted"); },
  });

  const filtered = items.filter(i => !search || i.scheme_name?.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-4">
      <div className="flex gap-3">
        <div className="relative flex-1"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" /><Input className="pl-9" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search..." /></div>
        <Button onClick={() => { setEditing(null); setForm({ scheme_name: "", scheme_code: "", tariff_class: "", rate_per_kwh: "", fixed_charge: "", currency: "NGN", effective_date: "", status: "active" }); setDialogOpen(true); }}><Plus className="w-4 h-4 mr-1" />Add</Button>
      </div>
      <Card>
        <ParamTable data={filtered} isLoading={isLoading}
          columns={[
            { header: "Scheme Name", accessor: "scheme_name" },
            { header: "Code", accessor: "scheme_code" },
            { header: "Tariff Class", accessor: "tariff_class" },
            { header: "Rate/kWh", render: r => r.rate_per_kwh ? `${r.currency || "NGN"} ${r.rate_per_kwh}` : "-" },
            { header: "Fixed Charge", render: r => r.fixed_charge ? `${r.currency || "NGN"} ${r.fixed_charge}` : "-" },
            { header: "Status", render: r => <span className="capitalize">{r.status}</span> },
          ]}
          onEdit={r => { setEditing(r); setForm({ ...r }); setDialogOpen(true); }}
          onDelete={id => deleteMutation.mutate(id)}
        />
      </Card>
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? "Edit Tariff Scheme" : "New Tariff Scheme"}</DialogTitle></DialogHeader>
          <div className="space-y-3 py-2">
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Scheme Name *</Label><Input value={form.scheme_name} onChange={e => setForm(p => ({ ...p, scheme_name: e.target.value }))} /></div>
              <div><Label>Scheme Code *</Label><Input value={form.scheme_code} onChange={e => setForm(p => ({ ...p, scheme_code: e.target.value }))} /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Tariff Class</Label><Input value={form.tariff_class} onChange={e => setForm(p => ({ ...p, tariff_class: e.target.value }))} placeholder="e.g. R1, C2, I1" /></div>
              <div><Label>Currency</Label><Input value={form.currency} onChange={e => setForm(p => ({ ...p, currency: e.target.value }))} /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Rate per kWh</Label><Input type="number" value={form.rate_per_kwh} onChange={e => setForm(p => ({ ...p, rate_per_kwh: e.target.value }))} /></div>
              <div><Label>Fixed Charge</Label><Input type="number" value={form.fixed_charge} onChange={e => setForm(p => ({ ...p, fixed_charge: e.target.value }))} /></div>
            </div>
            <div><Label>Effective Date</Label><Input type="date" value={form.effective_date} onChange={e => setForm(p => ({ ...p, effective_date: e.target.value }))} /></div>
          </div>
          <div className="flex justify-end gap-3"><Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button><Button onClick={() => saveMutation.mutate(form)} disabled={!form.scheme_name || saveMutation.isPending}>{saveMutation.isPending ? "Saving..." : "Save"}</Button></div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function BasicParameters() {
  return (
    <div className="space-y-6">
      <PageHeader title="Basic Parameters" description="System configuration tables for meter types, tariffs, and parameters" />
      <Tabs defaultValue="meter-types">
        <TabsList className="mb-4">
          <TabsTrigger value="meter-types">Meter Types</TabsTrigger>
          <TabsTrigger value="tariff-schemes">Tariff Schemes</TabsTrigger>
        </TabsList>
        <TabsContent value="meter-types"><MeterTypesTab /></TabsContent>
        <TabsContent value="tariff-schemes"><TariffSchemesTab /></TabsContent>
      </Tabs>
    </div>
  );
}