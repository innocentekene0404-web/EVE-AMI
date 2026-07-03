import React from "react";
import PageHeader from "@/components/shared/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, Users, Gauge, BarChart3, ShoppingCart, Shield, AlertTriangle, Wrench, Download } from "lucide-react";

const reportTypes = [
  { title: "Customer Report", description: "Full customer listing with account details", icon: Users, color: "bg-primary/10 text-primary" },
  { title: "Meter Report", description: "Registered meters, status, and specifications", icon: Gauge, color: "bg-info/10 text-info" },
  { title: "Consumption Report", description: "Daily, weekly, monthly energy consumption", icon: BarChart3, color: "bg-primary/10 text-primary" },
  { title: "Vending Report", description: "Purchase history and revenue analytics", icon: ShoppingCart, color: "bg-info/10 text-info" },
  { title: "Bypass Report", description: "Detected bypass attempts and resolutions", icon: Shield, color: "bg-destructive/10 text-destructive" },
  { title: "Energy Loss Report", description: "Line loss analysis by transformer", icon: AlertTriangle, color: "bg-warning/10 text-warning" },
  { title: "Installation Report", description: "Installation records and GPS data", icon: Wrench, color: "bg-primary/10 text-primary" },
  { title: "Audit Report", description: "User activities and system changes", icon: FileText, color: "bg-muted text-muted-foreground" },
];

export default function Reports() {
  return (
    <div className="space-y-6">
      <PageHeader title="Reports & Analytics" description="Generate and export reports in PDF, Excel, or CSV" />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {reportTypes.map(report => (
          <Card key={report.title} className="hover:shadow-md transition-shadow">
            <CardContent className="p-5">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${report.color} mb-4`}>
                <report.icon className="w-5 h-5" />
              </div>
              <h3 className="font-semibold text-sm mb-1">{report.title}</h3>
              <p className="text-xs text-muted-foreground mb-4">{report.description}</p>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" className="gap-1 text-xs h-7">
                  <Download className="w-3 h-3" /> PDF
                </Button>
                <Button size="sm" variant="outline" className="gap-1 text-xs h-7">
                  <Download className="w-3 h-3" /> Excel
                </Button>
                <Button size="sm" variant="outline" className="gap-1 text-xs h-7">
                  <Download className="w-3 h-3" /> CSV
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}