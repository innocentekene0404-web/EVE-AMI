import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Building2, Users, Gauge, Zap, AlertTriangle,
  Shield, Activity, Wifi, WifiOff, Scale,
  TreePine, Radio, Network, TrendingDown, ChevronRight
} from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, Legend } from "recharts";
import { format } from "date-fns";
import { Link } from "react-router-dom";

const trendData = [
  { name: "Mon", consumed: 0, purchased: 0 },
  { name: "Tue", consumed: 0, purchased: 0 },
  { name: "Wed", consumed: 0, purchased: 0 },
  { name: "Thu", consumed: 0, purchased: 0 },
  { name: "Fri", consumed: 0, purchased: 0 },
  { name: "Sat", consumed: 0, purchased: 0 },
  { name: "Sun", consumed: 0, purchased: 0 },
];

function StatCard({ title, value, icon: Icon, color = "text-foreground", bg = "bg-muted/40", sub, link }) {
  const content = (
    <Card className="hover:shadow-md transition-shadow cursor-default">
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-muted-foreground">{title}</span>
          <div className={`w-8 h-8 rounded-lg ${bg} flex items-center justify-center`}>
            <Icon className={`w-4 h-4 ${color}`} />
          </div>
        </div>
        <div className={`text-2xl font-bold ${color}`}>{value}</div>
        {sub && <div className="text-xs text-muted-foreground mt-0.5">{sub}</div>}
      </CardContent>
    </Card>
  );
  return link ? <Link to={link}>{content}</Link> : content;
}

export default function Dashboard() {
  const [trendPeriod, setTrendPeriod] = useState("weekly");

  const { data: tenants = [] } = useQuery({ queryKey: ["tenants"], queryFn: () => base44.entities.Tenant.list() });
  const { data: customers = [] } = useQuery({ queryKey: ["customers"], queryFn: () => base44.entities.Customer.list() });
  const { data: meters = [] } = useQuery({ queryKey: ["meters"], queryFn: () => base44.entities.Meter.list() });
  const { data: alerts = [] } = useQuery({ queryKey: ["alerts"], queryFn: () => base44.entities.Alert.filter({ is_read: false }, "-created_date", 20) });
  const { data: transformers = [] } = useQuery({ queryKey: ["transformers"], queryFn: () => base44.entities.Transformer.list() });
  const { data: feeders = [] } = useQuery({ queryKey: ["feeders"], queryFn: () => base44.entities.Feeder.list() });
  const { data: poles = [] } = useQuery({ queryKey: ["poles"], queryFn: () => base44.entities.Pole.list() });
  const { data: events = [] } = useQuery({ queryKey: ["meter-events"], queryFn: () => base44.entities.MeterEvent.filter({ is_resolved: false }, "-created_date", 50) });
  const { data: workOrders = [] } = useQuery({ queryKey: ["work-orders"], queryFn: () => base44.entities.WorkOrder.filter({ status: "open" }, "-created_date", 20) });

  const activeMeters = meters.filter(m => m.status === "active").length;
  const offlineMeters = meters.filter(m => m.status === "disconnected" || m.status === "faulty").length;
  const installedMeters = meters.filter(m => m.status === "installed").length;
  const criticalEvents = events.filter(e => e.severity === "critical").length;

  const meterStatusData = [
    { name: "Active", value: activeMeters, color: "hsl(152,69%,31%)" },
    { name: "Installed", value: installedMeters, color: "hsl(198,65%,45%)" },
    { name: "Offline", value: offlineMeters, color: "hsl(38,92%,50%)" },
    { name: "Faulty", value: meters.filter(m => m.status === "faulty").length, color: "hsl(0,72%,51%)" },
  ].filter(d => d.value > 0);

  const networkStats = [
    { label: "Utilities", value: tenants.length, icon: Building2, color: "text-blue-600", bg: "bg-blue-50", link: "/utility-management" },
    { label: "Customers", value: customers.length, icon: Users, color: "text-indigo-600", bg: "bg-indigo-50", link: "/customers" },
    { label: "Total Meters", value: meters.length, icon: Gauge, color: "text-primary", bg: "bg-primary/10", link: "/meter-management" },
    { label: "Online Meters", value: activeMeters, icon: Wifi, color: "text-emerald-600", bg: "bg-emerald-50", sub: `${meters.length > 0 ? Math.round((activeMeters / meters.length) * 100) : 0}% online` },
    { label: "Offline / Faulty", value: offlineMeters, icon: WifiOff, color: offlineMeters > 0 ? "text-orange-600" : "text-muted-foreground", bg: offlineMeters > 0 ? "bg-orange-50" : "bg-muted/40" },
    { label: "Active Alarms", value: events.length, icon: AlertTriangle, color: criticalEvents > 0 ? "text-red-600" : "text-yellow-600", bg: criticalEvents > 0 ? "bg-red-50" : "bg-yellow-50", link: "/events-alarms" },
    { label: "Transformers", value: transformers.length, icon: Zap, color: "text-yellow-600", bg: "bg-yellow-50", link: "/transformers" },
    { label: "Feeders", value: feeders.length, icon: Radio, color: "text-purple-600", bg: "bg-purple-50", link: "/feeders" },
    { label: "Poles", value: poles.length, icon: TreePine, color: "text-emerald-700", bg: "bg-emerald-50", link: "/poles" },
    { label: "Open Work Orders", value: workOrders.length, icon: Activity, color: workOrders.length > 0 ? "text-orange-600" : "text-muted-foreground", bg: "bg-muted/40", link: "/work-orders" },
    { label: "Bypass Alerts", value: alerts.filter(a => a.alert_type === "potential_bypass").length, icon: Shield, color: "text-red-600", bg: "bg-red-50", link: "/bypass" },
    { label: "Revenue Issues", value: alerts.filter(a => a.alert_type === "excessive_loss").length, icon: TrendingDown, color: "text-red-600", bg: "bg-red-50", link: "/revenue" },
  ];

  const EVENT_SEVERITY_COLORS = {
    critical: "text-red-600 bg-red-50 border-red-200",
    high: "text-orange-600 bg-orange-50 border-orange-200",
    warning: "text-yellow-700 bg-yellow-50 border-yellow-200",
    info: "text-blue-600 bg-blue-50 border-blue-200",
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight font-heading">AMI Master Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            EVE Electric AMI Platform — {format(new Date(), "EEEE, MMMM d, yyyy")}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {criticalEvents > 0 && (
            <Link to="/events-alarms">
              <Badge className="bg-red-600 text-white gap-1 animate-pulse">
                <AlertTriangle className="w-3 h-3" /> {criticalEvents} Critical
              </Badge>
            </Link>
          )}
          <Badge variant="outline" className="text-primary border-primary/30 bg-primary/5 gap-1">
            <Network className="w-3 h-3" /> Network Live
          </Badge>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
        {networkStats.map(s => (
          <StatCard key={s.label} {...s} />
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-semibold">Energy Trends</CardTitle>
            <Tabs value={trendPeriod} onValueChange={setTrendPeriod}>
              <TabsList className="h-7">
                <TabsTrigger value="daily" className="text-xs px-2 h-6">Daily</TabsTrigger>
                <TabsTrigger value="weekly" className="text-xs px-2 h-6">Weekly</TabsTrigger>
                <TabsTrigger value="monthly" className="text-xs px-2 h-6">Monthly</TabsTrigger>
              </TabsList>
            </Tabs>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-center py-12 text-center">
              <div>
                <AreaChart className="w-10 h-10 mx-auto text-muted-foreground/30 mb-3" />
                <p className="text-sm text-muted-foreground">Energy trend data will appear once meter readings are collected</p>
                <Link to="/consumption">
                  <Button variant="outline" size="sm" className="mt-3 text-xs">View Consumption Module <ChevronRight className="w-3 h-3" /></Button>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">Meter Status</CardTitle>
          </CardHeader>
          <CardContent>
            {meters.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <Gauge className="w-8 h-8 text-muted-foreground/30 mb-2" />
                <p className="text-xs text-muted-foreground">No meters registered yet</p>
                <Link to="/meter-management">
                  <Button variant="outline" size="sm" className="mt-3 text-xs">Register Meters</Button>
                </Link>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={meterStatusData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="value">
                    {meterStatusData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v, n) => [v, n]} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Bottom Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Active Events */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold">Active Alarms & Events</CardTitle>
              <Link to="/events-alarms">
                <Button variant="ghost" size="sm" className="h-7 text-xs">View All <ChevronRight className="w-3 h-3" /></Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            {events.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Shield className="w-8 h-8 mx-auto mb-2 text-primary opacity-50" />
                <p className="text-sm">No active alarms — system clear</p>
              </div>
            ) : (
              <div className="space-y-2">
                {events.slice(0, 6).map(evt => (
                  <div key={evt.id} className={`flex items-start gap-3 p-2.5 rounded-lg border text-xs ${EVENT_SEVERITY_COLORS[evt.severity] || EVENT_SEVERITY_COLORS.warning}`}>
                    <AlertTriangle className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold capitalize">{evt.event_type?.replace(/_/g, " ")}</div>
                      {evt.meter_id && <div className="opacity-70 font-mono">{evt.meter_id}</div>}
                    </div>
                    <Badge variant="outline" className="text-[10px] capitalize border-current">{evt.severity}</Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Network Summary */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">Network Summary</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-3">
              {[
                { label: "Network Hierarchy", value: `${feeders.length} feeders, ${transformers.length} transformers, ${poles.length} poles`, icon: Network, link: "/network-hierarchy" },
                { label: "Meter Fleet", value: `${meters.length} total — ${activeMeters} active, ${offlineMeters} offline`, icon: Gauge, link: "/meter-management" },
                { label: "Customer Base", value: `${customers.length} registered customers`, icon: Users, link: "/customers" },
                { label: "Open Work Orders", value: workOrders.length > 0 ? `${workOrders.length} orders pending assignment` : "No open work orders", icon: Activity, link: "/work-orders" },
                { label: "Reconciliation", value: "Connect vending platform to track variance", icon: Scale, link: "/reconciliation" },
              ].map(item => {
                const Icon = item.icon;
                return (
                  <Link key={item.label} to={item.link} className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-muted/40 transition-colors group">
                    <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
                      <Icon className="w-4 h-4 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-semibold">{item.label}</div>
                      <div className="text-xs text-muted-foreground truncate">{item.value}</div>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-muted-foreground group-hover:text-primary transition-colors" />
                  </Link>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}