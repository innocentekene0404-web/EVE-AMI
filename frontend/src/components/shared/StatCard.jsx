import React from "react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export default function StatCard({ title, value, icon: Icon, trend, trendLabel, variant = "default" }) {
  const variants = {
    default: "bg-card",
    primary: "bg-primary/5 border-primary/20",
    warning: "bg-warning/5 border-warning/20",
    destructive: "bg-destructive/5 border-destructive/20",
    info: "bg-info/5 border-info/20",
  };

  const iconVariants = {
    default: "bg-muted text-muted-foreground",
    primary: "bg-primary/10 text-primary",
    warning: "bg-warning/10 text-warning",
    destructive: "bg-destructive/10 text-destructive",
    info: "bg-info/10 text-info",
  };

  return (
    <Card className={cn("p-4 md:p-5 border transition-shadow hover:shadow-md", variants[variant])}>
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{title}</p>
          <p className="text-2xl md:text-3xl font-bold tracking-tight">{value}</p>
          {trendLabel && (
            <div className="flex items-center gap-1 pt-1">
              {trend && (
                <span className={cn(
                  "text-xs font-semibold",
                  trend > 0 ? "text-primary" : "text-destructive"
                )}>
                  {trend > 0 ? "+" : ""}{trend}%
                </span>
              )}
              <span className="text-xs text-muted-foreground">{trendLabel}</span>
            </div>
          )}
        </div>
        {Icon && (
          <div className={cn("p-2.5 rounded-xl", iconVariants[variant])}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
    </Card>
  );
}