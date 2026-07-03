import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import PageHeader from "@/components/shared/PageHeader";
import StatusBadge from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Plus, Search, Edit2, Trash2, Radio, Download, FileSpreadsheet, Upload } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import BulkImportDialog from "@/components/shared/BulkImportDialog";
import { useTenantContext } from "@/hooks/useTenantId";

const EMPTY_FORM = {
  feeder_name: "", feeder_code: "", service_center_id: "", voltage_level: "11kV",
  capacity_mva: "", gps_lat: "", gps_lng: "", status: "active"
};

function FeederFormDialog({ open, onClose, feeder, centers, tenantId }) {
  const qc = useQueryClient();
  const isEdit = !!feeder;
  const [form, setForm] = useState(feeder || EMPTY_FORM);
  useEffect(() => { if (open) setForm(feeder || EMPTY_FORM); }, [open, feeder]);
  const f = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const save = useMutation({
    mutationFn: (d) => {
      if (isEdit) {
        return base44.entities.Feeder.update(feeder.id, { ...d, capacity_mva: d.capacity_mva ? parseFloat(d.capacity_mva) : undefined });
      }
      if (!tenantId) throw new Error("tenant_id not loaded — cannot save Feeder");
      const payload = { ...d, capacity_mva: d.capacity_mva ? parseFloat(d.capacity_mva) : undefined, tenant_id: tenantId };
      console.log(`[Feeders] CREATE payload:`, payload);
      return base44.entities.Feeder.create(payload);
    },
    onSuccess: (r) => { console.log(`[Feeders] Save OK id=${r?.id}`); qc.invalidateQueries({ queryKey: ["feeders"] }); toast.success(isEdit ? "Feeder updated" : "Feeder created"); onClose(); },
    onError: (err) => { console.error(`[Feeders] Save FAILED:`, err); toast.error(`Save failed: ${err?.message || "Unknown error"}`); }
  });

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader><DialogTitle>{isEdit ? "Edit Feeder" : "Register Feeder"}</DialogTitle></DialogHeader>
        <div className="grid grid-cols-2 gap-4 py-2">
          <div className="space-y-1.5 col-span-2">
            <Label className="text-xs">Feeder Name *</Label>
            <Input value={form.feeder_name || ""} onChange={e => f("feeder_name", e.target.value)} className="h-8 text-sm" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Feeder Code *</Label>
            <Input value={form.feeder_code || ""} onChange={e => f("feeder_code", e.target.value)} className="h-8 text-sm" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Voltage Level</Label>
            <Select value={form.voltage_level} onValueChange={v => f("voltage_level", v)}>
              <SelectTrigger className="h-8 text-sm"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="11kV">11kV</SelectItem>
                <SelectItem value="33kV">33kV</SelectItem>
                <SelectItem value="132kV">132kV</SelectItem>
                <SelectItem value="330kV">330kV</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Capacity (MVA)</Label>
            <Input type="number" value={form.capacity_mva || ""} onChange={e => f("capacity_mva", e.target.value)} className="h-8 text-sm" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Status</Label>
            <Select value={form.status} onValueChange={v => f("status", v)}>
              <SelectTrigger className="h-8 text-sm"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
                <SelectItem value="faulty">Faulty</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5 col-span-2">
            <Label className="text-xs">Service Center</Label>
            <Select value={form.service_center_id || ""} onValueChange={v => f("service_center_id", v)}>
              <SelectTrigger className="h-8 text-sm"><SelectValue placeholder="Select service center" /></SelectTrigger>
              <SelectContent>
                {centers.map(c => <SelectItem key={c.id} value={c.id}>{c.center_name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">GPS Latitude</Label>
            <Input type="number" value={form.gps_lat || ""} onChange={e => f("gps_lat", e.target.value)} className="h-8 text-sm" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">GPS Longitude</Label>
            <Input type="number" value={form.gps_lng || ""} onChange={e => f("gps_lng", e.target.value)} className="h-8 text-sm" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={() => save.mutate(form)} disabled={save.isPending}>{save.isPending ? "Saving..." : isEdit ? "Update" : "Register Feeder"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function FeederManagement() {
  const qc = useQueryClient();
  const { tenantId, userLoading } = useTenantContext();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);

  const { data: feeders = [], isLoading } = useQuery({
    queryKey: ["feeders"], queryFn: () => base44.entities.Feeder.list(), enabled: !userLoading
  });
  const { data: centers = [] } = useQuery({
    queryKey: ["centers"], queryFn: () => base44.entities.ServiceCenter.list(), enabled: !userLoading
  });

  const del = useMutation({
    mutationFn: (id) => base44.entities.Feeder.delete(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["feeders"] }); toast.success("Feeder deleted"); },
    onError: (err) => toast.error(`Delete failed: ${err?.message || "Unknown error"}`)
  });
  const [importOpen, setImportOpen] = useState(false);

  const filtered = feeders.filter(f => {
    const matchSearch = !search || f.feeder_name?.toLowerCase().includes(search.toLowerCase()) || f.feeder_code?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "all" || f.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const downloadTemplate = () => {
    const csv = "feeder_name,feeder_code,voltage_level,capacity_mva,status\n";
    const blob = new Blob([csv], { type: "text/csv" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "feeder_template.csv"; a.click();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Feeder Management"
        description="Register and manage distribution feeders"
        actions={
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={downloadTemplate}><FileSpreadsheet className="w-4 h-4" /> Template</Button>
            <Button variant="outline" size="sm" onClick={() => setImportOpen(true)}><Upload className="w-4 h-4" /> Import</Button>
            <Button size="sm" onClick={() => { setEditItem(null); setFormOpen(true); }}><Plus className="w-4 h-4" /> Register Feeder</Button>
          </div>
        }
      />
      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-2.5 top-2.5 w-4 h-4 text-muted-foreground" />
          <Input className="pl-9" placeholder="Search feeders..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-36"><SelectValue placeholder="Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="inactive">Inactive</SelectItem>
            <SelectItem value="faulty">Faulty</SelectItem>
          </SelectContent>
        </Select>
        <Badge variant="outline" className="self-center px-3 py-1.5">{filtered.length} feeders</Badge>
      </div>
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/30">
                  {["Feeder Name", "Code", "Voltage", "Capacity", "Service Center", "Status", "Actions"].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr><td colSpan={7} className="text-center py-12 text-muted-foreground">Loading...</td></tr>
                ) : filtered.length === 0 ? (
                  <tr><td colSpan={7} className="text-center py-12 text-muted-foreground">
                    <Radio className="w-8 h-8 mx-auto mb-2 opacity-30" />
                    No feeders registered yet.
                  </td></tr>
                ) : filtered.map(fd => {
                  const sc = centers.find(c => c.id === fd.service_center_id);
                  return (
                    <tr key={fd.id} className="border-b hover:bg-muted/20 transition-colors">
                      <td className="px-4 py-3 font-medium">{fd.feeder_name}</td>
                      <td className="px-4 py-3 font-mono text-xs text-primary">{fd.feeder_code}</td>
                      <td className="px-4 py-3"><Badge variant="secondary" className="text-xs">{fd.voltage_level || "—"}</Badge></td>
                      <td className="px-4 py-3 text-xs">{fd.capacity_mva ? `${fd.capacity_mva} MVA` : "—"}</td>
                      <td className="px-4 py-3 text-xs">{sc ? sc.center_name : "—"}</td>
                      <td className="px-4 py-3"><StatusBadge status={fd.status} /></td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1">
                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => { setEditItem(fd); setFormOpen(true); }}><Edit2 className="w-3.5 h-3.5" /></Button>
                          <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => del.mutate(fd.id)}><Trash2 className="w-3.5 h-3.5" /></Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
      <FeederFormDialog open={formOpen} onClose={() => { setFormOpen(false); setEditItem(null); }} feeder={editItem} centers={centers} tenantId={tenantId} />
      <BulkImportDialog
        open={importOpen}
        onClose={() => setImportOpen(false)}
        entityName="Feeder"
        columns={[
          { key: "feeder_name", label: "feeder_name", required: true },
          { key: "feeder_code", label: "feeder_code", required: true },
          { key: "voltage_level", label: "voltage_level" },
          { key: "capacity_mva", label: "capacity_mva", transform: v => v ? parseFloat(v) : undefined },
          { key: "status", label: "status" },
        ]}
        onImport={async (rows) => {
          if (!tenantId) throw new Error("tenant_id not loaded — cannot import Feeders");
          let success = 0, failed = 0, duplicates = 0;
          const errors = [];
          console.log(`[Feeders] Import: ${rows.length} rows, tenant_id="${tenantId}"`);
          const existing = await base44.entities.Feeder.list("-created_date", 5000);
          const existingCodes = new Set(existing.map(f => f.feeder_code));
          for (const row of rows) {
            if (existingCodes.has(row.feeder_code)) {
              duplicates++;
              errors.push(`Feeder ${row.feeder_code} already exists (skipped)`);
              continue;
            }
            const payload = { ...row, status: row.status || "active", tenant_id: tenantId };
            console.log(`[Feeders] Import row:`, payload);
            const res = await base44.entities.Feeder.create(payload)
              .then(r => { console.log(`[Feeders] Import OK id=${r?.id}`); return "ok"; })
              .catch(e => { console.error(`[Feeders] Import FAILED:`, e); return e?.message || "error"; });
            if (res === "ok") { success++; existingCodes.add(row.feeder_code); }
            else { failed++; errors.push(`${row.feeder_code}: ${res}`); }
          }
          qc.invalidateQueries({ queryKey: ["feeders"] });
          return { total: rows.length, success, failed, duplicates, errors };
        }}
        templateFileName="feeder_import_template.csv"
      />
    </div>
  );
}