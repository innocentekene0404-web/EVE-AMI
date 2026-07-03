import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import PageHeader from "@/components/shared/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import StatusBadge from "@/components/shared/StatusBadge";
import { Badge } from "@/components/ui/badge";
import { Search, Download, Filter, Archive } from "lucide-react";
import { format } from "date-fns";

function ArchiveTab({ title, data, isLoading, columns }) {
  const [search, setSearch] = useState("");
  const filtered = data.filter(r => {
    if (!search) return true;
    return Object.values(r).some(v =>
      String(v).toLowerCase().includes(search.toLowerCase())
    );
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input className="pl-9" placeholder={`Search ${title}...`} value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <Button variant="outline" size="sm"><Download className="w-4 h-4 mr-2" />Export CSV</Button>
      </div>
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/30">
                {columns.map((c, i) => (
                  <th key={i} className="text-left p-3 text-xs uppercase font-semibold text-muted-foreground">{c.header}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={columns.length} className="text-center py-8 text-muted-foreground">Loading...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={columns.length} className="text-center py-12 text-muted-foreground">
                  <div className="flex flex-col items-center gap-2">
                    <Archive className="w-8 h-8 opacity-30" />
                    <span>No archived records found</span>
                  </div>
                </td></tr>
              ) : (
                filtered.map(row => (
                  <tr key={row.id} className="border-b hover:bg-muted/20">
                    {columns.map((c, i) => (
                      <td key={i} className="p-3">{c.render ? c.render(row) : row[c.accessor] || "-"}</td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
      <div className="text-xs text-muted-foreground">Showing {filtered.length} of {data.length} records</div>
    </div>
  );
}

export default function ArchiveManagement() {
  const { data: meters = [], isLoading: loadingMeters } = useQuery({
    queryKey: ["archive-meters"],
    queryFn: () => base44.entities.Meter.list("-created_date"),
  });

  const { data: customers = [], isLoading: loadingCustomers } = useQuery({
    queryKey: ["archive-customers"],
    queryFn: () => base44.entities.Customer.list("-created_date"),
  });

  const { data: readings = [], isLoading: loadingReadings } = useQuery({
    queryKey: ["archive-readings"],
    queryFn: () => base44.entities.MeterReading.list("-created_date", 50),
  });

  const { data: vendingRecords = [], isLoading: loadingVending } = useQuery({
    queryKey: ["archive-vending"],
    queryFn: () => base44.entities.VendingRecord.list("-purchase_date", 50),
  });

  return (
    <div className="space-y-6">
      <PageHeader title="Archive Management" description="Historical records, data archives, and audit trails" />

      <Tabs defaultValue="meters">
        <TabsList>
          <TabsTrigger value="meters">Meter Archive ({meters.length})</TabsTrigger>
          <TabsTrigger value="customers">Customer Archive ({customers.length})</TabsTrigger>
          <TabsTrigger value="readings">Power Archive ({readings.length})</TabsTrigger>
          <TabsTrigger value="vending">Terminal Archive ({vendingRecords.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="meters" className="mt-4">
          <ArchiveTab title="meters" data={meters} isLoading={loadingMeters} columns={[
            { header: "Meter Number", render: r => <span className="font-mono font-medium">{r.meter_number}</span> },
            { header: "Serial", accessor: "serial_number" },
            { header: "Type", render: r => r.meter_type?.replace(/_/g, " ") },
            { header: "Manufacturer", accessor: "manufacturer" },
            { header: "Firmware", render: r => <span className="font-mono text-xs">{r.firmware_version}</span> },
            { header: "Transformer", accessor: "transformer" },
            { header: "Status", render: r => <StatusBadge status={r.status} /> },
            { header: "Install Date", render: r => r.installation_date ? format(new Date(r.installation_date), "MMM d, yyyy") : "-" },
          ]} />
        </TabsContent>

        <TabsContent value="customers" className="mt-4">
          <ArchiveTab title="customers" data={customers} isLoading={loadingCustomers} columns={[
            { header: "Name", render: r => <span className="font-medium">{r.customer_name}</span> },
            { header: "Customer No.", render: r => <span className="font-mono text-xs">{r.customer_number}</span> },
            { header: "Meter No.", accessor: "meter_number" },
            { header: "Phone", accessor: "phone_number" },
            { header: "Type", render: r => <span className="capitalize">{r.customer_type}</span> },
            { header: "Tariff", accessor: "tariff_class" },
            { header: "Status", render: r => <StatusBadge status={r.account_status} /> },
            { header: "Registered", render: r => r.created_date ? format(new Date(r.created_date), "MMM d, yyyy") : "-" },
          ]} />
        </TabsContent>

        <TabsContent value="readings" className="mt-4">
          <ArchiveTab title="readings" data={readings} isLoading={loadingReadings} columns={[
            { header: "Meter ID", accessor: "meter_id" },
            { header: "Timestamp", render: r => r.timestamp ? format(new Date(r.timestamp), "MMM d, yyyy HH:mm") : "-" },
            { header: "Voltage (V)", accessor: "voltage" },
            { header: "Current (A)", accessor: "current" },
            { header: "Power (kW)", accessor: "power" },
            { header: "Energy (kWh)", accessor: "energy_kwh" },
            { header: "Power Factor", accessor: "power_factor" },
            { header: "Tamper", render: r => r.tamper_event ? <Badge className="bg-destructive/10 text-destructive text-xs">Yes</Badge> : "No" },
          ]} />
        </TabsContent>

        <TabsContent value="vending" className="mt-4">
          <ArchiveTab title="transactions" data={vendingRecords} isLoading={loadingVending} columns={[
            { header: "Customer ID", accessor: "customer_id" },
            { header: "Meter ID", accessor: "meter_id" },
            { header: "Units (kWh)", render: r => <span className="font-semibold">{r.units_purchased}</span> },
            { header: "Amount", render: r => r.amount_paid ? `₦${r.amount_paid?.toLocaleString()}` : "-" },
            { header: "Channel", render: r => <span className="capitalize text-xs">{r.purchase_channel?.replace(/_/g, " ")}</span> },
            { header: "Token", render: r => <span className="font-mono text-xs">{r.token || "-"}</span> },
            { header: "Date", render: r => r.purchase_date ? format(new Date(r.purchase_date), "MMM d, yyyy") : "-" },
          ]} />
        </TabsContent>
      </Tabs>
    </div>
  );
}