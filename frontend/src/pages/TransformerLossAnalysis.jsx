import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import PageHeader from "@/components/shared/PageHeader";
import StatusBadge from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertTriangle, TrendingDown, Zap, BarChart3, Download, Search } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { format } from "date-fns";

const LOSS_THRESHOLDS = { technical: 8, warning: 15, critical: 25 };

function getLossColor(pct) {
  if (pct >= LOSS_THRESHOLDS.critical) return "text-red-600";
  if (pct >= LOSS_THRESHOLDS.warning) return "text-orange-600";
  if (pct >= LOSS_THRESHOLDS.technical) return "text-yellow-600";
  return "text-green-600";
}
function getLossBarColor(pct) {
  if (pct >= LOSS_THRESHOLDS.critical) return "#dc2626";
  if (pct >= LOSS_THRESHOLDS.warning) return "#ea580c";
  if (pct >= LOSS_THRESHOLDS.technical) return "#d97706";
  return "#16a34a";
}

export default function TransformerLossAnalysis() {
  const [search, setSearch] = useState("");

  const { data: transformers = [], isLoading: txLoading } = useQuery({
    queryKey: ["transformers-loss"], queryFn: () => base44.entities.Transformer.list()
  });
  const { data: meters = [] } = useQuery({
    queryKey: ["meters-loss"], queryFn: () => base44.entities.Meter.list("-created_date", 1000)
  });
  const { data: readings = [] } = useQuery({
    queryKey: ["readings-loss"], queryFn: () => base44.entities.MeterReading.list("-timestamp", 5000)
  });

  // Build transformer analysis
  const txAnalysis = transformers
    .filter(tx => !search || tx.transformer_name?.toLowerCase().includes(search.toLowerCase()) || tx.transformer_code?.toLowerCase().includes(search.toLowerCase()))
    .map(tx => {
      const txMeters = meters.filter(m => m.transformer === tx.id || m.transformer === tx.transformer_name || m.transformer === tx.transformer_code);
      const parentMeter = txMeters.find(m => m.parent_meter_id === null || m.parent_meter_id === undefined);

      // Sum readings for each meter
      const getConsumption = (meterId) => {
        const mReadings = readings.filter(r => r.meter_id === meterId);
        if (mReadings.length < 2) return 0;
        const latest = Math.max(...mReadings.map(r => r.energy_kwh || 0));
        const oldest = Math.min(...mReadings.map(r => r.energy_kwh || 0));
        return Math.max(0, latest - oldest);
      };

      const parentConsumption = parentMeter ? getConsumption(parentMeter.id) : 0;
      const childMeters = txMeters.filter(m => m.id !== parentMeter?.id);
      const childTotal = childMeters.reduce((sum, m) => sum + getConsumption(m.id), 0);

      const loss = Math.max(0, parentConsumption - childTotal);
      const lossPct = parentConsumption > 0 ? ((loss / parentConsumption) * 100) : 0;

      return {
        ...tx,
        meterCount: txMeters.length,
        parentConsumption: parentConsumption.toFixed(1),
        childTotal: childTotal.toFixed(1),
        loss: loss.toFixed(1),
        lossPct: lossPct.toFixed(1),
        riskLevel: lossPct >= LOSS_THRESHOLDS.critical ? "critical" : lossPct >= LOSS_THRESHOLDS.warning ? "high" : lossPct >= LOSS_THRESHOLDS.technical ? "medium" : "low",
      };
    });

  const totals = {
    transformers: txAnalysis.length,
    critical: txAnalysis.filter(t => t.riskLevel === "critical").length,
    high: txAnalysis.filter(t => t.riskLevel === "high").length,
    avgLoss: txAnalysis.length > 0 ? (txAnalysis.reduce((s, t) => s + parseFloat(t.lossPct), 0) / txAnalysis.length).toFixed(1) : "0",
  };

  const chartData = txAnalysis.slice(0, 12).map(tx => ({
    name: tx.transformer_code || tx.transformer_name?.slice(0, 8),
    parent: parseFloat(tx.parentConsumption),
    children: parseFloat(tx.childTotal),
    loss: parseFloat(tx.loss),
    lossPct: parseFloat(tx.lossPct),
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Transformer Loss Analysis"
        description="Parent meter vs sum of child meters — technical and commercial loss detection"
        actions={<Button variant="outline" size="sm"><Download className="w-4 h-4" /> Export Report</Button>}
      />

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Transformers Analyzed", value: totals.transformers, color: "text-foreground" },
          { label: "Critical Loss (>25%)", value: totals.critical, color: "text-red-600" },
          { label: "High Loss (>15%)", value: totals.high, color: "text-orange-600" },
          { label: "Avg Network Loss", value: `${totals.avgLoss}%`, color: totals.avgLoss > 15 ? "text-red-600" : "text-primary" },
        ].map(s => (
          <Card key={s.label} className="p-4">
            <div className={`text-2xl font-bold ${s.color}`}>{s.value}</div>
            <div className="text-xs text-muted-foreground">{s.label}</div>
          </Card>
        ))}
      </div>

      {/* Formula Box */}
      <Card className="border-2 border-primary/20 bg-primary/5">
        <CardContent className="p-4">
          <div className="flex items-center gap-4 flex-wrap text-sm font-mono">
            <span className="font-semibold text-primary">Network Loss</span>
            <span>=</span>
            <span className="bg-blue-100 px-2 py-0.5 rounded text-blue-800">Parent Consumption</span>
            <span>−</span>
            <span className="bg-green-100 px-2 py-0.5 rounded text-green-800">Σ Child Consumption</span>
            <span className="text-muted-foreground text-xs">| Technical loss ≤ 8% | Warning &gt; 15% | Critical &gt; 25%</span>
          </div>
        </CardContent>
      </Card>

      {/* Chart */}
      {chartData.some(d => d.parent > 0 || d.children > 0) && (
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm font-semibold">Consumption Comparison by Transformer</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(145,12%,89%)" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip formatter={(v, n) => [`${v} kWh`, n]} />
                <Bar dataKey="parent" fill="hsl(198,65%,45%)" name="Parent Meter" radius={[3,3,0,0]} />
                <Bar dataKey="children" fill="hsl(152,69%,31%)" name="Child Meters Σ" radius={[3,3,0,0]} />
                <Bar dataKey="loss" name="Loss" radius={[3,3,0,0]}>
                  {chartData.map((d, i) => (
                    <Cell key={i} fill={getLossBarColor(d.lossPct)} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Filter */}
      <div className="relative max-w-sm">
        <Search className="absolute left-2.5 top-2.5 w-4 h-4 text-muted-foreground" />
        <Input className="pl-9" placeholder="Search transformers..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/30">
                  {["Transformer", "Code", "Meters", "Parent (kWh)", "Children Σ (kWh)", "Loss (kWh)", "Loss %", "Risk", "Status"].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {txLoading ? (
                  <tr><td colSpan={9} className="text-center py-12 text-muted-foreground">Loading transformers...</td></tr>
                ) : txAnalysis.length === 0 ? (
                  <tr><td colSpan={9} className="text-center py-12 text-muted-foreground">
                    <Zap className="w-8 h-8 mx-auto mb-2 opacity-30" />
                    No transformers found. Add transformers to analyze network losses.
                  </td></tr>
                ) : txAnalysis.map(tx => (
                  <tr key={tx.id} className="border-b hover:bg-muted/20 transition-colors">
                    <td className="px-4 py-3 font-medium">{tx.transformer_name}</td>
                    <td className="px-4 py-3 font-mono text-xs">{tx.transformer_code}</td>
                    <td className="px-4 py-3 text-center">{tx.meterCount}</td>
                    <td className="px-4 py-3 font-mono text-xs">{tx.parentConsumption}</td>
                    <td className="px-4 py-3 font-mono text-xs">{tx.childTotal}</td>
                    <td className={`px-4 py-3 font-mono text-xs font-semibold ${getLossColor(parseFloat(tx.lossPct))}`}>{tx.loss}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Progress value={Math.min(parseFloat(tx.lossPct), 100)} className="w-16 h-2" />
                        <span className={`text-xs font-mono font-bold ${getLossColor(parseFloat(tx.lossPct))}`}>{tx.lossPct}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="outline" className={`text-xs border capitalize ${
                        tx.riskLevel === "critical" ? "border-red-200 bg-red-50 text-red-700" :
                        tx.riskLevel === "high" ? "border-orange-200 bg-orange-50 text-orange-700" :
                        tx.riskLevel === "medium" ? "border-yellow-200 bg-yellow-50 text-yellow-700" :
                        "border-green-200 bg-green-50 text-green-700"
                      }`}>{tx.riskLevel}</Badge>
                    </td>
                    <td className="px-4 py-3"><StatusBadge status={tx.status} /></td>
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