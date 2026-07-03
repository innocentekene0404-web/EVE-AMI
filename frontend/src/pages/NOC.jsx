import React, { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import PageHeader from "@/components/shared/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import StatusBadge from "@/components/shared/StatusBadge";
import {
  Wifi, WifiOff, AlertTriangle, Activity, Server,
  RefreshCw, Monitor, Zap, CheckCircle2, XCircle, Clock
} from "lucide-react";
import { format } from "date-fns";

export default function NOC() {
  const [lastRefresh, setLastRefresh] = useState(new Date());
  const [autoRefresh, setAutoRefresh] = useState(true);

  const { data: meters = [], refetch: refetchMeters } = useQuery({
    queryKey: ["noc-meters"],
    queryFn: () => base44.entities.Meter.list(),
    refetchInterval: autoRefresh ? 30000 : false,
  });

  const { data: alerts = [], refetch: refetchAlerts } = useQuery({
    queryKey: ["noc-alerts"],
    queryFn: () => base44.entities.Alert.filter({ resolved: false }),
    refetchInterval: autoRefresh ? 30000 : false,
  });

  const { data: concentrators = [] } = useQuery({
    queryKey: ["noc-concentrators"],
    queryFn: () => base44.entities.Concentrator.list(),
    refetchInterval: autoRefresh ? 30000 : false,
  });

  useEffect(() => {
    if (!autoRefresh) return;
    const interval = setInterval(() => setLastRefresh(new Date()), 30000);
    return () => clearInterval(interval);
  }, [autoRefresh]);

  const handleRefresh = () => {
    refetchMeters();
    refetchAlerts();
    setLastRefresh(new Date());
  };

  const onlineMeters = meters.filter(m => m.status === "active").length;
  const offlineMeters = meters.filter(m => m.status === "disconnected" || m.status === "faulty").length;
  const criticalAlerts = alerts.filter(a => a.severity === "critical").length;
  const highAlerts = alerts.filter(a => a.severity === "high").length;
  const onlineConcentrators = concentrators.filter(c => c.status === "online").length;
  const commRate = meters.length > 0 ? Math.round((onlineMeters / meters.length) * 100) : 0;

  const systemHealth = commRate >= 90 ? "Healthy" : commRate >= 70 ? "Degraded" : "Critical";
  const healthColor = commRate >= 90 ? "text-primary" : commRate >= 70 ? "text-warning" : "text-destructive";

  return (
    <div className="space-y-6">
      <PageHeader
        title="Network Operations Center"
        description="Live AMI network monitoring and system health"
        actions={
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">
              Last updated: {format(lastRefresh, "HH:mm:ss")}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setAutoRefresh(!autoRefresh)}
              className={autoRefresh ? "border-primary text-primary" : ""}
            >
              <Activity className="w-4 h-4 mr-1" />
              {autoRefresh ? "Auto ON" : "Auto OFF"}
            </Button>
            <Button size="sm" onClick={handleRefresh}>
              <RefreshCw className="w-4 h-4 mr-1" />
              Refresh
            </Button>
          </div>
        }
      />

      {/* System Health Banner */}
      <Card className={`border-2 ${commRate >= 90 ? "border-primary/30 bg-primary/5" : commRate >= 70 ? "border-warning/30 bg-warning/5" : "border-destructive/30 bg-destructive/5"}`}>
        <CardContent className="py-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className={`w-3 h-3 rounded-full animate-pulse ${commRate >= 90 ? "bg-primary" : commRate >= 70 ? "bg-warning" : "bg-destructive"}`} />
              <span className="font-semibold text-lg">System Status:</span>
              <span className={`text-xl font-bold ${healthColor}`}>{systemHealth}</span>
            </div>
            <div className="flex flex-wrap gap-6 text-sm">
              <div className="text-center"><div className="text-2xl font-bold text-primary">{commRate}%</div><div className="text-muted-foreground">Comm Rate</div></div>
              <div className="text-center"><div className="text-2xl font-bold text-primary">{onlineMeters}</div><div className="text-muted-foreground">Online</div></div>
              <div className="text-center"><div className="text-2xl font-bold text-destructive">{offlineMeters}</div><div className="text-muted-foreground">Offline</div></div>
              <div className="text-center"><div className="text-2xl font-bold text-destructive">{criticalAlerts}</div><div className="text-muted-foreground">Critical</div></div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {[
          { label: "Online Meters", value: onlineMeters, icon: Wifi, color: "text-primary", bg: "bg-primary/10" },
          { label: "Offline Meters", value: offlineMeters, icon: WifiOff, color: "text-destructive", bg: "bg-destructive/10" },
          { label: "Total Meters", value: meters.length, icon: Monitor, color: "text-info", bg: "bg-info/10" },
          { label: "Critical Alerts", value: criticalAlerts, icon: AlertTriangle, color: "text-destructive", bg: "bg-destructive/10" },
          { label: "High Alerts", value: highAlerts, icon: AlertTriangle, color: "text-warning", bg: "bg-warning/10" },
          { label: "Concentrators", value: `${onlineConcentrators}/${concentrators.length}`, icon: Server, color: "text-primary", bg: "bg-primary/10" },
        ].map((item, i) => (
          <Card key={i}>
            <CardContent className="p-4">
              <div className={`w-9 h-9 rounded-lg ${item.bg} flex items-center justify-center mb-3`}>
                <item.icon className={`w-5 h-5 ${item.color}`} />
              </div>
              <div className={`text-2xl font-bold ${item.color}`}>{item.value}</div>
              <div className="text-xs text-muted-foreground mt-1">{item.label}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Active Alarms */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-destructive" />
              Active Alarms ({alerts.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 max-h-80 overflow-y-auto">
            {alerts.length === 0 ? (
              <div className="flex flex-col items-center py-8 text-muted-foreground">
                <CheckCircle2 className="w-8 h-8 text-primary mb-2" />
                <p className="text-sm">No active alarms</p>
              </div>
            ) : (
              alerts.slice(0, 20).map(alert => (
                <div key={alert.id} className="flex items-start gap-3 p-3 rounded-lg border bg-muted/20">
                  <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${
                    alert.severity === "critical" ? "bg-destructive animate-pulse" :
                    alert.severity === "high" ? "bg-warning" :
                    alert.severity === "medium" ? "bg-info" : "bg-muted-foreground"
                  }`} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-medium truncate">{alert.title}</span>
                      <StatusBadge status={alert.severity} />
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{alert.message}</p>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Concentrator Status */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Server className="w-4 h-4 text-primary" />
              Concentrator Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            {concentrators.length === 0 ? (
              <div className="flex flex-col items-center py-8 text-muted-foreground">
                <Server className="w-8 h-8 mb-2 opacity-30" />
                <p className="text-sm">No concentrators registered</p>
              </div>
            ) : (
              <div className="space-y-2">
                {concentrators.map(c => (
                  <div key={c.id} className="flex items-center justify-between p-3 rounded-lg border">
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${c.status === "online" ? "bg-primary animate-pulse" : "bg-destructive"}`} />
                      <div>
                        <div className="text-sm font-medium">{c.concentrator_number}</div>
                        <div className="text-xs text-muted-foreground">{c.ip_address || "No IP"}</div>
                      </div>
                    </div>
                    <StatusBadge status={c.status} />
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Meter Status Table */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Monitor className="w-4 h-4" />
            Meter Status Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/30">
                  <th className="text-left p-3 text-xs uppercase font-semibold text-muted-foreground">Meter No.</th>
                  <th className="text-left p-3 text-xs uppercase font-semibold text-muted-foreground">Serial</th>
                  <th className="text-left p-3 text-xs uppercase font-semibold text-muted-foreground">Type</th>
                  <th className="text-left p-3 text-xs uppercase font-semibold text-muted-foreground">Transformer</th>
                  <th className="text-left p-3 text-xs uppercase font-semibold text-muted-foreground">Status</th>
                  <th className="text-left p-3 text-xs uppercase font-semibold text-muted-foreground">Firmware</th>
                </tr>
              </thead>
              <tbody>
                {meters.slice(0, 20).map(m => (
                  <tr key={m.id} className="border-b hover:bg-muted/20">
                    <td className="p-3 font-medium">{m.meter_number}</td>
                    <td className="p-3 text-muted-foreground">{m.serial_number || "-"}</td>
                    <td className="p-3">{m.meter_type?.replace(/_/g, " ") || "-"}</td>
                    <td className="p-3">{m.transformer || "-"}</td>
                    <td className="p-3"><StatusBadge status={m.status} /></td>
                    <td className="p-3 font-mono text-xs">{m.firmware_version || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {meters.length === 0 && (
              <div className="text-center py-12 text-muted-foreground">No meters found</div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}