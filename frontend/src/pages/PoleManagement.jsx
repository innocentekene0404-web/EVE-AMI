import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import PageHeader from "@/components/shared/PageHeader";
import StatusBadge from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Plus, Search, Edit2, Trash2, TreePine, Zap, Gauge, ChevronRight, Upload, FileSpreadsheet } from "lucide-react";
import { toast } from "sonner";
import BulkImportDialog from "@/components/shared/BulkImportDialog";
import { useTenantContext } from "@/hooks/useTenantId";

const EMPTY_FORM = {
  pole_number: "", pole_type: "concrete", transformer_id: "", sequence_number: "",
  gps_lat: "", gps_lng: "", status: "active", notes: ""
};

function PoleFormDialog({ open, onClose, pole, transformers, tenantId }) {
  const qc = useQueryClient();
  const isEdit = !!pole;
  const [form, setForm] = useState(pole || EMPTY_FORM);
  React.useEffect(() => { if (open) setForm(pole || EMPTY_FORM); }, [open, pole]);
  const f = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const save = useMutation({
    mutationFn: (d) => {
      if (isEdit) {
        return base44.entities.Pole.update(pole.id, { ...d, sequence_number: d.sequence_number ? parseInt(d.sequence_number) : undefined });
      }
      if (!tenantId) throw new Error("tenant_id not loaded — cannot save Pole");
      const payload = { ...d, sequence_number: d.sequence_number ? parseInt(d.sequence_number) : undefined, tenant_id: tenantId };
      console.log(`[Poles] CREATE payload:`, payload);
      return base44.entities.Pole.create(payload);
    },
    onSuccess: (r) => { console.log(`[Poles] Save OK id=${r?.id}`); qc.invalidateQueries({ queryKey: ["poles"] }); toast.success(isEdit ? "Pole updated" : "Pole added"); onClose(); },
    onError: (err) => { console.error(`[Poles] Save FAILED:`, err); toast.error(`Save failed: ${err?.message || "Unknown error"}`); }
  });

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader><DialogTitle>{isEdit ? "Edit Pole" : "Register Pole"}</DialogTitle></DialogHeader>
        <div className="grid grid-cols-2 gap-4 py-2">
          <div className="space-y-1.5 col-span-2">
            <Label className="text-xs">Pole Number *</Label>
            <Input value={form.pole_number || ""} onChange={e => f("pole_number", e.target.value)} className="h-8 text-sm" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Pole Type</Label>
            <Select value={form.pole_type} onValueChange={v => f("pole_type", v)}>
              <SelectTrigger className="h-8 text-sm"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="wooden">Wooden</SelectItem>
                <SelectItem value="concrete">Concrete</SelectItem>
                <SelectItem value="steel">Steel</SelectItem>
                <SelectItem value="composite">Composite</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Sequence No.</Label>
            <Input type="number" value={form.sequence_number || ""} onChange={e => f("sequence_number", e.target.value)} className="h-8 text-sm" />
          </div>
          <div className="space-y-1.5 col-span-2">
            <Label className="text-xs">Transformer</Label>
            <Select value={form.transformer_id || ""} onValueChange={v => f("transformer_id", v)}>
              <SelectTrigger className="h-8 text-sm"><SelectValue placeholder="Select transformer" /></SelectTrigger>
              <SelectContent>
                {transformers.map(tx => (
                  <SelectItem key={tx.id} value={tx.id}>{tx.transformer_name} ({tx.transformer_code})</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">GPS Lat</Label>
            <Input type="number" value={form.gps_lat || ""} onChange={e => f("gps_lat", e.target.value)} className="h-8 text-sm" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">GPS Lng</Label>
            <Input type="number" value={form.gps_lng || ""} onChange={e => f("gps_lng", e.target.value)} className="h-8 text-sm" />
          </div>
          <div className="space-y-1.5 col-span-2">
            <Label className="text-xs">Status</Label>
            <Select value={form.status} onValueChange={v => f("status", v)}>
              <SelectTrigger className="h-8 text-sm"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
                <SelectItem value="damaged">Damaged</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={() => save.mutate(form)} disabled={save.isPending}>{save.isPending ? "Saving..." : isEdit ? "Update" : "Register Pole"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function PoleManagement() {
  const qc = useQueryClient();
  const { tenantId, userLoading } = useTenantContext();
  const [search, setSearch] = useState("");
  const [selectedTx, setSelectedTx] = useState("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);

  const { data: poles = [], isLoading } = useQuery({
    queryKey: ["poles"], queryFn: () => base44.entities.Pole.list(), enabled: !userLoading
  });
  const { data: transformers = [] } = useQuery({
    queryKey: ["transformers"], queryFn: () => base44.entities.Transformer.list(), enabled: !userLoading
  });
  const { data: meters = [] } = useQuery({
    queryKey: ["meters"], queryFn: () => base44.entities.Meter.list(), enabled: !userLoading
  });

  const del = useMutation({
    mutationFn: (id) => base44.entities.Pole.delete(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["poles"] }); toast.success("Pole deleted"); },
    onError: (err) => toast.error(`Delete failed: ${err?.message || "Unknown error"}`)
  });
  const [importOpen, setImportOpen] = useState(false);

  const filtered = poles.filter(p => {
    const matchSearch = !search || p.pole_number?.toLowerCase().includes(search.toLowerCase());
    const matchTx = selectedTx === "all" || p.transformer_id === selectedTx;
    return matchSearch && matchTx;
  });

  // Build transformer → poles tree
  const groupedByTx = transformers.map(tx => ({
    ...tx,
    poles: poles.filter(p => p.transformer_id === tx.id).sort((a, b) => (a.sequence_number || 0) - (b.sequence_number || 0))
  })).filter(tx => tx.poles.length > 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pole Management"
        description="Register and manage distribution poles with transformer hierarchy"
        actions={
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setImportOpen(true)}><Upload className="w-4 h-4" /> Import</Button>
            <Button onClick={() => { setEditItem(null); setFormOpen(true); }}>
              <Plus className="w-4 h-4" /> Register Pole
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Visual Hierarchy */}
        <Card className="lg:col-span-1">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">Power Flow Hierarchy</CardTitle>
          </CardHeader>
          <CardContent>
            {groupedByTx.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground text-sm">
                <Zap className="w-8 h-8 mx-auto mb-2 opacity-30" />
                No pole data yet
              </div>
            ) : (
              <div className="space-y-4 max-h-[500px] overflow-y-auto">
                {groupedByTx.map(tx => (
                  <div key={tx.id}>
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-7 h-7 rounded bg-yellow-50 flex items-center justify-center">
                        <Zap className="w-3.5 h-3.5 text-yellow-600" />
                      </div>
                      <div>
                        <div className="text-xs font-semibold">{tx.transformer_name}</div>
                        <div className="text-[10px] text-muted-foreground font-mono">{tx.transformer_code}</div>
                      </div>
                    </div>
                    <div className="ml-3.5 border-l-2 border-dashed border-muted-foreground/20 pl-4 space-y-1.5">
                      {tx.poles.map(pole => {
                        const poleMeters = meters.filter(m => m.pole_number === pole.pole_number);
                        return (
                          <div key={pole.id} className="space-y-1">
                            <div className="flex items-center gap-2">
                              <div className="w-5 h-5 rounded bg-emerald-50 flex items-center justify-center flex-shrink-0">
                                <TreePine className="w-3 h-3 text-emerald-600" />
                              </div>
                              <span className="text-xs font-medium">Pole {pole.pole_number}</span>
                              <Badge variant="secondary" className="text-[10px] px-1 py-0 capitalize">{pole.pole_type}</Badge>
                            </div>
                            {poleMeters.length > 0 && (
                              <div className="ml-6 space-y-0.5">
                                {poleMeters.map(m => (
                                  <div key={m.id} className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                                    <ChevronRight className="w-3 h-3" />
                                    <Gauge className="w-3 h-3 text-teal-600" />
                                    <span className="font-mono">{m.meter_number}</span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Table */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-2.5 w-4 h-4 text-muted-foreground" />
              <Input className="pl-9" placeholder="Search poles..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <Select value={selectedTx} onValueChange={setSelectedTx}>
              <SelectTrigger className="w-48"><SelectValue placeholder="All Transformers" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Transformers</SelectItem>
                {transformers.map(tx => (
                  <SelectItem key={tx.id} value={tx.id}>{tx.transformer_name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/30">
                      {["Pole Number", "Type", "Sequence", "Transformer", "Meters", "GPS", "Status", "Actions"].map(h => (
                        <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {isLoading ? (
                      <tr><td colSpan={8} className="text-center py-12 text-muted-foreground">Loading poles...</td></tr>
                    ) : filtered.length === 0 ? (
                      <tr><td colSpan={8} className="text-center py-12 text-muted-foreground">
                        <TreePine className="w-8 h-8 mx-auto mb-2 opacity-30" />
                        No poles found. Register poles to build your distribution network.
                      </td></tr>
                    ) : filtered.map(pole => {
                      const tx = transformers.find(t => t.id === pole.transformer_id);
                      const poleMeters = meters.filter(m => m.pole_number === pole.pole_number);
                      return (
                        <tr key={pole.id} className="border-b hover:bg-muted/20 transition-colors">
                          <td className="px-4 py-3 font-mono font-semibold text-primary">{pole.pole_number}</td>
                          <td className="px-4 py-3 text-xs capitalize">{pole.pole_type}</td>
                          <td className="px-4 py-3 text-xs text-center">{pole.sequence_number || "—"}</td>
                          <td className="px-4 py-3 text-xs">{tx ? tx.transformer_name : "—"}</td>
                          <td className="px-4 py-3">
                            <Badge variant="secondary" className="text-xs">{poleMeters.length}</Badge>
                          </td>
                          <td className="px-4 py-3 text-xs font-mono">
                            {pole.gps_lat && pole.gps_lng ? `${pole.gps_lat?.toFixed(4)}, ${pole.gps_lng?.toFixed(4)}` : "—"}
                          </td>
                          <td className="px-4 py-3"><StatusBadge status={pole.status} /></td>
                          <td className="px-4 py-3">
                            <div className="flex gap-1">
                              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => { setEditItem(pole); setFormOpen(true); }}>
                                <Edit2 className="w-3.5 h-3.5" />
                              </Button>
                              <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive" onClick={() => del.mutate(pole.id)}>
                                <Trash2 className="w-3.5 h-3.5" />
                              </Button>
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
        </div>
      </div>

      <PoleFormDialog open={formOpen} onClose={() => { setFormOpen(false); setEditItem(null); }} pole={editItem} transformers={transformers} tenantId={tenantId} />
      <BulkImportDialog
        open={importOpen}
        onClose={() => setImportOpen(false)}
        entityName="Pole"
        columns={[
          { key: "pole_number", label: "pole_number", required: true },
          { key: "pole_type", label: "pole_type" },
          { key: "sequence_number", label: "sequence_number", transform: v => v ? parseInt(v) : undefined },
          { key: "status", label: "status" },
        ]}
        onImport={async (rows) => {
          if (!tenantId) throw new Error("tenant_id not loaded — cannot import Poles");
          let success = 0, failed = 0, duplicates = 0;
          const errors = [];
          console.log(`[Poles] Import: ${rows.length} rows, tenant_id="${tenantId}"`);
          const existing = await base44.entities.Pole.list("-created_date", 5000);
          const existingNums = new Set(existing.map(p => p.pole_number));
          for (const row of rows) {
            if (existingNums.has(row.pole_number)) {
              duplicates++;
              errors.push(`Pole ${row.pole_number} already exists (skipped)`);
              continue;
            }
            const payload = { ...row, status: row.status || "active", pole_type: row.pole_type || "concrete", tenant_id: tenantId };
            console.log(`[Poles] Import row:`, payload);
            const res = await base44.entities.Pole.create(payload)
              .then(r => { console.log(`[Poles] Import OK id=${r?.id}`); return "ok"; })
              .catch(e => { console.error(`[Poles] Import FAILED:`, e); return e?.message || "error"; });
            if (res === "ok") { success++; existingNums.add(row.pole_number); }
            else { failed++; errors.push(`Pole ${row.pole_number}: ${res}`); }
          }
          qc.invalidateQueries({ queryKey: ["poles"] });
          return { total: rows.length, success, failed, duplicates, errors };
        }}
        templateFileName="pole_import_template.csv"
      />
    </div>
  );
}