import React from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import PageHeader from "@/components/shared/PageHeader";
import StatCard from "@/components/shared/StatCard";
import StatusBadge from "@/components/shared/StatusBadge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Shield, AlertTriangle, TrendingDown, Eye } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";
import { format } from "date-fns";

// Example AI anomaly visualization
const anomalyExample = [
  { month: "Jan", kwh: 50 }, { month: "Feb", kwh: 52 }, { month: "Mar", kwh: 48 },
  { month: "Apr", kwh: 51 }, { month: "May", kwh: 49 }, { month: "Jun", kwh: 8 },
];

export default function BypassDetection() {
  const { data: alerts = [] } = useQuery({
    queryKey: ["bypass-alerts"],
    queryFn: () => base44.entities.Alert.filter({ alert_type: "potential_bypass" }, "-created_date", 50),
    initialData: [],
  });

  const unresolvedAlerts = alerts.filter(a => !a.resolved);
  const criticalAlerts = alerts.filter(a => a.severity === "critical" || a.severity === "high");

  return (
    <div className="space-y-6">
      <PageHeader title="AI-Powered Bypass Detection" description="Intelligent anomaly detection for meter bypass attempts" />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        <StatCard title="Total Alerts" value={alerts.length} icon={Shield} variant="destructive" />
        <StatCard title="Unresolved" value={unresolvedAlerts.length} icon={AlertTriangle} variant="warning" />
        <StatCard title="Critical" value={criticalAlerts.length} icon={AlertTriangle} variant="destructive" />
        <StatCard title="Under Review" value={unresolvedAlerts.length} icon={Eye} variant="info" />
      </div>

      {/* Anomaly Pattern */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold">Anomaly Pattern Detection</CardTitle>
          <p className="text-sm text-muted-foreground">
            AI analyzes consumption trends and flags sudden drops that may indicate bypass activity
          </p>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={anomalyExample}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(145, 12%, 89%)" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip contentStyle={{ borderRadius: "8px", fontSize: "12px" }} />
              <ReferenceLine y={30} stroke="hsl(0, 72%, 51%)" strokeDasharray="3 3" label={{ value: "Threshold", fontSize: 11 }} />
              <Line type="monotone" dataKey="kwh" stroke="hsl(152, 69%, 31%)" strokeWidth={2} dot={{ r: 5 }} name="Consumption (kWh)" />
            </LineChart>
          </ResponsiveContainer>
          <div className="mt-4 p-3 rounded-lg bg-destructive/5 border border-destructive/20">
            <div className="flex items-center gap-2 text-sm font-medium text-destructive">
              <AlertTriangle className="w-4 h-4" />
              Anomaly Detected: Sudden drop from ~50 kWh average to 8 kWh in June
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              This pattern suggests possible meter bypass. Historical average: 50 kWh, Current: 8 kWh (84% decrease)
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Alert List */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold">Bypass Alerts</CardTitle>
        </CardHeader>
        <CardContent>
          {alerts.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">No bypass alerts detected</p>
          ) : (
            <div className="space-y-2">
              {alerts.map(alert => (
                <div key={alert.id} className="flex items-start gap-3 p-3 rounded-lg border hover:bg-muted/50 transition-colors">
                  <div className="p-1.5 rounded-md bg-destructive/10">
                    <Shield className="w-4 h-4 text-destructive" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium">{alert.title}</p>
                      <StatusBadge status={alert.severity} />
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">{alert.message}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {alert.created_date ? format(new Date(alert.created_date), "MMM d, yyyy HH:mm") : ""}
                    </p>
                  </div>
                  {alert.resolved ? (
                    <StatusBadge status="completed" />
                  ) : (
                    <StatusBadge status="pending" />
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}