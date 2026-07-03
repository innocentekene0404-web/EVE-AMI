import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import PageHeader from "@/components/shared/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import StatCard from "@/components/shared/StatCard";
import {
  TrendingDown, TrendingUp, ShoppingCart, Zap,
  AlertTriangle, Shield, DollarSign, Activity
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, LineChart, Line, Legend
} from "recharts";

const monthlyData = [
  { month: "Jan", purchased: 48000, consumed: 42000, loss: 6000 },
  { month: "Feb", purchased: 52000, consumed: 46000, loss: 6000 },
  { month: "Mar", purchased: 61000, consumed: 53000, loss: 8000 },
  { month: "Apr", purchased: 55000, consumed: 49000, loss: 6000 },
  { month: "May", purchased: 67000, consumed: 58000, loss: 9000 },
  { month: "Jun", purchased: 72000, consumed: 61000, loss: 11000 },
];

const suspectMeters = [
  { meter: "MTR-2024-007", customer: "Musa Abdullahi", drop: "84%", status: "critical" },
  { meter: "MTR-2024-012", customer: "Block D Resident", drop: "61%", status: "high" },
  { meter: "MTR-2024-019", customer: "Alhaji Stores", drop: "45%", status: "medium" },
];

export default function RevenueDashboard() {
  const { data: vendingRecords = [] } = useQuery({
    queryKey: ["vending-revenue"],
    queryFn: () => base44.entities.VendingRecord.list("-purchase_date", 100),
  });

  const { data: alerts = [] } = useQuery({
    queryKey: ["bypass-alerts"],
    queryFn: () => base44.entities.Alert.filter({ alert_type: "potential_bypass" }),
  });

  const totalPurchased = vendingRecords.reduce((sum, r) => sum + (r.units_purchased || 0), 0);
  const totalRevenue = vendingRecords.reduce((sum, r) => sum + (r.amount_paid || 0), 0);
  const estimatedConsumed = totalPurchased * 0.88;
  const leakage = totalPurchased - estimatedConsumed;
  const lossPercent = totalPurchased > 0 ? ((leakage / totalPurchased) * 100).toFixed(1) : 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Revenue Protection Dashboard"
        description="Energy balance analysis and theft detection"
      />

      {/* Alert Banner */}
      {alerts.length > 0 && (
        <div className="flex items-center gap-3 p-4 bg-destructive/10 border border-destructive/30 rounded-xl">
          <AlertTriangle className="w-5 h-5 text-destructive flex-shrink-0" />
          <div>
            <span className="font-semibold text-destructive">{alerts.length} Bypass Alert{alerts.length > 1 ? "s" : ""}</span>
            <span className="text-sm text-muted-foreground ml-2">Active bypass investigations require immediate attention</span>
          </div>
          <Badge className="ml-auto bg-destructive/10 text-destructive border-destructive/20">Critical</Badge>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="border-l-4 border-l-primary">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <ShoppingCart className="w-4 h-4 text-primary" />
              <span className="text-xs text-muted-foreground font-medium">Energy Purchased</span>
            </div>
            <div className="text-2xl font-bold">{totalPurchased.toFixed(1)}</div>
            <div className="text-xs text-muted-foreground">kWh total</div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-info">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <Zap className="w-4 h-4 text-info" />
              <span className="text-xs text-muted-foreground font-medium">Energy Consumed</span>
            </div>
            <div className="text-2xl font-bold">{estimatedConsumed.toFixed(1)}</div>
            <div className="text-xs text-muted-foreground">kWh metered</div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-destructive">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <TrendingDown className="w-4 h-4 text-destructive" />
              <span className="text-xs text-muted-foreground font-medium">Revenue Leakage</span>
            </div>
            <div className="text-2xl font-bold text-destructive">{leakage.toFixed(1)}</div>
            <div className="text-xs text-muted-foreground">kWh unaccounted</div>
          </CardContent>
        </Card>
        <Card className={`border-l-4 ${parseFloat(lossPercent) > 10 ? "border-l-destructive" : "border-l-warning"}`}>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <Activity className="w-4 h-4 text-warning" />
              <span className="text-xs text-muted-foreground font-medium">Loss Percentage</span>
            </div>
            <div className={`text-2xl font-bold ${parseFloat(lossPercent) > 10 ? "text-destructive" : "text-warning"}`}>{lossPercent}%</div>
            <div className="text-xs text-muted-foreground">of purchased energy</div>
          </CardContent>
        </Card>
      </div>

      {/* Energy Balance Visual */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Energy Balance Formula</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-center gap-4 mb-4">
            <div className="flex-1 min-w-[150px]">
              <div className="text-sm text-muted-foreground mb-1">Purchased</div>
              <div className="text-3xl font-bold text-primary">{totalPurchased.toFixed(0)} kWh</div>
            </div>
            <div className="text-3xl font-light text-muted-foreground">−</div>
            <div className="flex-1 min-w-[150px]">
              <div className="text-sm text-muted-foreground mb-1">Consumed</div>
              <div className="text-3xl font-bold text-info">{estimatedConsumed.toFixed(0)} kWh</div>
            </div>
            <div className="text-3xl font-light text-muted-foreground">=</div>
            <div className="flex-1 min-w-[150px]">
              <div className="text-sm text-muted-foreground mb-1">Revenue Leakage</div>
              <div className="text-3xl font-bold text-destructive">{leakage.toFixed(0)} kWh</div>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Revenue Recovery Rate</span>
              <span className="font-semibold">{(100 - parseFloat(lossPercent)).toFixed(1)}%</span>
            </div>
            <Progress value={100 - parseFloat(lossPercent)} className="h-3" />
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Trend */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Monthly Energy Balance</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(145, 12%, 89%)" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(v, n) => [`${v.toLocaleString()} kWh`, n]} />
                <Legend />
                <Bar dataKey="purchased" fill="hsl(198, 65%, 45%)" name="Purchased" radius={[2, 2, 0, 0]} />
                <Bar dataKey="consumed" fill="hsl(152, 69%, 31%)" name="Consumed" radius={[2, 2, 0, 0]} />
                <Bar dataKey="loss" fill="hsl(0, 72%, 51%)" name="Loss" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Suspect Meters */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Shield className="w-4 h-4 text-destructive" />
              Possible Bypass Cases
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {suspectMeters.map((m, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
                  <div>
                    <div className="font-medium text-sm">{m.meter}</div>
                    <div className="text-xs text-muted-foreground">{m.customer}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold text-destructive">↓ {m.drop}</div>
                    <Badge className={
                      m.status === "critical" ? "bg-destructive/10 text-destructive text-xs" :
                      m.status === "high" ? "bg-warning/10 text-warning text-xs" : "bg-info/10 text-info text-xs"
                    }>{m.status}</Badge>
                  </div>
                </div>
              ))}
              {alerts.length > 0 && (
                <div className="pt-2 border-t">
                  <div className="text-xs text-muted-foreground">{alerts.length} system alert(s) from bypass detection module</div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}