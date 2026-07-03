import React from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const statusStyles = {
  active: "bg-primary/10 text-primary border-primary/20",
  installed: "bg-primary/10 text-primary border-primary/20",
  completed: "bg-primary/10 text-primary border-primary/20",
  verified: "bg-primary/10 text-primary border-primary/20",
  online: "bg-primary/10 text-primary border-primary/20",
  trial: "bg-info/10 text-info border-info/20",
  pending: "bg-warning/10 text-warning border-warning/20",
  inactive: "bg-muted text-muted-foreground border-border",
  offline: "bg-muted text-muted-foreground border-border",
  removed: "bg-muted text-muted-foreground border-border",
  suspended: "bg-destructive/10 text-destructive border-destructive/20",
  faulty: "bg-destructive/10 text-destructive border-destructive/20",
  disconnected: "bg-warning/10 text-warning border-warning/20",
  rejected: "bg-destructive/10 text-destructive border-destructive/20",
  revoked: "bg-destructive/10 text-destructive border-destructive/20",
  low: "bg-info/10 text-info border-info/20",
  medium: "bg-warning/10 text-warning border-warning/20",
  high: "bg-destructive/10 text-destructive border-destructive/20",
  critical: "bg-destructive/15 text-destructive border-destructive/30",
};

export default function StatusBadge({ status, className }) {
  if (!status) return null;
  const style = statusStyles[status] || "bg-muted text-muted-foreground border-border";
  return (
    <Badge variant="outline" className={cn("font-medium capitalize text-xs border", style, className)}>
      {status.replace(/_/g, " ")}
    </Badge>
  );
}