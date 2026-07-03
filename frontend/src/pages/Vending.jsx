import React from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import PageHeader from "@/components/shared/PageHeader";
import StatCard from "@/components/shared/StatCard";
import DataTable from "@/components/shared/DataTable";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { ShoppingCart, DollarSign, TrendingUp, Zap } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { format } from "date-fns";

const comparisonData = [
  { name: "Jan", purchased: 13200, consumed: 12400 },
  { name: "Feb", purchased: 11800, consumed: 11200 },
  { name: "Mar", purchased: 14000, consumed: 13100 },
  { name: "Apr", purchased: 13500, consumed: 12800 },
  { name: "May", purchased: 15200, consumed: 14500 },
  { name: "Jun", purchased: 16000, consumed: 15200 },
];

export default function Vending() {
  const { data: records = [], isLoading } = useQuery({
    queryKey: ["vending-records"],
    queryFn: () => base44.entities.VendingRecord.list("-purchase_date", 50),
    initialData: [],
  });

  const totalUnits = records.reduce((s, r) => s + (r.units_purchased || 0), 0);
  const totalAmount = records.reduce((s, r) => s + (r.amount_paid || 0), 0);

  const columns = [
    { header: "Customer", render: (row) => <span className="text-sm">{row.customer_id || "—"}</span> },
    { header: "Units (kWh)", render: (row) => <span className="text-sm font-medium">{row.units_purchased?.toFixed(1)}</span> },
    { header: "Amount", render: (row) => <span className="text-sm font-medium">₦{row.amount_paid?.toLocaleString()}</span> },
    { header: "Channel", render: (row) => <span className="text-sm capitalize">{row.purchase_channel || "—"}</span> },
    { header: "Date", render: (row) => (
      <span className="text-sm">{row.purchase_date ? format(new Date(row.purchase_date), "MMM d, yyyy") : "—"}</span>
    )},
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Vending Analytics" description="Track energy purchases and compare with consumption" />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        <StatCard title="Total Units Sold" value={`${(totalUnits / 1000).toFixed(1)} MWh`} icon={Zap} variant="primary" />
        <StatCard title="Total Revenue" value={`₦${(totalAmount / 1000000).toFixed(2)}M`} icon={DollarSign} variant="info" />
        <StatCard title="Transactions" value={records.length} icon={ShoppingCart} variant="default" />
        <StatCard title="Avg Purchase" value={records.length ? `${(totalUnits / records.length).toFixed(1)} kWh` : "0"} icon={TrendingUp} variant="primary" />
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold">Purchased vs Consumed</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={comparisonData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(145, 12%, 89%)" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip contentStyle={{ borderRadius: "8px", fontSize: "12px" }} />
              <Legend />
              <Bar dataKey="purchased" fill="hsl(198, 65%, 45%)" radius={[4, 4, 0, 0]} name="Purchased (kWh)" />
              <Bar dataKey="consumed" fill="hsl(152, 69%, 31%)" radius={[4, 4, 0, 0]} name="Consumed (kWh)" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <DataTable columns={columns} data={records} isLoading={isLoading} emptyMessage="No vending records found" />
    </div>
  );
}