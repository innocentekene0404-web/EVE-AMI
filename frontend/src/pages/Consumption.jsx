import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import PageHeader from "@/components/shared/PageHeader";
import StatCard from "@/components/shared/StatCard";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BarChart3, TrendingUp, TrendingDown, Zap } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts";

const mockDaily = [
  { name: "00:00", kwh: 120 }, { name: "04:00", kwh: 80 }, { name: "08:00", kwh: 350 },
  { name: "12:00", kwh: 420 }, { name: "16:00", kwh: 380 }, { name: "20:00", kwh: 290 },
];

const mockMonthly = [
  { name: "Jan", kwh: 12400 }, { name: "Feb", kwh: 11200 }, { name: "Mar", kwh: 13100 },
  { name: "Apr", kwh: 12800 }, { name: "May", kwh: 14500 }, { name: "Jun", kwh: 15200 },
  { name: "Jul", kwh: 14800 }, { name: "Aug", kwh: 13600 }, { name: "Sep", kwh: 12900 },
  { name: "Oct", kwh: 13400 }, { name: "Nov", kwh: 14100 }, { name: "Dec", kwh: 15800 },
];

export default function Consumption() {
  const [period, setPeriod] = useState("monthly");

  const { data: readings = [] } = useQuery({
    queryKey: ["meter-readings"],
    queryFn: () => base44.entities.MeterReading.list("-timestamp", 50),
    initialData: [],
  });

  const totalEnergy = readings.reduce((sum, r) => sum + (r.energy_kwh || 0), 0);

  return (
    <div className="space-y-6">
      <PageHeader title="Consumption Analytics" description="Monitor energy consumption trends" />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        <StatCard title="Total Consumed" value={`${(totalEnergy / 1000).toFixed(1)} MWh`} icon={Zap} variant="primary" />
        <StatCard title="Daily Avg" value="42.3 kWh" icon={BarChart3} variant="info" />
        <StatCard title="Highest Consumer" value="845 kWh" icon={TrendingUp} variant="warning" />
        <StatCard title="Lowest Consumer" value="8.2 kWh" icon={TrendingDown} variant="default" />
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-base font-semibold">Energy Consumption</CardTitle>
          <Tabs value={period} onValueChange={setPeriod}>
            <TabsList className="h-8">
              <TabsTrigger value="daily" className="text-xs px-2">Daily</TabsTrigger>
              <TabsTrigger value="weekly" className="text-xs px-2">Weekly</TabsTrigger>
              <TabsTrigger value="monthly" className="text-xs px-2">Monthly</TabsTrigger>
              <TabsTrigger value="annual" className="text-xs px-2">Annual</TabsTrigger>
            </TabsList>
          </Tabs>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={period === "daily" ? mockDaily : mockMonthly}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(145, 12%, 89%)" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} stroke="hsl(160, 10%, 45%)" />
              <YAxis tick={{ fontSize: 12 }} stroke="hsl(160, 10%, 45%)" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "white", border: "1px solid hsl(145, 12%, 89%)",
                  borderRadius: "8px", fontSize: "12px"
                }}
              />
              <Bar dataKey="kwh" fill="hsl(152, 69%, 31%)" radius={[4, 4, 0, 0]} name="kWh" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold">Usage Trend</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={mockMonthly}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(145, 12%, 89%)" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip contentStyle={{ borderRadius: "8px", fontSize: "12px" }} />
              <Line type="monotone" dataKey="kwh" stroke="hsl(152, 69%, 31%)" strokeWidth={2} dot={{ r: 4 }} name="kWh" />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}