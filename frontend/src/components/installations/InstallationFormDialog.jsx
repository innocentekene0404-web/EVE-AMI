import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { MapPin, Loader2 } from "lucide-react";

const emptyForm = {
  meter_id: "", customer_id: "", installer_name: "", installation_date: "",
  gps_lat: null, gps_lng: null, transformer_name: "", notes: "", status: "pending", tenant_id: ""
};

export default function InstallationFormDialog({ open, onClose, installation, onSubmit, isLoading }) {
  const [form, setForm] = useState(emptyForm);
  const [gpsLoading, setGpsLoading] = useState(false);

  useEffect(() => {
    if (installation) setForm({ ...emptyForm, ...installation });
    else setForm({ ...emptyForm, installation_date: new Date().toISOString().split("T")[0] });
  }, [installation, open]);

  const captureGPS = () => {
    if (!navigator.geolocation) return;
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm(prev => ({ ...prev, gps_lat: pos.coords.latitude, gps_lng: pos.coords.longitude }));
        setGpsLoading(false);
      },
      () => setGpsLoading(false),
      { enableHighAccuracy: true }
    );
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{installation ? "Installation Details" : "Record Installation"}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Installer Name</Label>
              <Input value={form.installer_name} onChange={e => setForm({...form, installer_name: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label>Installation Date</Label>
              <Input type="date" value={form.installation_date} onChange={e => setForm({...form, installation_date: e.target.value})} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Meter ID</Label>
              <Input value={form.meter_id} onChange={e => setForm({...form, meter_id: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label>Transformer</Label>
              <Input value={form.transformer_name} onChange={e => setForm({...form, transformer_name: e.target.value})} />
            </div>
          </div>
          <div className="space-y-2">
            <Label>GPS Coordinates</Label>
            <div className="flex gap-2">
              <Input placeholder="Latitude" value={form.gps_lat || ""} readOnly className="bg-muted" />
              <Input placeholder="Longitude" value={form.gps_lng || ""} readOnly className="bg-muted" />
              <Button type="button" variant="outline" onClick={captureGPS} disabled={gpsLoading} className="gap-1 flex-shrink-0">
                {gpsLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <MapPin className="w-4 h-4" />}
                Capture
              </Button>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Status</Label>
            <Select value={form.status} onValueChange={v => setForm({...form, status: v})}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="verified">Verified</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Notes</Label>
            <Textarea value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} rows={3} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={() => onSubmit(form)} disabled={isLoading}>
            {isLoading ? "Saving..." : "Save Installation"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}