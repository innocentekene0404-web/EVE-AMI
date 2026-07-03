import React, { useState, useEffect } from "react";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter
} from "../ui/dialog.jsx";

import { Button } from "../ui/button.jsx";
import { Input } from "../ui/input.jsx";
import { Label } from "../ui/label.jsx";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "../ui/select.jsx";

import { Checkbox } from "../ui/checkbox.jsx";
import { ScrollArea } from "../ui/scroll-area.jsx";
const ALL_MODULES = [
  { key: "dashboard", label: "Dashboard" },
  { key: "customers", label: "Customer Management" },
  { key: "meters", label: "Meter Management" },
  { key: "installations", label: "Installation Management" },
  { key: "gis", label: "GIS & Mapping" },
  { key: "consumption", label: "Consumption Analytics" },
  { key: "vending", label: "Vending Analytics" },
  { key: "energy_loss", label: "Energy Loss Detection" },
  { key: "bypass", label: "Bypass Detection" },
  { key: "reports", label: "Reports & Analytics" },
  { key: "api_center", label: "API Management" },
  { key: "users", label: "User Management" },
  { key: "notifications", label: "Notifications" },
  { key: "audit_logs", label: "Audit Logs" },
];

const emptyForm = {
  company_name: "", company_code: "", contact_name: "", contact_email: "",
  contact_phone: "", address: "", tenant_type: "utility_company",
  subscription_status: "trial", enabled_modules: [], notes: ""
};

export default function TenantFormDialog({ open, onClose, tenant, onSubmit, isLoading }) {
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    if (tenant) {
      setForm({ ...emptyForm, ...tenant });
    } else {
      setForm(emptyForm);
    }
  }, [tenant, open]);

  const toggleModule = (key) => {
    setForm(prev => ({
      ...prev,
      enabled_modules: prev.enabled_modules.includes(key)
        ? prev.enabled_modules.filter(m => m !== key)
        : [...prev.enabled_modules, key]
    }));
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>{tenant ? "Edit Tenant" : "Add New Tenant"}</DialogTitle>
        </DialogHeader>
        <ScrollArea className="max-h-[65vh] pr-4">
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Company Name *</Label>
                <Input value={form.company_name} onChange={e => setForm({...form, company_name: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label>Company Code *</Label>
                <Input value={form.company_code} onChange={e => setForm({...form, company_code: e.target.value})} placeholder="e.g. UTIL001" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Type</Label>
                <Select value={form.tenant_type} onValueChange={v => setForm({...form, tenant_type: v})}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="utility_company">Utility Company</SelectItem>
                    <SelectItem value="estate">Estate</SelectItem>
                    <SelectItem value="energy_cooperative">Energy Cooperative</SelectItem>
                    <SelectItem value="meter_operator">Meter Operator</SelectItem>
                    <SelectItem value="sub_organization">Sub-Organization</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Subscription Status</Label>
                <Select value={form.subscription_status} onValueChange={v => setForm({...form, subscription_status: v})}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="trial">Trial</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                    <SelectItem value="suspended">Suspended</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Contact Name</Label>
                <Input value={form.contact_name} onChange={e => setForm({...form, contact_name: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label>Contact Email</Label>
                <Input type="email" value={form.contact_email} onChange={e => setForm({...form, contact_email: e.target.value})} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Contact Phone</Label>
                <Input value={form.contact_phone} onChange={e => setForm({...form, contact_phone: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label>Address</Label>
                <Input value={form.address} onChange={e => setForm({...form, address: e.target.value})} />
              </div>
            </div>

            {/* Module Access */}
            <div className="space-y-3 pt-2">
              <Label className="text-sm font-semibold">Module Access Control</Label>
              <div className="grid grid-cols-2 gap-2">
                {ALL_MODULES.map(mod => (
                  <div key={mod.key} className="flex items-center gap-2 p-2 rounded-lg border hover:bg-muted/50 transition-colors">
                    <Checkbox
                      checked={form.enabled_modules.includes(mod.key)}
                      onCheckedChange={() => toggleModule(mod.key)}
                    />
                    <span className="text-sm">{mod.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </ScrollArea>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button
            onClick={() => onSubmit(form)}
            disabled={!form.company_name || !form.company_code || isLoading}
          >
            {isLoading ? "Saving..." : tenant ? "Update Tenant" : "Create Tenant"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}