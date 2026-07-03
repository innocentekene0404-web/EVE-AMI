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
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, Search, Upload, Cpu, Star } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

const defaultForm = {
  version_number: "", device_type: "meter", manufacturer: "",
  release_notes: "", file_url: "", is_latest: false, status: "draft"
};

export default function FirmwareManagement() {
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(defaultForm);

  const { data: firmware = [], isLoading } = useQuery({
    queryKey: ["firmware"],
    queryFn: () => base44.entities.FirmwareVersion.list("-created_date"),
  });

  const { data: meters = [] } = useQuery({
    queryKey: ["meters-fw"],
    queryFn: () => base44.entities.Meter.list(),
  });

  const saveMutation = useMutation({
    mutationFn: (data) => editing
      ? base44.entities.FirmwareVersion.update(editing.id, data)
      : base44.entities.FirmwareVersion.create(data),
    onSuccess: () => {
      qc.invalidateQueries(["firmware"]);
      toast.success(editing ? "Firmware updated" : "Firmware version added");
      setDialogOpen(false);
      setEditing(null);
      setForm(defaultForm);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.FirmwareVersion.delete(id),
    onSuccess: () => { qc.invalidateQueries(["firmware"]); toast.success("Deleted"); },
  });

  const openCreate = () => { setEditing(null); setForm(defaultForm); setDialogOpen(true); };
  const openEdit = (f) => { setEditing(f); setForm({ ...f }); setDialogOpen(true); };

  const filtered = firmware.filter(f =>
    !search ||
    f.version_number?.toLowerCase().includes(search.toLowerCase()) ||
    f.manufacturer?.toLowerCase().includes(search.toLowerCase())
  );

  const latestFw = firmware.filter(f => f.is_latest);

  const columns = [
    {
      header: "Version",
      render: r => (
        <div className="flex items-center gap-2">
          <span className="font-mono font-semibold">{r.version_number}</span>
          {r.is_latest && <Badge className="bg-primary/10 text-primary text-xs">Latest</Badge>}
        </div>
      )
    },
    { header: "Device Type", render: r => <span className="capitalize">{r.device_type}</span> },
    { header: "Manufacturer", accessor: "manufacturer" },
    { header: "Status", render: r => <StatusBadge status={r.status} /> },
    { header: "Added", render: r => r.created_date ? format(new Date(r.created_date), "MMM d, yyyy") : "-" },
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
        title="Firmware Management"
        description="Track and manage meter firmware versions"
        actions={<Button onClick={openCreate}><Plus className="w-4 h-4 mr-2" />Add Firmware</Button>}
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                <Cpu className="w-5 h-5 text-primary" />
              </div>
              <div>
                <div className="text-2xl font-bold">{firmware.length}</div>
                <div className="text-xs text-muted-foreground">Total Versions</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                <Star className="w-5 h-5 text-primary" />
              </div>
              <div>
                <div className="text-2xl font-bold">{latestFw.length}</div>
                <div className="text-xs text-muted-foreground">Latest Versions</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-info/10 flex items-center justify-center">
                <Upload className="w-5 h-5 text-info" />
              </div>
              <div>
                <div className="text-2xl font-bold">{meters.length}</div>
                <div className="text-xs text-muted-foreground">Registered Meters</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input className="pl-9" placeholder="Search firmware..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      <DataTable columns={columns} data={filtered} isLoading={isLoading} emptyMessage="No firmware versions found" />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Firmware" : "Add Firmware Version"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Version Number *</Label>
                <Input value={form.version_number} onChange={e => setForm(p => ({ ...p, version_number: e.target.value }))} placeholder="e.g. v3.2.1" />
              </div>
              <div>
                <Label>Device Type</Label>
                <Select value={form.device_type} onValueChange={v => setForm(p => ({ ...p, device_type: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="meter">Meter</SelectItem>
                    <SelectItem value="concentrator">Concentrator</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Manufacturer</Label>
                <Input value={form.manufacturer} onChange={e => setForm(p => ({ ...p, manufacturer: e.target.value }))} />
              </div>
              <div>
                <Label>Status</Label>
                <Select value={form.status} onValueChange={v => setForm(p => ({ ...p, status: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="released">Released</SelectItem>
                    <SelectItem value="deprecated">Deprecated</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label>Release Notes</Label>
              <Textarea value={form.release_notes} onChange={e => setForm(p => ({ ...p, release_notes: e.target.value }))} rows={3} />
            </div>
            <div className="flex items-center gap-2">
              <input type="checkbox" id="is_latest" checked={form.is_latest} onChange={e => setForm(p => ({ ...p, is_latest: e.target.checked }))} />
              <Label htmlFor="is_latest">Mark as latest version</Label>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={() => saveMutation.mutate(form)} disabled={!form.version_number || saveMutation.isPending}>
              {saveMutation.isPending ? "Saving..." : editing ? "Update" : "Add"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}