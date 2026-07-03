import React from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import PageHeader from "@/components/shared/PageHeader";
import StatusBadge from "@/components/shared/StatusBadge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Bell, CheckCheck, AlertTriangle, Shield, Activity, Wifi } from "lucide-react";
import { format } from "date-fns";

const alertIcons = {
  meter_offline: Wifi,
  tamper: AlertTriangle,
  high_consumption: Activity,
  low_consumption: Activity,
  potential_bypass: Shield,
  excessive_loss: AlertTriangle,
  voltage_anomaly: Activity,
};

export default function Notifications() {
  const queryClient = useQueryClient();

  const { data: alerts = [], isLoading } = useQuery({
    queryKey: ["all-alerts"],
    queryFn: () => base44.entities.Alert.list("-created_date", 50),
    initialData: [],
  });

  const markReadMutation = useMutation({
    mutationFn: (id) => base44.entities.Alert.update(id, { is_read: true }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["all-alerts"] }),
  });

  const markAllReadMutation = useMutation({
    mutationFn: async () => {
      const unread = alerts.filter(a => !a.is_read);
      for (const a of unread) {
        await base44.entities.Alert.update(a.id, { is_read: true });
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["all-alerts"] }),
  });

  const unreadCount = alerts.filter(a => !a.is_read).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications Center"
        description={`${unreadCount} unread notifications`}
        actions={
          unreadCount > 0 ? (
            <Button variant="outline" size="sm" className="gap-2" onClick={() => markAllReadMutation.mutate()} disabled={markAllReadMutation.isPending}>
              <CheckCheck className="w-4 h-4" /> Mark All Read
            </Button>
          ) : null
        }
      />

      <div className="space-y-2">
        {alerts.length === 0 && !isLoading && (
          <Card>
            <CardContent className="p-12 text-center">
              <Bell className="w-10 h-10 text-muted-foreground/50 mx-auto mb-3" />
              <p className="text-muted-foreground">No notifications yet</p>
            </CardContent>
          </Card>
        )}

        {alerts.map(alert => {
          const Icon = alertIcons[alert.alert_type] || AlertTriangle;
          return (
            <Card
              key={alert.id}
              className={`transition-all hover:shadow-sm ${!alert.is_read ? "border-l-4 border-l-primary bg-primary/[0.02]" : ""}`}
              onClick={() => !alert.is_read && markReadMutation.mutate(alert.id)}
            >
              <CardContent className="p-4 flex items-start gap-3 cursor-pointer">
                <div className={`p-2 rounded-lg ${alert.severity === "critical" || alert.severity === "high" ? "bg-destructive/10" : "bg-warning/10"}`}>
                  <Icon className={`w-4 h-4 ${alert.severity === "critical" || alert.severity === "high" ? "text-destructive" : "text-warning"}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className={`text-sm ${!alert.is_read ? "font-semibold" : "font-medium"}`}>{alert.title}</p>
                    <StatusBadge status={alert.severity} />
                    <span className="text-xs capitalize text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                      {alert.alert_type?.replace(/_/g, " ")}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{alert.message}</p>
                  <p className="text-xs text-muted-foreground mt-2">
                    {alert.created_date ? format(new Date(alert.created_date), "MMM d, yyyy 'at' HH:mm") : ""}
                  </p>
                </div>
                {!alert.is_read && (
                  <div className="w-2 h-2 rounded-full bg-primary flex-shrink-0 mt-2" />
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}