import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import StatusBadge from "@/components/shared/StatusBadge";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Gauge } from "lucide-react";

export default function DashboardRecentMeters({ meters }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-base font-semibold">Recently Added Meters</CardTitle>
        <Link to="/meters">
          <Button variant="ghost" size="sm" className="text-xs">View All</Button>
        </Link>
      </CardHeader>
      <CardContent>
        {meters.length === 0 ? (
          <p className="text-center text-muted-foreground py-8 text-sm">No meters registered</p>
        ) : (
          <div className="space-y-2">
            {meters.map(meter => (
              <div key={meter.id} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors">
                <div className="p-1.5 rounded-md bg-primary/10">
                  <Gauge className="w-4 h-4 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">{meter.meter_number}</p>
                  <p className="text-xs text-muted-foreground">{meter.meter_type?.replace(/_/g, " ")} · {meter.manufacturer || "Unknown"}</p>
                </div>
                <StatusBadge status={meter.status} />
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}