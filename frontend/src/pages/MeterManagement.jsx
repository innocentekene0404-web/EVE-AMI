import React, { useState } from "react";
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
import {
  Plus, Search, Download, Upload, Edit2, Trash2, Gauge,
  FileSpreadsheet
} from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import BulkImportDialog from "@/components/shared/BulkImportDialog";
import { useTenantContext } from "@/hooks/useTenantId";

const EMPTY_FORM = {
  meter_number: "", serial_number: "", meter_type: "single_phase", meter_category: "",
  manufacturer: "", firmware_version: "", transformer: "", feeder: "", pole_number: "",
  gps_lat: "", gps_lng: "", installation_date: "", status: "installed",
  customer_id: ""
};

function MeterFormDialog({ open, onClose, meter, transformers, customers, tenantId }) {
  const qc = useQueryClient();
  const isEdit = !!meter;
  const [form, setForm] = useState(meter || EMPTY_FORM);
  const f = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const save = useMutation({
    mutationFn: (d) => {
      if (isEdit) {
        console.log(`[MeterManagement] UPDATE id=${meter.id}`, d);
        return base44.entities.Meter.update(meter.id, d);
      }
      if (!tenantId) throw new Error("tenant_id not loaded — cannot save Meter");
      const payload = { ...d, tenant_id: tenantId };
      console.log(`[MeterManagement] CREATE Meter payload:`, payload);
      return base44.entities.Meter.create(payload);
    },
    onSuccess: (result) => {
      console.log(`[MeterManagement] Meter save success id=${result?.id} tenant_id=${result?.tenant_id}`);
      qc.invalidateQueries({ queryKey: ["meters"] });
      toast.success(isEdit ? "Meter updated" : "Meter created");
      onClose();
    },
    onError: (err) => { console.error(`[MeterManagement] Meter save FAILED:`, err); toast.error(`Save failed: ${err?.message || "Unknown error"}`); }
  });

  const handleSubmit = () => {
    if (!form.meter_number) { toast.error("Meter number required"); return; }
    save.mutate({ ...form, gps_lat: form.gps_lat ? Number(form.gps_lat) : undefined, gps_lng: form.gps_lng ? Number(form.gps_lng) : undefined });
  };

  React.useEffect(() => { if (open) setForm(meter || EMPTY_FORM); }, [open, meter]);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>{isEdit ? "Edit Meter" : "Register New Meter"}</DialogTitle></DialogHeader>
        <div className="grid grid-cols-2 gap-4 py-2">
          {[
            { label: "Meter Number *", key: "meter_number" },
            { label: "Serial Number", key: "serial_number" },
            { label: "Manufacturer", key: "manufacturer" },
            { label: "Firmware Version", key: "firmware_version" },
            { label: "Transformer", key: "transformer" },
            { label: "Feeder", key: "feeder" },
            { label: "Pole Number", key: "pole_number" },
            { label: "Installation Date", key: "installation_date", type: "date" },
            { label: "GPS Latitude", key: "gps_lat", type: "number" },
            { label: "GPS Longitude", key: "gps_lng", type: "number" },
          ].map(({ label, key, type }) => (
            <div key={key} className="space-y-1.5">
              <Label className="text-xs">{label}</Label>
              <Input type={type || "text"} value={form[key] || ""} onChange={e => f(key, e.target.value)} className="h-8 text-sm" />
            </div>
          ))}
          <div className="space-y-1.5">
            <Label className="text-xs">Meter Type</Label>
            <Select value={form.meter_type} onValueChange={v => f("meter_type", v)}>
              <SelectTrigger className="h-8 text-sm"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="single_phase">Single Phase</SelectItem>
                <SelectItem value="three_phase">Three Phase</SelectItem>
                <SelectItem value="ct_meter">CT Meter</SelectItem>
                <SelectItem value="md_meter">MD Meter</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Status</Label>
            <Select value={form.status} onValueChange={v => f("status", v)}>
              <SelectTrigger className="h-8 text-sm"><SelectValue /></SelectTrigger>
              <SelectContent>
                {["installed", "active", "disconnected", "faulty", "removed"].map(s => (
                  <SelectItem key={s} value={s}>{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={save.isPending}>{save.isPending ? "Saving..." : isEdit ? "Update" : "Register Meter"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

const METER_IMPORT_COLUMNS = [
  { key: "meter_number", label: "meter_number", required: true },
  { key: "serial_number", label: "serial_number" },
  { key: "meter_type", label: "meter_type" },
  { key: "manufacturer", label: "manufacturer" },
  { key: "firmware_version", label: "firmware_version" },
  { key: "transformer", label: "transformer" },
  { key: "feeder", label: "feeder" },
  { key: "pole_number", label: "pole_number" },
  { key: "installation_date", label: "installation_date" },
  { key: "status", label: "status" },
];

export default function MeterManagement() {
  const qc = useQueryClient();
  const { tenantId, userLoading } = useTenantContext();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editMeter, setEditMeter] = useState(null);
  const [importOpen, setImportOpen] = useState(false);

  // Use unified "meters" query key so all pages share the same cache
  const { data: meters = [], isLoading } = useQuery({
    queryKey: ["meters"],
    queryFn: () => base44.entities.Meter.list("-created_date", 500),
    enabled: !userLoading,
  });
  const { data: transformers = [] } = useQuery({
    queryKey: ["transformers"], queryFn: () => base44.entities.Transformer.list()
  });
  const { data: customers = [] } = useQuery({
    queryKey: ["customers"], queryFn: () => base44.entities.Customer.list()
  });

  const deleteMeter = useMutation({
    mutationFn: (id) => base44.entities.Meter.delete(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["meters"] }); toast.success("Meter deleted"); },
    onError: (err) => toast.error(`Delete failed: ${err?.message || "Unknown error"}`)
  });

  const filtered = meters.filter(m => {
    const matchSearch = !search || m.meter_number?.toLowerCase().includes(search.toLowerCase()) ||
      m.serial_number?.toLowerCase().includes(search.toLowerCase()) ||
      m.manufacturer?.toLowerCase().includes(search.toLowerCase()) ||
      m.transformer?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "all" || m.status === statusFilter;
    const matchType = typeFilter === "all" || m.meter_type === typeFilter;
    return matchSearch && matchStatus && matchType;
  });

  const downloadTemplate = () => {
    const csv = "meter_number,serial_number,meter_type,manufacturer,firmware_version,transformer,feeder,pole_number,gps_lat,gps_lng,installation_date,status\n";
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "meter_import_template.csv"; a.click();
  };

  const handleImport = async (rows) => {
    if (!tenantId) throw new Error("tenant_id not loaded — cannot import Meters");
    let success = 0, failed = 0, duplicates = 0;
    const errors = [];
    console.log(`[MeterManagement] Starting import of ${rows.length} meters with tenant_id="${tenantId}"`);
    const existing = await base44.entities.Meter.list("-created_date", 5000);
    const existingNums = new Set(existing.map(m => m.meter_number));
    for (const row of rows) {
      if (existingNums.has(row.meter_number)) {
        duplicates++;
        errors.push(`Meter ${row.meter_number} already exists (skipped)`);
        continue;
      }
      const payload = { ...row, status: row.status || "installed", tenant_id: tenantId };
      console.log(`[MeterManagement] Importing meter:`, payload);
      const result = await base44.entities.Meter.create(payload)
        .then(r => { console.log(`[MeterManagement] Import OK — id=${r?.id} tenant_id=${r?.tenant_id}`); return "ok"; })
        .catch(e => { console.error(`[MeterManagement] Import row FAILED:`, e); return e?.message || "error"; });
      if (result === "ok") { success++; existingNums.add(row.meter_number); }
      else { failed++; errors.push(`Meter ${row.meter_number}: ${result}`); }
    }
    qc.invalidateQueries({ queryKey: ["meters"] });
    console.log(`[MeterManagement] Import complete: ${success} ok, ${failed} failed, ${duplicates} dupes`);
    return { total: rows.length, success, failed, duplicates, errors };
  };

  const exportCSV = () => {
    const headers = ["meter_number", "serial_number", "meter_type", "manufacturer", "firmware_version", "transformer", "feeder", "pole_number", "status"];
    const rows = filtered.map(m => headers.map(h => m[h] || "").join(","));
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `meters_export_${format(new Date(), "yyyyMMdd")}.csv`; a.click();
  };

  const statusCounts = {
    all: meters.length,
    active: meters.filter(m => m.status === "active").length,
    installed: meters.filter(m => m.status === "installed").length,
    disconnected: meters.filter(m => m.status === "disconnected").length,
    faulty: meters.filter(m => m.status === "faulty").length,
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Meter Management"
        description="Register, manage and monitor all AMI meters"
        actions={
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={downloadTemplate}><FileSpreadsheet className="w-4 h-4" /> Template</Button>
            <Button variant="outline" size="sm" onClick={exportCSV}><Download className="w-4 h-4" /> Export</Button>
            <Button variant="outline" size="sm" onClick={() => setImportOpen(true)}><Upload className="w-4 h-4" /> Import</Button>
            <Button size="sm" onClick={() => { setEditMeter(null); setFormOpen(true); }}><Plus className="w-4 h-4" /> Register Meter</Button>
          </div>
        }
      />

      {/* Status Filter Tabs */}
      <div className="flex gap-2 flex-wrap">
        {Object.entries(statusCounts).map(([s, count]) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
              statusFilter === s ? "bg-primary text-primary-foreground border-primary" : "bg-background border-border text-muted-foreground hover:bg-muted"
            }`}
          >
            {s === "all" ? "All" : s} ({count})
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-2.5 top-2.5 w-4 h-4 text-muted-foreground" />
          <Input className="pl-9" placeholder="Search meter number, serial, transformer..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-44"><SelectValue placeholder="Meter Type" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="single_phase">Single Phase</SelectItem>
            <SelectItem value="three_phase">Three Phase</SelectItem>
            <SelectItem value="ct_meter">CT Meter</SelectItem>
            <SelectItem value="md_meter">MD Meter</SelectItem>
          </SelectContent>
        </Select>
        <Badge variant="outline" className="self-center px-3 py-1.5 text-xs">{filtered.length} meters</Badge>
      </div>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/30">
                  {["Meter Number", "Serial Number", "Type", "Manufacturer", "Transformer", "Feeder", "Pole", "Install Date", "Status", "Actions"].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr><td colSpan={10} className="text-center py-12 text-muted-foreground">Loading meters...</td></tr>
                ) : filtered.length === 0 ? (
                  <tr><td colSpan={10} className="text-center py-12 text-muted-foreground">
                    <Gauge className="w-8 h-8 mx-auto mb-2 opacity-30" />
                    No meters found. Register your first meter to get started.
                  </td></tr>
                ) : filtered.map(m => (
                  <tr key={m.id} className="border-b hover:bg-muted/20 transition-colors">
                    <td className="px-4 py-3 font-mono font-semibold text-primary">{m.meter_number}</td>
                    <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{m.serial_number || "—"}</td>
                    <td className="px-4 py-3"><Badge variant="secondary" className="text-xs capitalize">{m.meter_type?.replace(/_/g, " ")}</Badge></td>
                    <td className="px-4 py-3">{m.manufacturer || "—"}</td>
                    <td className="px-4 py-3 text-xs">{m.transformer || "—"}</td>
                    <td className="px-4 py-3 text-xs">{m.feeder || "—"}</td>
                    <td className="px-4 py-3 text-xs">{m.pole_number || "—"}</td>
                    <td className="px-4 py-3 text-xs">{m.installation_date ? format(new Date(m.installation_date), "dd/MM/yyyy") : "—"}</td>
                    <td className="px-4 py-3"><StatusBadge status={m.status} /></td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => { setEditMeter(m); setFormOpen(true); }}>
                          <Edit2 className="w-3.5 h-3.5" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive" onClick={() => deleteMeter.mutate(m.id)}>
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <MeterFormDialog
        open={formOpen}
        onClose={() => { setFormOpen(false); setEditMeter(null); }}
        meter={editMeter}
        transformers={transformers}
        customers={customers}
        tenantId={tenantId}
      />
      <BulkImportDialog
        open={importOpen}
        onClose={() => setImportOpen(false)}
        entityName="Meter"
        columns={METER_IMPORT_COLUMNS}
        onImport={handleImport}
        templateFileName="meter_import_template.csv"
      />
    </div>
  );
}