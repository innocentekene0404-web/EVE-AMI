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
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Plus, Search, Edit2, Trash2, Building2, Check, X, Shield } from "lucide-react";
import { toast } from "sonner";

const ALL_MODULES = [
  { key: "meter_management", label: "Meter Management" },
  { key: "customer_management", label: "Customer Management" },
  { key: "gis_mapping", label: "GIS & Mapping" },
  { key: "consumption", label: "Consumption Analysis" },
  { key: "load_profile", label: "Load Profile" },
  { key: "energy_loss", label: "Energy Loss Analysis" },
  { key: "bypass_detection", label: "Bypass Detection" },
  { key: "revenue_protection", label: "Revenue Protection" },
  { key: "reconciliation", label: "Reconciliation Engine" },
  { key: "noc", label: "NOC Monitor" },
  { key: "work_orders", label: "Work Orders" },
  { key: "events_alarms", label: "Events & Alarms" },
  { key: "firmware_management", label: "Firmware Management" },
  { key: "ami_commands", label: "AMI Command Center" },
  { key: "network_hierarchy", label: "Network Hierarchy" },
  { key: "reports", label: "Reports" },
  { key: "api_center", label: "API Center" },
  { key: "audit_logs", label: "Audit Logs" },
];

const EMPTY_FORM = {
  company_name: "", company_code: "", contact_name: "", contact_email: "",
  contact_phone: "", address: "", tenant_type: "utility_company",
  subscription_status: "trial", notes: "", enabled_modules: ALL_MODULES.map(m => m.key)
};

function UtilityFormDialog({ open, onClose, utility }) {
  const qc = useQueryClient();
  const isEdit = !!utility;
  const [form, setForm] = useState(utility ? {
    ...utility,
    enabled_modules: utility.enabled_modules || ALL_MODULES.map(m => m.key)
  } : EMPTY_FORM);

  React.useEffect(() => {
    if (open) setForm(utility ? { ...utility, enabled_modules: utility.enabled_modules || ALL_MODULES.map(m => m.key) } : EMPTY_FORM);
  }, [open, utility]);

  const f = (k, v) => setForm(p => ({ ...p, [k]: v }));
  const toggleModule = (key) => {
    const mods = form.enabled_modules || [];
    setForm(p => ({
      ...p,
      enabled_modules: mods.includes(key) ? mods.filter(m => m !== key) : [...mods, key]
    }));
  };

  const save = useMutation({
    mutationFn: (d) => isEdit ? base44.entities.Tenant.update(utility.id, d) : base44.entities.Tenant.create(d),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["tenants"] });
      toast.success(isEdit ? "Utility updated" : "Utility account created");
      onClose();
    },
    onError: (err) => toast.error(`Save failed: ${err?.message || "Unknown error"}`)
  });

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>{isEdit ? "Edit Utility Account" : "Create Utility Account"}</DialogTitle></DialogHeader>
        <Tabs defaultValue="details">
          <TabsList className="w-full">
            <TabsTrigger value="details" className="flex-1">Account Details</TabsTrigger>
            <TabsTrigger value="modules" className="flex-1">Feature Permissions</TabsTrigger>
          </TabsList>
          <TabsContent value="details" className="space-y-4 pt-4">
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: "Utility Name *", key: "company_name" },
                { label: "Utility Code *", key: "company_code" },
                { label: "Contact Person", key: "contact_name" },
                { label: "Email", key: "contact_email" },
                { label: "Phone", key: "contact_phone" },
                { label: "Address", key: "address" },
              ].map(({ label, key }) => (
                <div key={key} className="space-y-1.5">
                  <Label className="text-xs">{label}</Label>
                  <Input value={form[key] || ""} onChange={e => f(key, e.target.value)} className="h-8 text-sm" />
                </div>
              ))}
              <div className="space-y-1.5">
                <Label className="text-xs">Utility Type</Label>
                <Select value={form.tenant_type} onValueChange={v => f("tenant_type", v)}>
                  <SelectTrigger className="h-8 text-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="utility_company">Utility Company (DISCO)</SelectItem>
                    <SelectItem value="estate">Estate / Housing</SelectItem>
                    <SelectItem value="energy_cooperative">Energy Cooperative</SelectItem>
                    <SelectItem value="meter_operator">Meter Operator</SelectItem>
                    <SelectItem value="sub_organization">Sub Organization</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Subscription Status</Label>
                <Select value={form.subscription_status} onValueChange={v => f("subscription_status", v)}>
                  <SelectTrigger className="h-8 text-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="trial">Trial</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                    <SelectItem value="suspended">Suspended</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Notes</Label>
              <Input value={form.notes || ""} onChange={e => f("notes", e.target.value)} className="h-8 text-sm" />
            </div>
          </TabsContent>
          <TabsContent value="modules" className="pt-4">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-medium">Enabled Modules</p>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => f("enabled_modules", ALL_MODULES.map(m => m.key))}>Select All</Button>
                <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => f("enabled_modules", [])}>Clear All</Button>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {ALL_MODULES.map(mod => {
                const enabled = (form.enabled_modules || []).includes(mod.key);
                return (
                  <div
                    key={mod.key}
                    onClick={() => toggleModule(mod.key)}
                    className={`flex items-center gap-2.5 p-2.5 rounded-lg border cursor-pointer transition-colors ${
                      enabled ? "border-primary bg-primary/5" : "border-border hover:bg-muted/40"
                    }`}
                  >
                    <div className={`w-4 h-4 rounded flex items-center justify-center flex-shrink-0 ${enabled ? "bg-primary" : "border-2 border-muted-foreground/30"}`}>
                      {enabled && <Check className="w-2.5 h-2.5 text-white" />}
                    </div>
                    <span className="text-xs font-medium">{mod.label}</span>
                  </div>
                );
              })}
            </div>
          </TabsContent>
        </Tabs>
        <DialogFooter className="mt-4">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={() => save.mutate(form)} disabled={save.isPending}>
            {save.isPending ? "Saving..." : isEdit ? "Update" : "Create Utility"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function UtilityManagement() {
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);

  const { data: tenants = [], isLoading } = useQuery({
    queryKey: ["tenants"], queryFn: () => base44.entities.Tenant.list()
  });

  const del = useMutation({
    mutationFn: (id) => base44.entities.Tenant.delete(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["tenants"] }); toast.success("Utility deleted"); },
    onError: (err) => toast.error(`Delete failed: ${err?.message || "Unknown error"}`)
  });

  const filtered = tenants.filter(t =>
    !search || t.company_name?.toLowerCase().includes(search.toLowerCase()) ||
    t.company_code?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Utility Management"
        description="Create and manage independent sub-utility accounts on the EVE AMI platform"
        actions={
          <Button onClick={() => { setEditItem(null); setFormOpen(true); }}>
            <Plus className="w-4 h-4" /> Create Utility
          </Button>
        }
      />

      <div className="grid grid-cols-3 gap-4">
        <Card className="p-4">
          <div className="text-2xl font-bold">{tenants.length}</div>
          <div className="text-sm text-muted-foreground">Total Utilities</div>
        </Card>
        <Card className="p-4">
          <div className="text-2xl font-bold text-primary">{tenants.filter(t => t.subscription_status === "active").length}</div>
          <div className="text-sm text-muted-foreground">Active</div>
        </Card>
        <Card className="p-4">
          <div className="text-2xl font-bold text-warning">{tenants.filter(t => t.subscription_status === "trial").length}</div>
          <div className="text-sm text-muted-foreground">On Trial</div>
        </Card>
      </div>

      <div className="flex gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2.5 top-2.5 w-4 h-4 text-muted-foreground" />
          <Input className="pl-9" placeholder="Search utilities..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <Badge variant="outline" className="self-center px-3 py-1.5">{filtered.length} utilities</Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => <Card key={i} className="h-48 animate-pulse bg-muted" />)
        ) : filtered.length === 0 ? (
          <div className="col-span-full text-center py-16">
            <Building2 className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-muted-foreground">No utilities yet. Create your first utility account.</p>
          </div>
        ) : filtered.map(t => (
          <Card key={t.id} className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Building2 className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-sm font-semibold">{t.company_name}</CardTitle>
                    <p className="text-xs text-muted-foreground font-mono">{t.company_code}</p>
                  </div>
                </div>
                <StatusBadge status={t.subscription_status} />
              </div>
            </CardHeader>
            <CardContent className="pt-0 space-y-3">
              <div className="text-xs text-muted-foreground space-y-1">
                {t.contact_name && <div>Contact: <span className="text-foreground">{t.contact_name}</span></div>}
                {t.contact_email && <div>Email: <span className="text-foreground">{t.contact_email}</span></div>}
                <div className="capitalize">Type: <span className="text-foreground">{t.tenant_type?.replace(/_/g, " ")}</span></div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground mb-1.5 flex items-center gap-1">
                  <Shield className="w-3 h-3" /> Enabled Modules ({(t.enabled_modules || []).length}/{ALL_MODULES.length})
                </div>
                <div className="flex flex-wrap gap-1">
                  {(t.enabled_modules || []).slice(0, 4).map(m => {
                    const mod = ALL_MODULES.find(am => am.key === m);
                    return <Badge key={m} variant="secondary" className="text-[10px] px-1.5 py-0">{mod?.label || m}</Badge>;
                  })}
                  {(t.enabled_modules || []).length > 4 && (
                    <Badge variant="outline" className="text-[10px] px-1.5 py-0">+{(t.enabled_modules || []).length - 4} more</Badge>
                  )}
                </div>
              </div>
              <div className="flex gap-2 pt-1">
                <Button size="sm" variant="outline" className="flex-1 h-7 text-xs" onClick={() => { setEditItem(t); setFormOpen(true); }}>
                  <Edit2 className="w-3 h-3" /> Edit
                </Button>
                <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-destructive hover:text-destructive" onClick={() => del.mutate(t.id)}>
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <UtilityFormDialog open={formOpen} onClose={() => { setFormOpen(false); setEditItem(null); }} utility={editItem} />
    </div>
  );
}