import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";

const emptyForm = {
  customer_name: "", customer_number: "", meter_number: "", phone_number: "",
  email: "", address: "", gps_lat: null, gps_lng: null, customer_type: "residential",
  tariff_class: "", account_status: "active", parent_customer_id: "", relationship_type: "none", tenant_id: ""
};

export default function CustomerFormDialog({ open, onClose, customer, customers = [], onSubmit, isLoading }) {
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    if (customer) setForm({ ...emptyForm, ...customer });
    else setForm(emptyForm);
  }, [customer, open]);

  const parentCustomers = customers.filter(c => c.id !== customer?.id && !c.parent_customer_id);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>{customer ? "Edit Customer" : "Register Customer"}</DialogTitle>
        </DialogHeader>
        <ScrollArea className="max-h-[65vh] pr-4">
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Customer Name *</Label>
                <Input value={form.customer_name} onChange={e => setForm({...form, customer_name: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label>Customer Number *</Label>
                <Input value={form.customer_number} onChange={e => setForm({...form, customer_number: e.target.value})} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Customer Type</Label>
                <Select value={form.customer_type} onValueChange={v => setForm({...form, customer_type: v})}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="residential">Residential</SelectItem>
                    <SelectItem value="commercial">Commercial</SelectItem>
                    <SelectItem value="industrial">Industrial</SelectItem>
                    <SelectItem value="government">Government</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={form.account_status} onValueChange={v => setForm({...form, account_status: v})}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                    <SelectItem value="suspended">Suspended</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Phone Number</Label>
                <Input value={form.phone_number} onChange={e => setForm({...form, phone_number: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Meter Number</Label>
                <Input value={form.meter_number} onChange={e => setForm({...form, meter_number: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label>Tariff Class</Label>
                <Input value={form.tariff_class} onChange={e => setForm({...form, tariff_class: e.target.value})} placeholder="e.g. R1, C2" />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Address</Label>
              <Input value={form.address} onChange={e => setForm({...form, address: e.target.value})} />
            </div>

            {/* Sub-customer section */}
            <div className="border-t pt-4 space-y-4">
              <Label className="text-sm font-semibold">Parent-Child Relationship</Label>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Parent Customer</Label>
                  <Select value={form.parent_customer_id || "none"} onValueChange={v => setForm({...form, parent_customer_id: v === "none" ? "" : v})}>
                    <SelectTrigger><SelectValue placeholder="None" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">No Parent</SelectItem>
                      {parentCustomers.map(c => (
                        <SelectItem key={c.id} value={c.id}>{c.customer_name} ({c.customer_number})</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Relationship Type</Label>
                  <Select value={form.relationship_type} onValueChange={v => setForm({...form, relationship_type: v})}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">None</SelectItem>
                      <SelectItem value="estate_block">Estate Block</SelectItem>
                      <SelectItem value="transformer_house">Transformer House</SelectItem>
                      <SelectItem value="feeder_branch">Feeder Branch</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </div>
        </ScrollArea>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button
            onClick={() => onSubmit(form)}
            disabled={!form.customer_name || !form.customer_number || isLoading}
          >
            {isLoading ? "Saving..." : customer ? "Update" : "Register"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}