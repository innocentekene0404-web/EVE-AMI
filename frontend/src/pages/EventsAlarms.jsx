import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import PageHeader from "@/components/shared/PageHeader";
import StatusBadge from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  AlertTriangle, Shield, Zap, WifiOff, Clock, CheckCircle2,
  Search, Filter, Eye, ChevronDown
} from "lucide-react";
import { toast } from "sonner";
import { format, formatDistanceToNow } from "date-fns";

const EVENT_ICONS = {
  cover_open: Shield,
  magnetic_attack: Zap,
  reverse_energy: Zap,
  tamper_event: Shield,
  low_credit: AlertTriangle,
  communication_failure: WifiOff,
  meter_offline: WifiOff,
  power_outage: Zap,
  phase_failure: AlertTriangle,
  voltage_sag: Zap,
  clock_error: Clock,
};

const SEVERITY_COLORS = {
  info: "bg-blue-50 text-blue-700 border-blue-200",
  warning: "bg-yellow-50 text-yellow-700 border-yellow-200",
  high: "bg-orange-50 text-orange-700 border-orange-200",
  critical: "bg-red-50 text-red-700 border-red-200",
};

export default function EventsAlarms() {
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [severityFilter, setSeverityFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [tab, setTab] = useState("active");

  const { data: events = [], isLoading } = useQuery({
    queryKey: ["meter-events"],
    queryFn: () => base44.entities.MeterEvent.list("-created_date", 200)
  });

  const resolve = useMutation({
    mutationFn: (id) => base44.entities.MeterEvent.update(id, { is_resolved: true, resolved_at: new Date().toISOString() }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["meter-events"] }); toast.success("Event resolved"); }
  });

  const filtered = events.filter(e => {
    const isResolved = e.is_resolved === true;
    const matchTab = tab === "all" || (tab === "active" && !isResolved) || (tab === "resolved" && isResolved);
    const matchSearch = !search || e.event_type?.toLowerCase().includes(search.toLowerCase()) || e.description?.toLowerCase().includes(search.toLowerCase());
    const matchSeverity = severityFilter === "all" || e.severity === severityFilter;
    const matchType = typeFilter === "all" || e.event_type === typeFilter;
    return matchTab && matchSearch && matchSeverity && matchType;
  });

  const counts = {
    critical: events.filter(e => !e.is_resolved && e.severity === "critical").length,
    high: events.filter(e => !e.is_resolved && e.severity === "high").length,
    warning: events.filter(e => !e.is_resolved && e.severity === "warning").length,
    total_active: events.filter(e => !e.is_resolved).length,
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Events & Alarms" description="AMI meter event log and alarm management center" />

      {/* Severity Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Critical", value: counts.critical, color: "border-red-200 bg-red-50", textColor: "text-red-700" },
          { label: "High", value: counts.high, color: "border-orange-200 bg-orange-50", textColor: "text-orange-700" },
          { label: "Warning", value: counts.warning, color: "border-yellow-200 bg-yellow-50", textColor: "text-yellow-700" },
          { label: "Active Total", value: counts.total_active, color: "border-border bg-muted/30", textColor: "text-foreground" },
        ].map(s => (
          <Card key={s.label} className={`border-2 ${s.color}`}>
            <CardContent className="p-4">
              <div className={`text-2xl font-bold ${s.textColor}`}>{s.value}</div>
              <div className="text-xs text-muted-foreground mt-0.5">{s.label} Events</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-2.5 top-2.5 w-4 h-4 text-muted-foreground" />
          <Input className="pl-9" placeholder="Search events..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <Select value={severityFilter} onValueChange={setSeverityFilter}>
          <SelectTrigger className="w-36"><SelectValue placeholder="Severity" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Severity</SelectItem>
            <SelectItem value="critical">Critical</SelectItem>
            <SelectItem value="high">High</SelectItem>
            <SelectItem value="warning">Warning</SelectItem>
            <SelectItem value="info">Info</SelectItem>
          </SelectContent>
        </Select>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-44"><SelectValue placeholder="Event Type" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="cover_open">Cover Open</SelectItem>
            <SelectItem value="magnetic_attack">Magnetic Attack</SelectItem>
            <SelectItem value="reverse_energy">Reverse Energy</SelectItem>
            <SelectItem value="tamper_event">Tamper Event</SelectItem>
            <SelectItem value="low_credit">Low Credit</SelectItem>
            <SelectItem value="communication_failure">Comm. Failure</SelectItem>
            <SelectItem value="meter_offline">Meter Offline</SelectItem>
            <SelectItem value="power_outage">Power Outage</SelectItem>
            <SelectItem value="phase_failure">Phase Failure</SelectItem>
            <SelectItem value="voltage_sag">Voltage Sag</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="active">Active ({events.filter(e => !e.is_resolved).length})</TabsTrigger>
          <TabsTrigger value="resolved">Resolved ({events.filter(e => e.is_resolved).length})</TabsTrigger>
          <TabsTrigger value="all">All ({events.length})</TabsTrigger>
        </TabsList>
        <TabsContent value={tab} className="mt-4">
          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/30">
                      {["Severity", "Event Type", "Meter ID", "Description", "Timestamp", "Status", "Action"].map(h => (
                        <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {isLoading ? (
                      <tr><td colSpan={7} className="text-center py-12 text-muted-foreground">Loading events...</td></tr>
                    ) : filtered.length === 0 ? (
                      <tr><td colSpan={7} className="text-center py-12 text-muted-foreground">
                        <CheckCircle2 className="w-8 h-8 mx-auto mb-2 text-primary opacity-50" />
                        No events found in this category.
                      </td></tr>
                    ) : filtered.map(evt => {
                      const Icon = EVENT_ICONS[evt.event_type] || AlertTriangle;
                      return (
                        <tr key={evt.id} className="border-b hover:bg-muted/20 transition-colors">
                          <td className="px-4 py-3">
                            <Badge variant="outline" className={`text-xs border ${SEVERITY_COLORS[evt.severity] || SEVERITY_COLORS.warning} capitalize`}>
                              {evt.severity}
                            </Badge>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <Icon className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
                              <span className="text-xs capitalize">{evt.event_type?.replace(/_/g, " ")}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3 font-mono text-xs text-primary">{evt.meter_id || "—"}</td>
                          <td className="px-4 py-3 text-xs text-muted-foreground max-w-[200px] truncate">{evt.description || "—"}</td>
                          <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">
                            {evt.timestamp ? formatDistanceToNow(new Date(evt.timestamp), { addSuffix: true }) : formatDistanceToNow(new Date(evt.created_date), { addSuffix: true })}
                          </td>
                          <td className="px-4 py-3">
                            {evt.is_resolved
                              ? <Badge className="bg-primary/10 text-primary text-xs">Resolved</Badge>
                              : <Badge variant="outline" className="border-orange-300 text-orange-700 bg-orange-50 text-xs">Active</Badge>
                            }
                          </td>
                          <td className="px-4 py-3">
                            {!evt.is_resolved && (
                              <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => resolve.mutate(evt.id)}>
                                Resolve
                              </Button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}