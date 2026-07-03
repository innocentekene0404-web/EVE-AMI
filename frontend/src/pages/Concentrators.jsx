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
import { Plus, Search, Bug } from "lucide-react";
import { toast } from "sonner";
import { useTenantId } from "@/hooks/useTenantId";

const defaultForm = {
  concentrator_number: "", ip_address: "", location: "",
  firmware_version: "", status: "offline", notes: ""
};

export default function Concentrators() {
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(defaultForm);
  const [showDebug, setShowDebug] = useState(true); // open by default for debugging

  // Load current user with full data including tenant_id
  const { data: currentUser, isLoading: userLoading } = useQuery({
    queryKey: ["current-user"],
    queryFn: () => base44.auth.me(),
    staleTime: 1000 * 60 * 5,
  });
  const tenantId = currentUser?.data?.tenant_id || null;

  const { data: concentrators = [], isLoading, refetch } = useQuery({
    queryKey: ["concentrators"],
    queryFn: async () => {
      const results = await base44.entities.Concentrator.list();
      console.log(`[Concentrators] Query returned ${results.length} records`, results);
      console.log(`[Concentrators] Current user tenant_id: ${tenantId}`);
      if (results.length > 0) {
        console.log(`[Concentrators] Sample record tenant_ids:`, results.slice(0, 3).map(r => r.tenant_id));
      }
      return results;
    },
    // Don't run until we know the user's tenant_id
    enabled: !userLoading,
  });

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      if (!tenantId) throw new Error("tenant_id is not loaded yet — cannot save");
      const payload = editing
        ? data
        : { ...data, tenant_id: tenantId };
      console.log(`[Concentrators] Saving payload:`, payload);
      const result = editing
        ? await base44.entities.Concentrator.update(editing.id, payload)
        : await base44.entities.Concentrator.create(payload);
      console.log(`[Concentrators] Save result:`, result);
      return result;
    },
    onSuccess: (result) => {
      console.log(`[Concentrators] Save succeeded, invalidating cache. New record id: ${result?.id}`);
      qc.invalidateQueries({ queryKey: ["concentrators"] });
      toast.success(editing ? "Concentrator updated" : "Concentrator created");
      setDialogOpen(false);
      setEditing(null);
      setForm(defaultForm);
    },
    onError: (err) => {
      console.error(`[Concentrators] Save FAILED:`, err);
      toast.error(`Save failed: ${err?.message || JSON.stringify(err)}`);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Concentrator.delete(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["concentrators"] }); toast.success("Deleted"); },
    onError: (err) => toast.error(`Delete failed: ${err?.message}`),
  });

  const openCreate = () => { setEditing(null); setForm(defaultForm); setDialogOpen(true); };
  const openEdit = (c) => { setEditing(c); setForm({ ...c }); setDialogOpen(true); };

  const filtered = concentrators.filter(c => {
    const matchSearch = !search ||
      c.concentrator_number?.toLowerCase().includes(search.toLowerCase()) ||
      c.ip_address?.toLowerCase().includes(search.toLowerCase()) ||
      c.location?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "all" || c.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const columns = [
    { header: "Concentrator No.", render: r => <span className="font-mono font-medium">{r.concentrator_number}</span> },
    { header: "IP Address", render: r => <span className="font-mono text-sm">{r.ip_address || "-"}</span> },
    { header: "Location", accessor: "location" },
    { header: "Firmware", render: r => <span className="font-mono text-xs">{r.firmware_version || "-"}</span> },
    { header: "Status", render: r => <StatusBadge status={r.status} /> },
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
        title="Concentrator Management"
        description="Manage data concentrators and communication nodes"
        actions={
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setShowDebug(d => !d)}>
              <Bug className="w-4 h-4 mr-1" />{showDebug ? "Hide" : "Show"} Debug
            </Button>
            <Button variant="outline" size="sm" onClick={() => refetch()}>↻ Refresh</Button>
            <Button onClick={openCreate}><Plus className="w-4 h-4 mr-2" />Add Concentrator</Button>
          </div>
        }
      />

      {/* DEBUG PANEL */}
      {showDebug && (
        <div className="bg-zinc-950 text-green-300 rounded-lg p-4 font-mono text-xs space-y-2 border border-zinc-700">
          <div className="text-yellow-400 font-bold text-sm mb-3">🔬 Live Debug Panel</div>
          <div><span className="text-zinc-400">User loading:</span> {userLoading ? "YES (waiting...)" : "NO (ready)"}</div>
          <div><span className="text-zinc-400">Current user tenant_id:</span> <span className="text-white">{tenantId ?? "NULL ⚠️"}</span></div>
          <div><span className="text-zinc-400">Current user role:</span> <span className="text-white">{currentUser?.role ?? "N/A"}</span></div>
          <div><span className="text-zinc-400">Current user id:</span> <span className="text-white">{currentUser?.id ?? "N/A"}</span></div>
          <div><span className="text-zinc-400">Query enabled:</span> {!userLoading ? "YES" : "NO (waiting for user)"}</div>
          <div><span className="text-zinc-400">Raw DB count (no filter):</span> <span className={concentrators.length === 0 ? "text-red-400" : "text-green-400"}>{concentrators.length} records</span></div>
          <div><span className="text-zinc-400">After search/status filter:</span> {filtered.length} records visible</div>
          <div><span className="text-zinc-400">Active search filter:</span> "{search || "(none)"}"</div>
          <div><span className="text-zinc-400">Active status filter:</span> {statusFilter}</div>
          {concentrators.length > 0 && (
            <div className="mt-2">
              <div className="text-yellow-400 mb-1">Sample record tenant_ids from DB:</div>
              {concentrators.slice(0, 5).map((r, i) => (
                <div key={i}>
                  #{i+1}: id={r.id} | tenant_id=<span className={r.tenant_id === tenantId ? "text-green-400" : "text-red-400"}>{r.tenant_id ?? "NULL"}</span>
                  {r.tenant_id !== tenantId && <span className="text-red-400"> ← MISMATCH!</span>}
                </div>
              ))}
            </div>
          )}
          {concentrators.length === 0 && (
            <div className="text-red-400 mt-2">
              ⚠️ Zero records returned. Possible causes:<br/>
              1. RLS blocking: saved tenant_id ≠ user.data.tenant_id<br/>
              2. Records saved with tenant_id=null<br/>
              3. Wrong collection (entity name mismatch)<br/>
              4. User has no tenant_id set in their profile
            </div>
          )}
          <div className="mt-2">
            <div className="text-yellow-400 mb-1">Raw query results (first 3):</div>
            <pre className="text-xs overflow-auto max-h-40 text-zinc-300">{JSON.stringify(concentrators.slice(0, 3), null, 2)}</pre>
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input className="pl-9" placeholder="Search concentrators..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-36"><SelectValue placeholder="Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="online">Online</SelectItem>
            <SelectItem value="offline">Offline</SelectItem>
            <SelectItem value="maintenance">Maintenance</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <DataTable columns={columns} data={filtered} isLoading={isLoading} emptyMessage="No concentrators registered" />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Concentrator" : "New Concentrator"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Concentrator Number *</Label>
                <Input value={form.concentrator_number} onChange={e => setForm(p => ({ ...p, concentrator_number: e.target.value }))} placeholder="e.g. CON-001" />
              </div>
              <div>
                <Label>IP Address</Label>
                <Input value={form.ip_address} onChange={e => setForm(p => ({ ...p, ip_address: e.target.value }))} placeholder="e.g. 192.168.1.10" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Location</Label>
                <Input value={form.location} onChange={e => setForm(p => ({ ...p, location: e.target.value }))} />
              </div>
              <div>
                <Label>Firmware Version</Label>
                <Input value={form.firmware_version} onChange={e => setForm(p => ({ ...p, firmware_version: e.target.value }))} placeholder="e.g. v2.1.0" />
              </div>
            </div>
            <div>
              <Label>Status</Label>
              <Select value={form.status} onValueChange={v => setForm(p => ({ ...p, status: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="online">Online</SelectItem>
                  <SelectItem value="offline">Offline</SelectItem>
                  <SelectItem value="maintenance">Maintenance</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Notes</Label>
              <Input value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={() => saveMutation.mutate(form)} disabled={!form.concentrator_number || saveMutation.isPending}>
              {saveMutation.isPending ? "Saving..." : editing ? "Update" : "Create"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}