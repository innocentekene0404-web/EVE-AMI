import React from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import PageHeader from "@/components/shared/PageHeader";
import StatCard from "@/components/shared/StatCard";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { AlertTriangle, Activity, TrendingDown, Gauge } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import StatusBadge from "@/components/shared/StatusBadge";

const lossData = [
  { name: "TR-001", parent: 450, children: 420, loss: 30, pct: 6.7 },
  { name: "TR-002", parent: 680, children: 595, loss: 85, pct: 12.5 },
  { name: "TR-003", parent: 320, children: 310, loss: 10, pct: 3.1 },
  { name: "TR-004", parent: 550, children: 460, loss: 90, pct: 16.4 },
  { name: "TR-005", parent: 420, children: 405, loss: 15, pct: 3.6 },
];

export default function EnergyLoss() {
  const { data: alerts = [] } = useQuery({
    queryKey: ["loss-alerts"],
    queryFn: () => base44.entities.Alert.filter({ alert_type: "excessive_loss" }, "-created_date", 50),
    initialData: [],
  });

  const avgLoss = lossData.reduce((s, d) => s + d.pct, 0) / lossData.length;
  const highLoss = lossData.filter(d => d.pct > 10);

  return (
    <div className="space-y-6">
      <PageHeader title="Energy Loss Detection" description="Parent-child meter analysis for line loss monitoring" />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        <StatCard title="Avg Line Loss" value={`${avgLoss.toFixed(1)}%`} icon={Activity} variant={avgLoss > 8 ? "warning" : "primary"} />
        <StatCard title="High Loss Areas" value={highLoss.length} icon={AlertTriangle} variant="destructive" />
        <StatCard title="Transformers Monitored" value={lossData.length} icon={Gauge} variant="info" />
        <StatCard title="Loss Alerts" value={alerts.length} icon={TrendingDown} variant={alerts.length > 0 ? "warning" : "default"} />
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold">Loss by Transformer (%)</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={lossData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(145, 12%, 89%)" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} unit="%" />
              <Tooltip contentStyle={{ borderRadius: "8px", fontSize: "12px" }} formatter={(val) => `${val}%`} />
              <Bar dataKey="pct" radius={[4, 4, 0, 0]} name="Loss %">
                {lossData.map((entry, i) => (
                  <Cell key={i} fill={entry.pct > 10 ? "hsl(0, 72%, 51%)" : entry.pct > 5 ? "hsl(38, 92%, 50%)" : "hsl(152, 69%, 31%)"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Detailed Table */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold">Transformer Loss Analysis</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="text-left p-3 font-semibold text-xs uppercase tracking-wider">Transformer</th>
                  <th className="text-right p-3 font-semibold text-xs uppercase tracking-wider">Parent (kWh)</th>
                  <th className="text-right p-3 font-semibold text-xs uppercase tracking-wider">Children (kWh)</th>
                  <th className="text-right p-3 font-semibold text-xs uppercase tracking-wider">Loss (kWh)</th>
                  <th className="text-right p-3 font-semibold text-xs uppercase tracking-wider">Loss %</th>
                  <th className="text-left p-3 font-semibold text-xs uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody>
                {lossData.map(row => (
                  <tr key={row.name} className="border-b hover:bg-muted/30 transition-colors">
                    <td className="p-3 font-mono font-medium">{row.name}</td>
                    <td className="p-3 text-right">{row.parent.toLocaleString()}</td>
                    <td className="p-3 text-right">{row.children.toLocaleString()}</td>
                    <td className="p-3 text-right font-medium">{row.loss.toLocaleString()}</td>
                    <td className="p-3 text-right font-semibold">{row.pct}%</td>
                    <td className="p-3">
                      <StatusBadge status={row.pct > 10 ? "critical" : row.pct > 5 ? "medium" : "low"} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}