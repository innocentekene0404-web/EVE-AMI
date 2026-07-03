import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import PageHeader from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Download, Filter, BarChart3, Activity } from "lucide-react";
import { format, parseISO, startOfDay, eachHourOfInterval, subDays } from "date-fns";
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from "recharts";

export default function LoadProfileAnalysis() {
  const [meterSearch, setMeterSearch] = useState("");
  const [selectedMeter, setSelectedMeter] = useState(null);
  const [interval, setIntervalType] = useState("60");
  const [dateFrom, setDateFrom] = useState(format(subDays(new Date(), 7), "yyyy-MM-dd"));
  const [dateTo, setDateTo] = useState(format(new Date(), "yyyy-MM-dd"));
  const [tab, setTab] = useState("chart");

  const { data: meters = [] } = useQuery({
    queryKey: ["meters-lp"], queryFn: () => base44.entities.Meter.list("-created_date", 200)
  });

  const { data: profiles = [], isLoading } = useQuery({
    queryKey: ["load-profiles", selectedMeter, interval, dateFrom, dateTo],
    queryFn: () => selectedMeter
      ? base44.entities.LoadProfile.filter({ meter_id: selectedMeter, interval_minutes: parseInt(interval) }, "timestamp", 500)
      : Promise.resolve([]),
    enabled: !!selectedMeter
  });

  const filteredMeters = meters.filter(m =>
    !meterSearch || m.meter_number?.toLowerCase().includes(meterSearch.toLowerCase())
  );

  const chartData = profiles
    .filter(p => {
      if (!p.timestamp) return false;
      const d = p.timestamp.split("T")[0];
      return d >= dateFrom && d <= dateTo;
    })
    .map(p => ({
      time: p.timestamp ? format(new Date(p.timestamp), "MM/dd HH:mm") : "",
      energy: p.energy_kwh || 0,
      voltage: p.voltage || 0,
      current: p.current || 0,
      demand: p.demand_kw || 0,
      pf: p.power_factor || 0,
    }));

  const exportCSV = () => {
    const headers = ["timestamp", "energy_kwh", "voltage", "current", "power_factor", "demand_kw"];
    const rows = profiles.map(p => headers.map(h => p[h] || "").join(","));
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `load_profile_${selectedMeter}.csv`; a.click();
  };

  const avgEnergy = profiles.length > 0 ? (profiles.reduce((s, p) => s + (p.energy_kwh || 0), 0) / profiles.length).toFixed(3) : "—";
  const peakEnergy = profiles.length > 0 ? Math.max(...profiles.map(p => p.energy_kwh || 0)).toFixed(3) : "—";
  const avgVoltage = profiles.length > 0 ? (profiles.reduce((s, p) => s + (p.voltage || 0), 0) / profiles.length).toFixed(1) : "—";

  return (
    <div className="space-y-6">
      <PageHeader
        title="Load Profile Analysis"
        description="15-minute, 30-minute, and hourly interval data for all AMI meters"
        actions={
          selectedMeter && profiles.length > 0 && (
            <Button variant="outline" size="sm" onClick={exportCSV}><Download className="w-4 h-4" /> Export CSV</Button>
          )
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Meter Selector */}
        <Card className="lg:col-span-1">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">Select Meter</CardTitle>
          </CardHeader>
          <CardContent>
            <Input
              className="h-8 text-sm mb-3"
              placeholder="Search meter..."
              value={meterSearch}
              onChange={e => setMeterSearch(e.target.value)}
            />
            <div className="space-y-1 max-h-80 overflow-y-auto">
              {filteredMeters.length === 0 ? (
                <p className="text-xs text-muted-foreground text-center py-4">No meters found</p>
              ) : filteredMeters.map(m => (
                <button
                  key={m.id}
                  onClick={() => setSelectedMeter(m.id)}
                  className={`w-full text-left px-2.5 py-2 rounded-lg text-xs font-mono transition-colors ${
                    selectedMeter === m.id ? "bg-primary text-primary-foreground" : "hover:bg-muted text-foreground"
                  }`}
                >
                  <div className="font-semibold">{m.meter_number}</div>
                  {m.transformer && <div className="opacity-70 text-[10px]">{m.transformer}</div>}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Main Panel */}
        <div className="lg:col-span-3 space-y-4">
          {/* Filters */}
          <Card>
            <CardContent className="p-4">
              <div className="flex gap-3 flex-wrap items-end">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-muted-foreground">Interval</label>
                  <Select value={interval} onValueChange={setIntervalType}>
                    <SelectTrigger className="w-36 h-8 text-sm"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="15">15 Minutes</SelectItem>
                      <SelectItem value="30">30 Minutes</SelectItem>
                      <SelectItem value="60">60 Minutes</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-muted-foreground">From</label>
                  <Input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="h-8 text-sm w-36" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-muted-foreground">To</label>
                  <Input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="h-8 text-sm w-36" />
                </div>
                {profiles.length > 0 && (
                  <Badge variant="outline" className="self-end mb-0.5 px-3 py-1.5 text-xs">{profiles.length} intervals</Badge>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Stats */}
          {selectedMeter && profiles.length > 0 && (
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: "Avg Energy/Interval", value: `${avgEnergy} kWh` },
                { label: "Peak Demand", value: `${peakEnergy} kWh` },
                { label: "Avg Voltage", value: `${avgVoltage} V` },
              ].map(s => (
                <Card key={s.label} className="p-3 text-center">
                  <div className="text-lg font-bold font-mono">{s.value}</div>
                  <div className="text-xs text-muted-foreground">{s.label}</div>
                </Card>
              ))}
            </div>
          )}

          {!selectedMeter ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-20 text-center">
                <BarChart3 className="w-12 h-12 text-muted-foreground/30 mb-3" />
                <p className="text-muted-foreground font-medium">Select a meter to view load profile data</p>
                <p className="text-xs text-muted-foreground mt-1">Data will display once meters have load profile records</p>
              </CardContent>
            </Card>
          ) : isLoading ? (
            <Card><CardContent className="py-20 text-center text-muted-foreground">Loading load profile data...</CardContent></Card>
          ) : profiles.length === 0 ? (
            <Card><CardContent className="py-20 text-center text-muted-foreground">
              <Activity className="w-8 h-8 mx-auto mb-2 opacity-30" />
              No load profile data found for this meter and filter settings.
            </CardContent></Card>
          ) : (
            <Tabs value={tab} onValueChange={setTab}>
              <TabsList>
                <TabsTrigger value="chart">Energy Chart</TabsTrigger>
                <TabsTrigger value="voltage">Voltage / Current</TabsTrigger>
                <TabsTrigger value="table">Raw Data</TabsTrigger>
              </TabsList>
              <TabsContent value="chart">
                <Card>
                  <CardHeader className="pb-2"><CardTitle className="text-sm">Energy (kWh) per Interval</CardTitle></CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={280}>
                      <AreaChart data={chartData}>
                        <defs>
                          <linearGradient id="lpEnergy" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="hsl(152,69%,31%)" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="hsl(152,69%,31%)" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(145,12%,89%)" />
                        <XAxis dataKey="time" tick={{ fontSize: 9 }} interval="preserveStartEnd" />
                        <YAxis tick={{ fontSize: 10 }} />
                        <Tooltip />
                        <Area type="monotone" dataKey="energy" stroke="hsl(152,69%,31%)" fill="url(#lpEnergy)" strokeWidth={2} name="kWh" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </TabsContent>
              <TabsContent value="voltage">
                <Card>
                  <CardHeader className="pb-2"><CardTitle className="text-sm">Voltage & Current Over Time</CardTitle></CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={280}>
                      <LineChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(145,12%,89%)" />
                        <XAxis dataKey="time" tick={{ fontSize: 9 }} interval="preserveStartEnd" />
                        <YAxis tick={{ fontSize: 10 }} />
                        <Tooltip />
                        <Legend wrapperStyle={{ fontSize: 11 }} />
                        <Line type="monotone" dataKey="voltage" stroke="hsl(198,65%,45%)" strokeWidth={2} dot={false} name="Voltage (V)" />
                        <Line type="monotone" dataKey="current" stroke="hsl(38,92%,50%)" strokeWidth={2} dot={false} name="Current (A)" />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </TabsContent>
              <TabsContent value="table">
                <Card>
                  <CardContent className="p-0">
                    <div className="overflow-x-auto max-h-80">
                      <table className="w-full text-xs">
                        <thead className="sticky top-0 bg-muted/80">
                          <tr className="border-b">
                            {["Timestamp", "Energy (kWh)", "Voltage (V)", "Current (A)", "Power Factor", "Demand (kW)"].map(h => (
                              <th key={h} className="text-left px-4 py-2 font-semibold whitespace-nowrap">{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {chartData.map((row, i) => (
                            <tr key={i} className="border-b hover:bg-muted/20">
                              <td className="px-4 py-2 font-mono">{row.time}</td>
                              <td className="px-4 py-2 font-mono">{row.energy}</td>
                              <td className="px-4 py-2 font-mono">{row.voltage}</td>
                              <td className="px-4 py-2 font-mono">{row.current}</td>
                              <td className="px-4 py-2 font-mono">{row.pf}</td>
                              <td className="px-4 py-2 font-mono">{row.demand}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          )}
        </div>
      </div>
    </div>
  );
}