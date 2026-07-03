import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import StatusBadge from "@/components/shared/StatusBadge";
import { AlertTriangle, Shield, Activity, Wifi } from "lucide-react";
import { format } from "date-fns";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

const alertIcons = {
  meter_offline: Wifi,
  tamper: AlertTriangle,
  high_consumption: Activity,
  low_consumption: Activity,
  potential_bypass: Shield,
  excessive_loss: AlertTriangle,
  voltage_anomaly: Activity,
};

export default function DashboardAlerts({ alerts }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-base font-semibold">Recent Alerts</CardTitle>
        <Link to="/notifications">
          <Button variant="ghost" size="sm" className="text-xs">View All</Button>
        </Link>
      </CardHeader>
      <CardContent>
        {alerts.length === 0 ? (
          <p className="text-center text-muted-foreground py-8 text-sm">No active alerts</p>
        ) : (
          <div className="space-y-3">
            {alerts.slice(0, 5).map(alert => {
              const Icon = alertIcons[alert.alert_type] || AlertTriangle;
              return (
                <div key={alert.id} className="flex items-start gap-3 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors">
                  <div className="p-1.5 rounded-md bg-destructive/10">
                    <Icon className="w-4 h-4 text-destructive" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{alert.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{alert.message}</p>
                  </div>
                  <StatusBadge status={alert.severity} />
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}