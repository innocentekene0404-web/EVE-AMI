import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import PageHeader from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import {
  ChevronRight, ChevronDown, Plus, Edit2, Trash2, Search,
  Building2, MapPin, Zap, Radio, Gauge, TreePine, Server, Upload
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import BulkImportDialog from "@/components/shared/BulkImportDialog";
import { useTenantContext } from "@/hooks/useTenantId";

const levelConfig = {
  region: { label: "Region", icon: Building2, color: "text-blue-600", bg: "bg-blue-50" },
  district: { label: "Business District", icon: MapPin, color: "text-purple-600", bg: "bg-purple-50" },
  serviceCenter: { label: "Service Center", icon: Server, color: "text-orange-600", bg: "bg-orange-50" },
  feeder: { label: "Feeder", icon: Radio, color: "text-yellow-600", bg: "bg-yellow-50" },
  transformer: { label: "Transformer", icon: Zap, color: "text-green-600", bg: "bg-green-50" },
  pole: { label: "Pole", icon: TreePine, color: "text-emerald-600", bg: "bg-emerald-50" },
  meter: { label: "Meter", icon: Gauge, color: "text-teal-600", bg: "bg-teal-50" },
};

function TreeNode({ label, level, count, children, depth = 0 }) {
  const [open, setOpen] = useState(depth < 2);
  const cfg = levelConfig[level] || levelConfig.region;
  const Icon = cfg.icon;
  const hasChildren = children && children.length > 0;

  return (
    <div className="select-none">
      <div
        className={cn(
          "flex items-center gap-2 py-1.5 px-2 rounded-lg cursor-pointer hover:bg-muted/60 transition-colors group",
        )}
        style={{ paddingLeft: `${depth * 20 + 8}px` }}
        onClick={() => hasChildren && setOpen(!open)}
      >
        <span className="w-4 flex-shrink-0">
          {hasChildren ? (
            open ? <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" /> : <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />
          ) : <span className="w-3.5" />}
        </span>
        <span className={cn("w-5 h-5 rounded flex items-center justify-center flex-shrink-0", cfg.bg)}>
          <Icon className={cn("w-3 h-3", cfg.color)} />
        </span>
        <span className="text-sm font-medium text-foreground flex-1 truncate">{label}</span>
        {count !== undefined && (
          <Badge variant="secondary" className="text-xs h-4 px-1.5 font-normal">{count}</Badge>
        )}
      </div>
      {open && hasChildren && (
        <div>{children}</div>
      )}
    </div>
  );
}

function AddNodeDialog({ open, onClose, type, parentLabel, onSave }) {
  const [form, setForm] = useState({ name: "", code: "" });
  const f = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleSave = () => {
    if (!form.name.trim()) { toast.error("Name is required"); return; }
    onSave(form);
    setForm({ name: "", code: "" });
    onClose();
  };

  const cfg = levelConfig[type] || {};
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add {cfg.label || type}</DialogTitle>
        </DialogHeader>
        {parentLabel && <p className="text-sm text-muted-foreground px-1">Under: <span className="font-medium">{parentLabel}</span></p>}
        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label>Name *</Label>
            <Input placeholder={`${cfg.label} name`} value={form.name} onChange={e => f("name", e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Code</Label>
            <Input placeholder="Short code (e.g. REG-01)" value={form.code} onChange={e => f("code", e.target.value)} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSave}>Add {cfg.label}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function NetworkHierarchy() {
  const qc = useQueryClient();
  const { tenantId, userLoading } = useTenantContext();
  const [search, setSearch] = useState("");
  const [addDialog, setAddDialog] = useState(null); // { type, parentId, parentLabel }

  const { data: regions = [], isLoading: loadingRegions } = useQuery({
    queryKey: ["regions"], queryFn: () => base44.entities.Region.list(), enabled: !userLoading
  });
  const { data: districts = [] } = useQuery({
    queryKey: ["districts"], queryFn: () => base44.entities.BusinessDistrict.list(), enabled: !userLoading
  });
  const { data: centers = [] } = useQuery({
    queryKey: ["centers"], queryFn: () => base44.entities.ServiceCenter.list(), enabled: !userLoading
  });
  const { data: feeders = [] } = useQuery({
    queryKey: ["feeders"], queryFn: () => base44.entities.Feeder.list(), enabled: !userLoading
  });
  const { data: transformers = [] } = useQuery({
    queryKey: ["transformers"], queryFn: () => base44.entities.Transformer.list(), enabled: !userLoading
  });
  const { data: poles = [] } = useQuery({
    queryKey: ["poles"], queryFn: () => base44.entities.Pole.list(), enabled: !userLoading
  });
  const { data: meters = [] } = useQuery({
    queryKey: ["meters"], queryFn: () => base44.entities.Meter.list(), enabled: !userLoading
  });

  const [importOpen, setImportOpen] = useState(null); // "region" | "district" | null

  const guardTenant = (entityName) => {
    if (!tenantId) throw new Error(`tenant_id not loaded — cannot create ${entityName}`);
  };

  const createRegion = useMutation({
    mutationFn: (d) => { guardTenant("Region"); const p = { region_name: d.name, region_code: d.code || d.name.slice(0,6).toUpperCase(), tenant_id: tenantId }; console.log("[NetworkHierarchy] CREATE Region:", p); return base44.entities.Region.create(p); },
    onSuccess: (r) => { console.log(`[NetworkHierarchy] Region OK id=${r?.id}`); qc.invalidateQueries({ queryKey: ["regions"] }); toast.success("Region created"); },
    onError: (err) => { console.error("[NetworkHierarchy] Region FAILED:", err); toast.error(`Failed: ${err?.message || "Unknown error"}`); }
  });
  const createDistrict = useMutation({
    mutationFn: (d) => { guardTenant("District"); const p = { district_name: d.name, district_code: d.code || d.name.slice(0,6).toUpperCase(), region_id: d.parentId, tenant_id: tenantId }; console.log("[NetworkHierarchy] CREATE District:", p); return base44.entities.BusinessDistrict.create(p); },
    onSuccess: (r) => { console.log(`[NetworkHierarchy] District OK id=${r?.id}`); qc.invalidateQueries({ queryKey: ["districts"] }); toast.success("District created"); },
    onError: (err) => { console.error("[NetworkHierarchy] District FAILED:", err); toast.error(`Failed: ${err?.message || "Unknown error"}`); }
  });
  const createCenter = useMutation({
    mutationFn: (d) => { guardTenant("ServiceCenter"); const p = { center_name: d.name, center_code: d.code || d.name.slice(0,6).toUpperCase(), district_id: d.parentId, tenant_id: tenantId }; console.log("[NetworkHierarchy] CREATE ServiceCenter:", p); return base44.entities.ServiceCenter.create(p); },
    onSuccess: (r) => { console.log(`[NetworkHierarchy] ServiceCenter OK id=${r?.id}`); qc.invalidateQueries({ queryKey: ["centers"] }); toast.success("Service Center created"); },
    onError: (err) => { console.error("[NetworkHierarchy] ServiceCenter FAILED:", err); toast.error(`Failed: ${err?.message || "Unknown error"}`); }
  });
  const createFeeder = useMutation({
    mutationFn: (d) => { guardTenant("Feeder"); const p = { feeder_name: d.name, feeder_code: d.code || d.name.slice(0,6).toUpperCase(), service_center_id: d.parentId, tenant_id: tenantId }; console.log("[NetworkHierarchy] CREATE Feeder:", p); return base44.entities.Feeder.create(p); },
    onSuccess: (r) => { console.log(`[NetworkHierarchy] Feeder OK id=${r?.id}`); qc.invalidateQueries({ queryKey: ["feeders"] }); toast.success("Feeder created"); },
    onError: (err) => { console.error("[NetworkHierarchy] Feeder FAILED:", err); toast.error(`Failed: ${err?.message || "Unknown error"}`); }
  });

  const handleSave = (form) => {
    if (!addDialog) return;
    const { type, parentId } = addDialog;
    if (type === "region") createRegion.mutate(form);
    else if (type === "district") createDistrict.mutate({ ...form, parentId });
    else if (type === "serviceCenter") createCenter.mutate({ ...form, parentId });
    else if (type === "feeder") createFeeder.mutate({ ...form, parentId });
    else toast.info("Create this item from the dedicated management page.");
  };

  const filteredRegions = regions.filter(r =>
    !search || r.region_name?.toLowerCase().includes(search.toLowerCase())
  );

  const stats = [
    { label: "Regions", value: regions.length, icon: Building2, color: "text-blue-600" },
    { label: "Districts", value: districts.length, icon: MapPin, color: "text-purple-600" },
    { label: "Service Centers", value: centers.length, icon: Server, color: "text-orange-600" },
    { label: "Feeders", value: feeders.length, icon: Radio, color: "text-yellow-600" },
    { label: "Transformers", value: transformers.length, icon: Zap, color: "text-green-600" },
    { label: "Poles", value: poles.length, icon: TreePine, color: "text-emerald-600" },
    { label: "Meters", value: meters.length, icon: Gauge, color: "text-teal-600" },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Network Hierarchy"
        description="Utility-grade network structure — Region → District → Service Center → Feeder → Transformer → Pole → Meter"
        actions={
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setImportOpen("region")}><Upload className="w-4 h-4" /> Import</Button>
            <Button onClick={() => setAddDialog({ type: "region", parentId: null, parentLabel: null })}>
              <Plus className="w-4 h-4" /> Add Region
            </Button>
          </div>
        }
      />

      {/* Summary Stats */}
      <div className="grid grid-cols-4 md:grid-cols-7 gap-3">
        {stats.map(s => {
          const Icon = s.icon;
          return (
            <Card key={s.label} className="text-center p-3">
              <Icon className={cn("w-5 h-5 mx-auto mb-1", s.color)} />
              <div className="text-xl font-bold">{s.value}</div>
              <div className="text-xs text-muted-foreground">{s.label}</div>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Tree Panel */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-3">
              <CardTitle className="text-base font-semibold flex-1">Network Tree</CardTitle>
              <div className="relative w-60">
                <Search className="absolute left-2.5 top-2 w-3.5 h-3.5 text-muted-foreground" />
                <Input
                  className="pl-8 h-8 text-sm"
                  placeholder="Search hierarchy..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            {loadingRegions ? (
              <div className="text-center py-12 text-muted-foreground text-sm">Loading hierarchy...</div>
            ) : filteredRegions.length === 0 ? (
              <div className="text-center py-12">
                <Building2 className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
                <p className="text-muted-foreground text-sm">No regions yet. Start by adding a Region.</p>
                <Button className="mt-3" size="sm" onClick={() => setAddDialog({ type: "region" })}>
                  <Plus className="w-3.5 h-3.5" /> Add First Region
                </Button>
              </div>
            ) : (
              <div className="space-y-0.5 max-h-[600px] overflow-y-auto">
                {filteredRegions.map(region => {
                  const rDistricts = districts.filter(d => d.region_id === region.id);
                  return (
                    <TreeNode
                      key={region.id}
                      label={region.region_name}
                      level="region"
                      count={rDistricts.length}
                      depth={0}
                    >
                      {rDistricts.map(dist => {
                        const dCenters = centers.filter(c => c.district_id === dist.id);
                        return (
                          <TreeNode key={dist.id} label={dist.district_name} level="district" count={dCenters.length} depth={1}>
                            {dCenters.map(sc => {
                              const scFeeders = feeders.filter(f => f.service_center_id === sc.id);
                              return (
                                <TreeNode key={sc.id} label={sc.center_name} level="serviceCenter" count={scFeeders.length} depth={2}>
                                  {scFeeders.map(feeder => {
                                    const fTransformers = transformers.filter(t => t.feeder === feeder.id || t.feeder === feeder.feeder_name);
                                    return (
                                      <TreeNode key={feeder.id} label={feeder.feeder_name} level="feeder" count={fTransformers.length} depth={3}>
                                        {fTransformers.map(tx => {
                                          const txPoles = poles.filter(p => p.transformer_id === tx.id);
                                          const txMeters = meters.filter(m => m.transformer === tx.id || m.transformer === tx.transformer_name);
                                          return (
                                            <TreeNode key={tx.id} label={tx.transformer_name} level="transformer" count={txPoles.length + txMeters.length} depth={4}>
                                              {txPoles.map(pole => (
                                                <TreeNode key={pole.id} label={`Pole ${pole.pole_number}`} level="pole" depth={5}>
                                                  {meters.filter(m => m.pole_number === pole.pole_number).map(m => (
                                                    <TreeNode key={m.id} label={m.meter_number} level="meter" depth={6} />
                                                  ))}
                                                </TreeNode>
                                              ))}
                                              {txMeters.filter(m => !m.pole_number).map(m => (
                                                <TreeNode key={m.id} label={m.meter_number} level="meter" depth={5} />
                                              ))}
                                            </TreeNode>
                                          );
                                        })}
                                      </TreeNode>
                                    );
                                  })}
                                </TreeNode>
                              );
                            })}
                          <div
                            className="flex items-center gap-2 py-1 px-2 rounded cursor-pointer hover:bg-muted/40 text-xs text-muted-foreground hover:text-primary transition-colors"
                            style={{ paddingLeft: "48px" }}
                            onClick={() => setAddDialog({ type: "serviceCenter", parentId: dist.id, parentLabel: dist.district_name })}
                          >
                            <Plus className="w-3 h-3" /> Add Service Center
                          </div>
                          </TreeNode>
                          );
                        })}
                    </TreeNode>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">Quick Add</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {Object.entries(levelConfig).filter(([k]) => ["region", "district", "serviceCenter", "feeder"].includes(k)).map(([key, cfg]) => {
                const Icon = cfg.icon;
                return (
                  <button
                    key={key}
                    onClick={() => setAddDialog({ type: key, parentId: null, parentLabel: null })}
                    className="w-full flex items-center gap-3 p-2.5 rounded-lg border border-border hover:bg-muted/40 transition-colors text-left"
                  >
                    <span className={cn("w-7 h-7 rounded flex items-center justify-center", cfg.bg)}>
                      <Icon className={cn("w-3.5 h-3.5", cfg.color)} />
                    </span>
                    <span className="text-sm font-medium">Add {cfg.label}</span>
                  </button>
                );
              })}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">Hierarchy Guide</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-1.5">
                {Object.entries(levelConfig).map(([key, cfg], i) => {
                  const Icon = cfg.icon;
                  return (
                    <div key={key} className="flex items-center gap-2.5" style={{ paddingLeft: `${i * 12}px` }}>
                      <div className="w-4 h-4 flex items-center justify-center">
                        {i > 0 && <div className="w-px h-3 bg-border mr-px" />}
                      </div>
                      <span className={cn("w-5 h-5 rounded flex items-center justify-center flex-shrink-0", cfg.bg)}>
                        <Icon className={cn("w-2.5 h-2.5", cfg.color)} />
                      </span>
                      <span className="text-xs text-muted-foreground">{cfg.label}</span>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <AddNodeDialog
        open={!!addDialog}
        onClose={() => setAddDialog(null)}
        type={addDialog?.type}
        parentLabel={addDialog?.parentLabel}
        onSave={handleSave}
      />
      <BulkImportDialog
        open={importOpen === "region"}
        onClose={() => setImportOpen(null)}
        entityName="Region"
        columns={[
          { key: "region_name", label: "region_name", required: true },
          { key: "region_code", label: "region_code", required: true },
          { key: "description", label: "description" },
          { key: "status", label: "status" },
        ]}
        onImport={async (rows) => {
          if (!tenantId) throw new Error("tenant_id not loaded — cannot import Regions");
          let success = 0, failed = 0, duplicates = 0;
          const errors = [];
          console.log(`[NetworkHierarchy] Region import: ${rows.length} rows, tenant_id="${tenantId}"`);
          const existing = await base44.entities.Region.list("-created_date", 1000);
          const existingCodes = new Set(existing.map(r => r.region_code));
          for (const row of rows) {
            if (existingCodes.has(row.region_code)) { duplicates++; errors.push(`Region ${row.region_code} already exists`); continue; }
            const payload = { ...row, status: row.status || "active", tenant_id: tenantId };
            console.log(`[NetworkHierarchy] Import Region row:`, payload);
            const res = await base44.entities.Region.create(payload)
              .then(r => { console.log(`[NetworkHierarchy] Region import OK id=${r?.id}`); return "ok"; })
              .catch(e => { console.error(`[NetworkHierarchy] Region import FAILED:`, e); return e?.message || "error"; });
            if (res === "ok") { success++; existingCodes.add(row.region_code); }
            else { failed++; errors.push(`${row.region_code}: ${res}`); }
          }
          qc.invalidateQueries({ queryKey: ["regions"] });
          return { total: rows.length, success, failed, duplicates, errors };
        }}
        templateFileName="region_import_template.csv"
      />
    </div>
  );
}